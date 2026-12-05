# Low-Level Design (LLD)

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Owner:** Project owner
- **Phase:** C2 — Module-level design
- **Related:** [`HLD.md`](HLD.md), [`../11-algorithms/README.md`](../11-algorithms/README.md), [`../09-database/README.md`](../09-database/README.md)

> Interface descriptions and pseudocode only. No application code. Signatures
> are illustrative TypeScript types; implementation is a later milestone.

---

## 0. Common module contract

Every module follows the same internal shape (`AGENTS.md` §6.3).

```text
routes/<module>.routes.ts      HTTP parsing, middleware, delegation
schemas/<module>.schema.ts     Zod request/response schemas
services/<module>.service.ts   Business rules, transactions, authorization
repositories/<module>.repo.ts  Prisma access; reviewed raw SQL where required
types/<module>.types.ts        DTOs and domain types
```

**Universal rules**

| Rule | Detail |
| --- | --- |
| Input validation | Zod at the boundary; unknown fields rejected (`SEC-005`) |
| Authorization | Authentication + permission + ownership on every protected call (`SEC-006`, `SEC-007`) |
| Errors | Typed domain errors mapped by a central handler to the standard error shape |
| Transactions | Multi-step state changes are atomic (`BR-RESERVATION-005`) |
| Logging | Structured, request-scoped, redacted (`SEC-019`) |
| No cross-module table writes | Call the owning service (`AGENTS.md` §6.3) |

**Standard error type**

```ts
type DomainError =
  | { kind: 'VALIDATION'; fields: Record<string, string> }
  | { kind: 'UNAUTHENTICATED' }
  | { kind: 'FORBIDDEN'; reason: string }
  | { kind: 'NOT_FOUND'; resource: string }
  | { kind: 'CONFLICT'; code: string; detail?: unknown }
  | { kind: 'UNPROCESSABLE'; code: string; detail?: unknown }
  | { kind: 'RATE_LIMITED'; retryAfterSeconds: number }
  | { kind: 'DEPENDENCY'; dependency: string }
```

---

## 1. Authentication module

| Field | Detail |
| --- | --- |
| **Responsibility** | Registration, login, logout, session resolution, password reset (deferred), role lookup |
| **Inputs** | Credentials, session cookie, reset token |
| **Outputs** | Session cookie, safe principal `{ userId, email, role }` |
| **Dependencies** | Better Auth, `users`, `audit` |
| **Controllers** | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/session` |
| **Services** | `registerPassenger`, `login`, `logout`, `resolvePrincipal` |
| **Repositories** | Better Auth-managed tables; `users` profile row |
| **Validation** | Email format and length; password length 12–128; name length bounds |
| **Business logic** | Registration always assigns `PASSENGER`; client-supplied role/status ignored; duplicate email rejected |
| **Error handling** | `401` generic on bad credentials; `409` on duplicate email; `429` on throttle; `403` when registration disabled |
| **Security** | Better Auth hashing; secure cookie; session revocation; no hash or token in responses |
| **DB interactions** | Insert account + profile in one transaction; session read on every protected request |
| **Edge cases** | Email case normalisation; concurrent duplicate registration; disabled account with a live session |

```ts
interface AuthService {
  registerPassenger(input: { name: string; email: string; password: string }): Promise<Principal>;
  login(input: { email: string; password: string }): Promise<{ principal: Principal; cookie: string }>;
  logout(sessionId: string): Promise<void>;
  resolvePrincipal(cookie: string): Promise<Principal | null>;
}
```

**Open:** Express integration surface (`RISK-004`); email flows (`OQ-010`).

---

## 2. User management module

| Field | Detail |
| --- | --- |
| **Responsibility** | Profile read/update, account status, role administration |
| **Inputs** | Authenticated principal, target user ID, role, reason |
| **Outputs** | Profile DTOs, audit records |
| **Dependencies** | `auth`, `audit` |
| **Controllers** | `GET/PATCH /users/me`, `GET /admin/users`, `PATCH /admin/users/:id/role`, `PATCH /admin/users/:id/status` |
| **Services** | `getProfile`, `updateProfile`, `listUsers`, `changeRole`, `setStatus` |
| **Validation** | Name and phone bounds; email change requires verification; role from an allowlist |
| **Business logic** | Last active administrator cannot be demoted, disabled, or deleted (`BR-AUTH-003`); role changes are audited |
| **Error handling** | `404` for foreign or missing users; `409` for last-admin protection |
| **Security** | Ownership on `/users/me`; administrator permission elsewhere; role never accepted from the client |
| **DB interactions** | Update profile; update role; write audit row in the same transaction |
| **Edge cases** | Self-demotion of the last admin; concurrent role changes; disabling a user with an active session |

---

## 3. Stations module

| Field | Detail |
| --- | --- |
| **Responsibility** | Station master data |
| **Controllers** | `GET /stations`, `POST /admin/stations`, `PATCH /admin/stations/:id` |
| **Validation** | Unique code (2–8 uppercase alphanumeric); name bounds; active flag |
| **Business logic** | Referenced stations are deactivated, never hard-deleted (`BR-CATALOG-005`) |
| **Error handling** | `409` duplicate code; `409` delete-while-referenced |
| **DB interactions** | `stations` table; `UNIQUE(code)` |
| **Edge cases** | Deactivating a station used by a published trip — allowed, but it disappears from new search |

---

## 4. Trains module

| Field | Detail |
| --- | --- |
| **Responsibility** | Reusable train master data |
| **Controllers** | `GET /trains`, `POST /admin/trains`, `PATCH /admin/trains/:id` |
| **Validation** | Unique train number; name bounds; type from an allowlist |
| **Business logic** | A train is not a trip; editing a train never mutates a published trip (`BR-SCHEDULE-004`) |
| **DB interactions** | `trains`; `UNIQUE(train_number)` |
| **Edge cases** | Deactivating a train with future published trips — blocked with `409` |

---

## 5. Coaches module

| Field | Detail |
| --- | --- |
| **Responsibility** | Coach definitions, class, capacity, layout |
| **Controllers** | `GET /trains/:id/coaches`, `POST /admin/trains/:id/coaches` |
| **Validation** | Unique coach code within a train; capacity > 0; class from an allowlist |
| **Business logic** | Capacity must equal the number of generated seats (`AC-CATALOG-004b`) |
| **DB interactions** | `coaches`; `UNIQUE(train_id, code)` |
| **Edge cases** | Changing a layout after a trip is published — creates a new version, never mutates the trip |

---

## 6. Seats module

| Field | Detail |
| --- | --- |
| **Responsibility** | Seat definitions within a coach |
| **Controllers** | `GET /coaches/:id/seats`, `POST /admin/coaches/:id/seats` |
| **Validation** | Unique label within a coach; row/column bounds; accessible flag |
| **Business logic** | No orphan seats; label uniqueness per coach (`BR-CATALOG-004`) |
| **DB interactions** | `seats`; `UNIQUE(coach_id, label)` |
| **Edge cases** | Deleting a seat that has allocations — blocked |

---

## 7. Routes module

| Field | Detail |
| --- | --- |
| **Responsibility** | Ordered route definitions and stops |
| **Controllers** | `GET /routes`, `POST /admin/routes`, `PATCH /admin/routes/:id` |
| **Validation** | At least two stops; strictly increasing sequence; duplicate station rejected; non-negative offsets |
| **Business logic** | Sequence is the basis of segment validity (`BR-RESERVATION-002`); a route in use is versioned |
| **DB interactions** | `routes`, `route_stops`; `UNIQUE(route_id, sequence)`, `UNIQUE(route_id, station_id)` |
| **Edge cases** | Overnight journeys — day offset recorded per stop; a route edit while a trip references it |

```text
validateRoute(stops):
  require stops.length >= 2
  require strictly increasing sequence starting at 0 or 1
  require unique station per route
  require departure[i] >= arrival[i]
  require cumulative offset[i] >= offset[i-1]
```

---

## 8. Trip scheduling module

| Field | Detail |
| --- | --- |
| **Responsibility** | Dated trips, publication, lifecycle, cancellation |
| **Controllers** | `GET /trips`, `POST /admin/trips`, `PATCH /admin/trips/:id/status` |
| **Validation** | Service date not in the past; unique train + service date; route, coaches, fares present |
| **Business logic** | Publication snapshots route, coaches, seats, fares and generates inventory atomically (`BR-SCHEDULE-004`) |
| **Error handling** | `409` duplicate trip or invalid transition; `422` missing configuration |
| **DB interactions** | `trips`, `trip_stops`, `trip_seat_inventory` in one transaction |
| **Edge cases** | Cancelling a trip with confirmed bookings (`RISK-013`); publication failure must roll back completely |

```ts
type TripStatus = 'DRAFT' | 'PUBLISHED' | 'DEPARTED' | 'COMPLETED' | 'CANCELLED';
```

---

## 9. Search module

| Field | Detail |
| --- | --- |
| **Responsibility** | Journey search, filtering, sorting, trip detail |
| **Controllers** | `GET /search/trips`, `GET /trips/:id` |
| **Validation** | Distinct active stations; valid date; bounded string lengths; allowlisted sort fields |
| **Business logic** | Match trips where origin sequence < destination sequence; exclude cancelled; server-calculated fare and availability |
| **Error handling** | `400` invalid input; empty result is a valid `200` |
| **Security** | No passenger or payment data in responses; no arbitrary sort injection |
| **DB interactions** | Join `trips` → `trip_stops` twice; availability from `seat_allocations` |
| **Edge cases** | Same station for origin and destination; stations present but reversed; date at the horizon boundary |

---

## 10. Seat inventory module

| Field | Detail |
| --- | --- |
| **Responsibility** | Segment availability and allocation truth |
| **Controllers** | `GET /trips/:id/availability`, `GET /trips/:id/seat-map` |
| **Validation** | Valid segment; published trip |
| **Business logic** | A seat is available for a segment when no `HELD` or `CONFIRMED` allocation overlaps; expired holds excluded (`BR-RESERVATION-008`) |
| **DB interactions** | Range overlap query over `seat_allocations` |
| **Edge cases** | Stale holds before the sweeper runs; adjacent-segment reuse; same seat on another trip |

```text
availableSeats(tripId, from, to):
  expireStaleAllocations(tripId, [from, to))        -- same transaction
  return seats where NOT EXISTS (
    select 1 from seat_allocations a
    where a.trip_id = tripId
      and a.seat_id = seat.id
      and a.status in ('HELD','CONFIRMED')
      and int4range(a.origin, a.destination, '[)') && int4range(from, to, '[)')
  )
```

Full design: [`../09-database/seat-inventory.md`](../09-database/seat-inventory.md).

---

## 11. Seat reservation module

| Field | Detail |
| --- | --- |
| **Responsibility** | Create, extend-never, and release temporary holds |
| **Controllers** | `POST /holds`, `DELETE /holds/:id` |
| **Validation** | Authenticated passenger; seat count ≤ configured limit; seats belong to the trip |
| **Business logic** | One transaction: expire stale, insert `HELD` rows with server `expires_at`; no partial set |
| **Error handling** | `409` seat taken or hold limit; `400` invalid seats; idempotent replay returns the original hold |
| **Security** | Hold owned by the creating passenger; expiry server-controlled |
| **DB interactions** | `reservations`, `seat_allocations` |
| **Edge cases** | Concurrent identical requests; hold limit boundary; duplicate idempotency key with a different body → `409` |

```ts
interface ReservationService {
  createHold(p: Principal, input: { tripId: string; from: number; to: number; seatIds: string[] }, key: string): Promise<Hold>;
  releaseHold(p: Principal, holdId: string): Promise<void>;
}
```

---

## 12. Booking module

| Field | Detail |
| --- | --- |
| **Responsibility** | Convert a hold into a `PENDING_PAYMENT` booking with PNR and fare snapshot |
| **Controllers** | `POST /bookings`, `GET /bookings`, `GET /bookings/:id` |
| **Validation** | Passenger count matches seats; name/age bounds; passenger type allowlist |
| **Business logic** | One hold → at most one booking (`UNIQUE(hold_id)`); fare from the server; status machine enforced server-side |
| **Error handling** | `409` expired hold or lost seat; `404` foreign booking; `422` passenger limit |
| **Security** | Owner-only access; `404` rather than `403` for foreign resources |
| **DB interactions** | `bookings`, `booking_seats`, `passengers` in one transaction |
| **Edge cases** | Hold expires mid-checkout; PNR collision (retry outside the transaction or via savepoint); duplicate idempotency key |

---

## 13. Payment module

| Field | Detail |
| --- | --- |
| **Responsibility** | Sandbox intents, webhook verification, idempotency, reconciliation |
| **Controllers** | `POST /bookings/:id/payment`, `POST /webhooks/payment` |
| **Validation** | Amount and currency from the server; signature, timestamp tolerance, reference |
| **Business logic** | Confirm only on verified success; duplicate event returns prior outcome; late payment reconciled, never overwriting another booking |
| **Error handling** | `401`/`400` invalid signature; `409` state conflict; `503` provider unavailable |
| **Security** | HMAC verification; replay protection; no card data |
| **DB interactions** | `payments`, `payment_events` (`UNIQUE(provider, provider_event_id)`) |
| **Edge cases** | Amount mismatch; currency mismatch; event for unknown booking; concurrent duplicate delivery |

---

## 14. Ticket module

| Field | Detail |
| --- | --- |
| **Responsibility** | Generate, render, and verify digital tickets |
| **Controllers** | `GET /bookings/:id/ticket`, `POST /tickets/verify` |
| **Validation** | Booking must be `CONFIRMED`; token format and signature |
| **Business logic** | One ticket per booking (`UNIQUE(booking_id)`); validity derived from live booking and trip status |
| **Security** | Owner-only download; verification limited to operators and administrators; token grants no access |
| **DB interactions** | `tickets` |
| **Edge cases** | Ticket for a cancelled booking; tampered token; token for a trip on another date |

---

## 15. Cancellation module

| Field | Detail |
| --- | --- |
| **Responsibility** | Cancel an eligible booking and release seats |
| **Controllers** | `POST /bookings/:id/cancel` |
| **Validation** | Booking `CONFIRMED`; before cutoff; trip not departed; policy allows |
| **Business logic** | Release allocations, set `CANCELLED`, invalidate ticket, create refund record — one transaction |
| **Error handling** | `409` after cutoff or already cancelled; `404` foreign booking |
| **DB interactions** | `bookings`, `seat_allocations`, `tickets`, `refunds` |
| **Edge cases** | Repeated cancellation must not create a second refund; cancellation racing a payment webhook |

---

## 16. Refund module

| Field | Detail |
| --- | --- |
| **Responsibility** | Calculate and record simulated refunds |
| **Controllers** | `POST /admin/refunds`, `GET /bookings/:id/refund` |
| **Validation** | Captured payment exists; amount ≤ captured; policy tier resolved |
| **Business logic** | One successful refund per payment; no real money movement |
| **DB interactions** | `refunds`; partial unique index on successful refunds |
| **Edge cases** | Refund after trip cancellation; refund failure requiring manual review |

---

## 17. Notification module

| Field | Detail |
| --- | --- |
| **Responsibility** | Record in-app notifications; no outbound channel in MVP |
| **Controllers** | `GET /notifications`, `PATCH /notifications/:id/read` |
| **Business logic** | Written by domain events (booking confirmed, trip cancelled, refund issued) |
| **Security** | Owner-only |
| **Edge cases** | Notification for a booking the user no longer owns — never occurs, ownership is immutable |

---

## 18. Administration module

| Field | Detail |
| --- | --- |
| **Responsibility** | Fare and policy configuration, dashboards, oversight |
| **Controllers** | `GET /admin/dashboard`, `PATCH /admin/config`, `GET /admin/audit` |
| **Validation** | Non-negative money; bounded hold duration and seat limit |
| **Business logic** | Configuration is versioned; new operations use the new version; existing bookings keep snapshots |
| **Security** | Administrator only; every change audited |
| **DB interactions** | `config_versions`, `audit_logs` |
| **Edge cases** | Changing hold duration while holds are active — existing holds keep their stored expiry |

---

## 19. Audit module

| Field | Detail |
| --- | --- |
| **Responsibility** | Append-only record of privileged and security-relevant actions |
| **Interface** | `record(event: AuditEvent): Promise<void>` — called by other services |
| **Fields** | Actor ID, role, action, target type, target ID, outcome, reason, request ID, timestamp |
| **Rules** | No update or delete path; no secrets; no unnecessary PII |
| **DB interactions** | `audit_logs`; insert only |
| **Edge cases** | Audit write failure inside a privileged transaction must fail the transaction |

```ts
interface AuditEvent {
  actorId: string | null;
  actorRole: string | null;
  action: string;
  targetType: string;
  targetId: string | null;
  outcome: 'SUCCESS' | 'FAILURE';
  reason?: string;
  requestId: string;
}
```

---

## 20. Cross-cutting concerns

| Concern | Implementation point |
| --- | --- |
| Request ID | Middleware; echoed in every response and log line |
| Error mapping | Central handler; no stack traces to clients |
| Rate limiting | Middleware per route group |
| Body size limit | Middleware |
| CORS | Explicit allowlist |
| Security headers | Helmet / CSP |
| Idempotency | Middleware + table for booking and payment |
| Logging redaction | Logger serializer |

**Traces:** `NFR-SECURITY-002`, `NFR-SECURITY-004`, `NFR-SECURITY-006`, `NFR-SECURITY-013`.
