# API Endpoint Registry

- **Status:** Proposed
- **Last updated:** 2026-12-06
- **Phase:** API structure scaffold
- **Related:** [`README.md`](README.md), [`openapi.yaml`](openapi.yaml), [`../07-architecture/LLD.md`](../07-architecture/LLD.md), [`directory-structure.md`](directory-structure.md)

> Registry of planned structure. No route is implemented or registered.

---

## 1. Purpose and authority

This document is the canonical registry of **where each endpoint lives in the
codebase**: module ownership, route file, mounting point, and layer.

It does **not** replace the wire contract. Authority is split:

| Concern | Canonical source |
| --- | --- |
| Paths, HTTP methods, roles, status codes, error codes, request/response bodies | [`openapi.yaml`](openapi.yaml) and [`README.md`](README.md) §1–§2 |
| Module ownership, folder and file location, mount point, layer placement | This registry |

**Precedence rule.** If this registry and the contract disagree on a path, a
method, a role, a status code, an error code, or a payload field, the contract
wins and this registry is defective. If the contract and the LLD disagree on
those same items, the contract wins (see §7). This registry may only decide the
*code location* of an operation, never its meaning.

No owner decision, ADR, or open question is resolved here. Items that would
change the wire contract are recorded as conflicts (§7) and reserved paths (§8),
not decided.

---

## 2. Base path and versioning

| Rule | Value | Source |
| --- | --- | --- |
| Base path | `/api/v1` | `README.md` §1, `AGENTS.md` §10.1 |
| Breaking change | new prefix `/api/v2` | `README.md` §1 |
| Additive change | same version | `README.md` §1 |
| Webhook path | `/api/v1/webhooks/payment` unless §10 decides otherwise | `README.md` §2 |
| Version constants | `packages/shared/src/api/api-version.ts` | placeholder exists; comments only |
| Router mount | `apps/api/src/http/router.ts` | placeholder exists; comments only |

**No `/api/v1` router is registered.** No Express application runs, no route
module is mounted, and no endpoint in this registry is reachable. The version
constant, the router assembly file, and the 21 module folders exist only as
comment-only placeholder files with no `package.json` and no dependencies.

---

## 3. Module inventory (21 modules)

Layer files are listed in the shorthand `<prefix>.{routes,controller,service,repository,validation,types}.ts`.
All 21 folders exist as comment-only placeholders: 21 x 6 = 126 files, no
executable code (§9).

| Folder | Layer files | Primary responsibility | Tables owned | LLD | Contract IDs |
| --- | --- | --- | --- | --- | --- |
| `auth` | `auth.{…}.ts` | Registration, login, logout, session resolution, role lookup | Better Auth tables (4); `user_profiles` inserted at registration **via the `users` service** | §1 | `API-AUTH-01`–`04` |
| `users` | `user.{…}.ts` | Profile read/update; account and role administration | `user_profiles` | §2 | `API-USR-01`, `API-USR-02`, `API-ADM-02`–`04` |
| `stations` | `station.{…}.ts` | Station master data | `stations` | §3 | `API-CAT-01`, `API-CAT-03`, `API-CAT-04` |
| `trains` | `train.{…}.ts` | Reusable train master data (not trips) | `trains` | §4 | `API-CAT-05`, `API-CAT-06` |
| `coaches` | `coach.{…}.ts` | Coach definition, class, capacity, layout | `coaches` | §5 | `API-CAT-07` |
| `seats` | `seat.{…}.ts` | Seat definition within a coach | `seats` | §6 | `API-CAT-08` |
| `routes` | `route.{…}.ts` | Ordered railway route definitions and stops | `routes`, `route_stops` | §7 | `API-CAT-09`, `API-CAT-10` |
| `trips` | `trip.{…}.ts` | Dated trips, publication, lifecycle, manifest | `trips`, `trip_stops`, `trip_fares` | §8 | `API-CAT-02`, `API-SCH-01`–`04` |
| `search` | `search.{…}.ts` | Journey search, filtering, sorting (read composition) | none (composes `trips`, `inventory`, `fares`) | §9 | `API-SRC-01` |
| `fares` | `fare.{…}.ts` | Pure fare calculation; server is the only fare authority | none — computation only; inputs from `trip_fares` (data dictionary §3.3) and `fare_rules` (§2.7), supplied by `trips` | — (no LLD section) | **none** — no v1 endpoint |
| `inventory` | `inventory.{…}.ts` | Segment availability and allocation truth | `seat_allocations` (read) | §10 | `API-INV-01` |
| `reservations` | `reservation.{…}.ts` | Create and release temporary seat holds; owns `seat_allocations` writes | `reservations`, `seat_allocations` | §11 | `API-INV-02`–`04` |
| `bookings` | `booking.{…}.ts` | Booking lifecycle, passengers, PNR, fare snapshot | `bookings`, `passengers`, `booking_seats` | §12 | `API-BKG-01`–`03`, `API-ADM-08` |
| `cancellation` | `cancellation.{…}.ts` | Cancel an eligible booking in one transaction: release allocations, set status, void ticket, create refund | none (composes `bookings`, `inventory`, `tickets`, `refunds`) | §15 | `API-BKG-04` |
| `payments` | `payment.{…}.ts` | Sandbox intents, webhook verification, idempotency, reconciliation | `payments`, `payment_events` | §13 | `API-PAY-01`–`03` |
| `tickets` | `ticket.{…}.ts` | Ticket generation, rendering, verification | `tickets` | §14 | `API-TKT-01`, `API-TKT-02` |
| `refunds` | `refund.{…}.ts` | Calculate and record simulated refunds | `refunds` | §16 | `API-PAY-04`, `API-ADM-09` |
| `notifications` | `notification.{…}.ts` | In-app notifications; no outbound channel | `notifications` | §17 | `API-USR-03`, `API-USR-04` |
| `admin` | `admin.{…}.ts` | Dashboard, versioned configuration, oversight | `config_versions` | §18 | `API-ADM-01`, `API-ADM-06`, `API-ADM-07` |
| `analytics` | `analytics.{…}.ts` | Read-only aggregate projection | none (aggregates across modules) | — (no LLD section) | `API-ADM-10` |
| `audit` | `audit.{…}.ts` | Append-only audit record plus administrator read | `audit_logs` (append + read) | §19 | `API-ADM-05` |

**Table not assigned to any module.** `idempotency_keys` (data dictionary §8.3)
is a cross-cutting table owned by HTTP middleware (§9), not by a domain module.
No endpoint in §5 accesses it directly.

**Fares are unapproved.** The fare model has no ADR. `AGENTS.md` §19 lists a
fare-model decision as `ADR-006`, but the real ADR register uses
`ADR-0006` for frontend/backend separation and no fare-model ADR was written
(§7 `CF-12`). `fares` therefore cites the data dictionary (`fare_rules` §2.7,
`trip_fares` §3.3) and `BR-013`, `BR-014`, `BR-015` only: integer poisha, server
calculation, fare snapshot at confirmation. **Fare-model ADR not written; model
unapproved.** The module exists so the calculation boundary is not scattered
across `search`, `bookings`, and `trips`, not because the rule set is settled.

**Analytics owns no table.** `API-ADM-10` is a projection; it must read through
owning services or a reviewed read model, never by joining other modules' tables
directly (§6, §10).

---

## 4. Module reconciliation against the 23 requested modules

The 23 requested names come from the owner's task brief, not from a document in
this repository.

| # | Requested module | Disposition | Reason |
| --- | --- | --- | --- |
| 1 | Authentication | `auth` (direct) | One-to-one |
| 2 | Users | `users` (direct) | One-to-one |
| 3 | Stations | `stations` (direct) | One-to-one |
| 4 | Trains | `trains` (direct) | One-to-one |
| 5 | Coaches | `coaches` (direct) | One-to-one |
| 6 | Seats | `seats` (direct) | One-to-one |
| 7 | Routes | `routes` (direct) | Railway route master data (table `routes`), not Express routers — see §9 |
| 8 | Trips | `trips` (direct) | One-to-one |
| 9 | Schedules | **merged into `trips`** | A trip *is* the dated schedule; `trip_stops` holds the timetable. No separate module and no separate path |
| 10 | Search | `search` (direct) | One-to-one |
| 11 | Fares | `fares` (direct name, **no v1 endpoint**) | Pure calculation module; no contract operation, so no route is registered |
| 12 | Seat inventory | `inventory` (**renamed**) | Folder name shortened; responsibility unchanged |
| 13 | Reservations | `reservations` (direct name) | Owns seat holds; table `reservations`; routes are `/holds` |
| 14 | Bookings | `bookings` (direct) | One-to-one |
| 15 | Passengers | **merged into `bookings`** | `passengers` is a child table of a booking; there is no independent passenger account and no passenger-facing endpoint |
| 16 | Payments | `payments` (direct) | One-to-one |
| 17 | Tickets | `tickets` (direct) | One-to-one |
| 18 | Refunds | `refunds` (direct) | One-to-one |
| 19 | Notifications | `notifications` (direct) | Contract paths sit under `/users/me/notifications`; the module owns the table and the handler |
| 20 | Operators | **not a module** | `RAILWAY_OPERATOR` is a role. Its surface is the `/admin/*` prefix on owning modules (§6) |
| 21 | Administrators | `admin` (**renamed**) | Administrative dashboard and configuration only; the rest of the admin surface stays with owning modules |
| 22 | Analytics | `analytics` (direct name; read-only projection) | One endpoint, no tables, no writes |
| 23 | Audit logs | `audit` (**renamed**) | Append-only writer called by other services, plus the administrator read |
| — | *(addition)* `cancellation` | **added** — not in the requested list | `LLD.md` §15 defines it and it owns a distinct transaction: release allocations, void ticket, create refund, in one atomic step. Putting it in `bookings` would hide the cross-module write |

**Arithmetic.** 23 requested = 20 mapped to a folder (of which 3 are renamed:
`inventory`, `admin`, `audit`) + 2 merged (`schedules`, `passengers`) + 1
role-only (`operators`). Plus 1 addition (`cancellation`) = **21 folders**. The
20 / 2 / 1 split is derived from the folder names and the dispositions above; it
was not counted from a pre-existing list, because no such list exists in the
repository.

---

## 5. Endpoint registry — all 47 operations

Paths are relative to `/api/v1`. Method, path, roles, and purpose are reproduced
from [`README.md`](README.md) §2. **No route is registered or implemented.**

Legend:

- **Auth** — `public` (no session), `session` (cookie session), `signature` (HMAC only).
- **Idempotency** — `required`, `optional`, `provider event id`, `—`.
- **`§8 common set`** — the shared catalog/scheduling error list published in
  `README.md` §8: `400 VALIDATION_FAILED`, `401 UNAUTHENTICATED`,
  `403 FORBIDDEN`, `404 NOT_FOUND`, `409 DUPLICATE`, `409 INVALID_STATE`, `422`.
- **`not itemised`** — the operation exists in the §2 catalogue but §3–§8 do not
  itemise its errors. This registry does not supply codes the contract omits.
- A bare status with no code means the contract gives the status but not the
  code; the code must be chosen from §1.4 at implementation time.
- Where §3–§8 group two operations under one error list, that list is reproduced
  unchanged for each member of the group.

| API ID | Method | Path | Module | Route file | Roles | Auth | Idempotency | Rate limit | Success | Error codes | Purpose |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `API-AUTH-01` | POST | `/auth/register` | `auth` | `auth/auth.routes.ts` | public | public | — | 5 / hour / IP | `201` | `400 VALIDATION_FAILED`, `409 DUPLICATE`, `429 RATE_LIMITED` | Create a passenger account |
| `API-AUTH-02` | POST | `/auth/login` | `auth` | `auth/auth.routes.ts` | public | public | — | 10 / 15 min / IP + email | `200` | `400 VALIDATION_FAILED`, `401 UNAUTHENTICATED`, `429 RATE_LIMITED` | Authenticate |
| `API-AUTH-03` | POST | `/auth/logout` | `auth` | `auth/auth.routes.ts` | A | session | — | 120 / min / user | `204` | `401 UNAUTHENTICATED` | Revoke session |
| `API-AUTH-04` | GET | `/auth/session` | `auth` | `auth/auth.routes.ts` | A | session | — | 120 / min / user | `200` | `401 UNAUTHENTICATED` | Current principal |
| `API-USR-01` | GET | `/users/me` | `users` | `users/user.routes.ts` | A | session | — | 120 / min / user | `200` | `400 VALIDATION_FAILED`, `401 UNAUTHENTICATED`, `429 RATE_LIMITED` | Own profile |
| `API-USR-02` | PATCH | `/users/me` | `users` | `users/user.routes.ts` | A | session | — | 120 / min / user | `200` | `400 VALIDATION_FAILED`, `401 UNAUTHENTICATED`, `429 RATE_LIMITED` | Update own profile |
| `API-USR-03` | GET | `/users/me/notifications` | `notifications` | `notifications/notification.routes.ts` | A | session | — | 120 / min / user | `200` | `400 VALIDATION_FAILED`, `401 UNAUTHENTICATED`, `404 NOT_FOUND` | In-app notifications |
| `API-USR-04` | PATCH | `/users/me/notifications/{id}` | `notifications` | `notifications/notification.routes.ts` | A | session | — | 120 / min / user | `204` | `400 VALIDATION_FAILED`, `401 UNAUTHENTICATED`, `404 NOT_FOUND` | Mark read |
| `API-CAT-01` | GET | `/stations` | `stations` | `stations/station.routes.ts` | public | public | — | 120 / min / IP | `200` | `400 VALIDATION_FAILED` | List stations |
| `API-CAT-02` | GET | `/trips/{id}` | `trips` | `trips/trip.routes.ts` | public | public | — | 120 / min / IP | `200` | `404 NOT_FOUND` | Trip detail with stops and fares |
| `API-SRC-01` | GET | `/search/trips` | `search` | `search/search.routes.ts` | public | public | — | 60 / min / IP | `200` | `400 VALIDATION_FAILED` | Journey search |
| `API-INV-01` | GET | `/trips/{id}/seat-map` | `inventory` | `inventory/inventory.routes.ts` | public | public | — | 120 / min / IP | `200` | `400 VALIDATION_FAILED`, `404 NOT_FOUND` | Segment seat availability |
| `API-INV-02` | POST | `/holds` | `reservations` | `reservations/reservation.routes.ts` | A, PASSENGER | session | — | 20 / 10 min / user | `201` | `400 VALIDATION_FAILED`, `401 UNAUTHENTICATED`, `409 SEAT_UNAVAILABLE`, `422 PASSENGER_LIMIT_EXCEEDED`, `429 RATE_LIMITED` | Create a hold |
| `API-INV-03` | GET | `/holds/{id}` | `reservations` | `reservations/reservation.routes.ts` | A, owner | session | — | 120 / min / user | `200` | `401 UNAUTHENTICATED`, `404 NOT_FOUND`, `409` | Hold status and countdown |
| `API-INV-04` | DELETE | `/holds/{id}` | `reservations` | `reservations/reservation.routes.ts` | A, owner | session | — | 120 / min / user | `204` | `401 UNAUTHENTICATED`, `404 NOT_FOUND`, `409` | Release a hold |
| `API-BKG-01` | POST | `/bookings` | `bookings` | `bookings/booking.routes.ts` | A, PASSENGER | session | required | 10 / 10 min / user | `201` | `400 VALIDATION_FAILED`, `401 UNAUTHENTICATED`, `409 HOLD_EXPIRED`, `409 IDEMPOTENCY_MISMATCH`, `422`, `429 RATE_LIMITED` | Create a booking from a hold |
| `API-BKG-02` | GET | `/bookings` | `bookings` | `bookings/booking.routes.ts` | A | session | — | 120 / min / user | `200` | `401 UNAUTHENTICATED`, `404 NOT_FOUND` | Own bookings, paginated |
| `API-BKG-03` | GET | `/bookings/{id}` | `bookings` | `bookings/booking.routes.ts` | A, owner | session | — | 120 / min / user | `200` | `401 UNAUTHENTICATED`, `404 NOT_FOUND` | Booking detail |
| `API-BKG-04` | POST | `/bookings/{id}/cancel` | `cancellation` | `cancellation/cancellation.routes.ts` | A, owner | session | optional | 120 / min / user | `200` | `401 UNAUTHENTICATED`, `404 NOT_FOUND`, `409 INVALID_STATE`, `409 CANCELLATION_WINDOW_CLOSED` | Cancel a booking |
| `API-PAY-01` | POST | `/bookings/{id}/payment` | `payments` | `payments/payment.routes.ts` | A, owner | session | required | 10 / 10 min / user | `201` | `401 UNAUTHENTICATED`, `404 NOT_FOUND`, `409 INVALID_STATE`, `503 DEPENDENCY_UNAVAILABLE` | Initiate sandbox payment |
| `API-PAY-02` | GET | `/bookings/{id}/payments` | `payments` | `payments/payment.routes.ts` | A, owner | session | — | 120 / min / user | `200` | `401 UNAUTHENTICATED`, `404 NOT_FOUND` | Payment history |
| `API-PAY-03` | POST | `/webhooks/payment` | `payments` | `payments/payment.routes.ts` | provider | signature | provider event id | 300 / min / provider | `200` | `400 VALIDATION_FAILED`, `401` (invalid signature), `422 PAYMENT_AMOUNT_MISMATCH` | Signed payment event |
| `API-PAY-04` | POST | `/admin/payments/{id}/refund` | `refunds` | `refunds/refund.routes.ts` | A, ADMIN | session | — | 120 / min / user | `201` | `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `422` | Issue a refund |
| `API-TKT-01` | GET | `/bookings/{id}/ticket` | `tickets` | `tickets/ticket.routes.ts` | A, owner | session | — | 120 / min / user | `200` | `401 UNAUTHENTICATED`, `404 NOT_FOUND`, `409` | Printable ticket |
| `API-TKT-02` | POST | `/tickets/verify` | `tickets` | `tickets/ticket.routes.ts` | A, OPERATOR/ADMIN | session | — | 120 / min / operator | `200` | `400 VALIDATION_FAILED`, `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `422` | Verify a token |
| `API-ADM-01` | GET | `/admin/dashboard` | `admin` | `admin/admin.routes.ts` | A, OPERATOR/ADMIN | session | — | 120 / min / user | `200` | not itemised | Operational summary |
| `API-ADM-02` | GET | `/admin/users` | `users` | `users/user.routes.ts` | A, ADMIN | session | — | 120 / min / user | `200` | `400 VALIDATION_FAILED`, `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `409` | List users |
| `API-ADM-03` | PATCH | `/admin/users/{id}/role` | `users` | `users/user.routes.ts` | A, ADMIN | session | — | 120 / min / user | `200` | `400 VALIDATION_FAILED`, `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `409` | Change role |
| `API-ADM-04` | PATCH | `/admin/users/{id}/status` | `users` | `users/user.routes.ts` | A, ADMIN | session | — | 120 / min / user | `200` | `400 VALIDATION_FAILED`, `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `409` | Enable or disable |
| `API-ADM-05` | GET | `/admin/audit` | `audit` | `audit/audit.routes.ts` | A, ADMIN | session | — | 120 / min / user | `200` | `400 VALIDATION_FAILED`, `401 UNAUTHENTICATED`, `403 FORBIDDEN` | Audit log |
| `API-ADM-06` | GET | `/admin/config` | `admin` | `admin/admin.routes.ts` | A, ADMIN | session | — | 120 / min / user | `200` | `400 VALIDATION_FAILED`, `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `422` | Current configuration |
| `API-ADM-07` | PATCH | `/admin/config` | `admin` | `admin/admin.routes.ts` | A, ADMIN | session | — | 120 / min / user | `200` | `400 VALIDATION_FAILED`, `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `422` | Update configuration |
| `API-ADM-08` | GET | `/admin/bookings` | `bookings` | `bookings/booking.routes.ts` | A, OPERATOR/ADMIN | session | — | 120 / min / user | `200` | not itemised | Booking oversight |
| `API-ADM-09` | GET | `/admin/refunds` | `refunds` | `refunds/refund.routes.ts` | A, ADMIN | session | — | 120 / min / user | `200` | not itemised | Refund queue |
| `API-ADM-10` | GET | `/admin/analytics/summary` | `analytics` | `analytics/analytics.routes.ts` | A, ADMIN | session | — | 120 / min / user | `200` | not itemised | Aggregate metrics |
| `API-CAT-03` | POST | `/admin/stations` | `stations` | `stations/station.routes.ts` | A, OPERATOR/ADMIN | session | — | 120 / min / user | `201` | `§8 common set` | Create station |
| `API-CAT-04` | PATCH | `/admin/stations/{id}` | `stations` | `stations/station.routes.ts` | A, OPERATOR/ADMIN | session | — | 120 / min / user | `200` | `§8 common set` | Update station |
| `API-CAT-05` | POST | `/admin/trains` | `trains` | `trains/train.routes.ts` | A, OPERATOR/ADMIN | session | — | 120 / min / user | `201` | `§8 common set` | Create train |
| `API-CAT-06` | PATCH | `/admin/trains/{id}` | `trains` | `trains/train.routes.ts` | A, OPERATOR/ADMIN | session | — | 120 / min / user | `200` | `§8 common set` | Update train |
| `API-CAT-07` | POST | `/admin/trains/{id}/coaches` | `coaches` | `coaches/coach.routes.ts` | A, OPERATOR/ADMIN | session | — | 120 / min / user | `201` | `§8 common set` | Add coach |
| `API-CAT-08` | POST | `/admin/coaches/{id}/seats` | `seats` | `seats/seat.routes.ts` | A, OPERATOR/ADMIN | session | — | 120 / min / user | `201` | `§8 common set` | Generate seats |
| `API-CAT-09` | POST | `/admin/routes` | `routes` | `routes/route.routes.ts` | A, OPERATOR/ADMIN | session | — | 120 / min / user | `201` | `§8 common set` | Create route |
| `API-CAT-10` | PATCH | `/admin/routes/{id}` | `routes` | `routes/route.routes.ts` | A, OPERATOR/ADMIN | session | — | 120 / min / user | `200` | `§8 common set` | Update or version route |
| `API-SCH-01` | POST | `/admin/trips` | `trips` | `trips/trip.routes.ts` | A, OPERATOR/ADMIN | session | — | 120 / min / user | `201` | `§8 common set` | Create a draft trip |
| `API-SCH-02` | POST | `/admin/trips/{id}/publish` | `trips` | `trips/trip.routes.ts` | A, OPERATOR/ADMIN | session | — | 120 / min / user | `200` | `§8 common set` | Publish and generate inventory |
| `API-SCH-03` | PATCH | `/admin/trips/{id}/status` | `trips` | `trips/trip.routes.ts` | A, OPERATOR/ADMIN | session | — | 120 / min / user | `200` | `§8 common set` | Change trip status |
| `API-SCH-04` | GET | `/admin/trips/{id}/manifest` | `trips` | `trips/trip.routes.ts` | A, OPERATOR/ADMIN | session | — | 120 / min / user | `200` | `§8 common set` | Passenger manifest |

**Counts.** 47 operation rows. 43 distinct paths: 4 paths carry two operations
each (`/users/me`, `/holds/{id}`, `/bookings`, `/admin/config`) = 8 operations on
4 paths, plus 39 operations on 39 single-operation paths, so 4 + 39 = 43 paths
and 8 + 39 = 47 operations.

**Per-module distribution.** `auth` 4, `users` 5, `notifications` 2, `stations`
3, `trains` 2, `coaches` 1, `seats` 1, `routes` 2, `trips` 5, `search` 1,
`fares` 0, `inventory` 1, `reservations` 3, `bookings` 4, `cancellation` 1,
`payments` 3, `tickets` 2, `refunds` 2, `admin` 3, `analytics` 1, `audit` 1
= 47.

**`API-INV-02` idempotency note.** `README.md` §5 lists `Idempotency-Key` as
*recommended* for `POST /holds`, and `LLD.md` §11 expects a replayed request to
return the original hold. §1.6 does not list the operation. The registry
therefore records `—` per §1.6 and flags the gap in §10; it does not promote the
header to `required`.

**`API-SCH-04` cross-module note.** The manifest is mounted in `trips` because
the contract prefix is `SCH`, but passenger names and seats belong to
`bookings`. `trips` must read them through the `bookings` service, not from
`passengers` or `booking_seats` directly (§6).

---

## 6. Admin surface ownership rule

**The `/admin` prefix is a mount point, not a module boundary.**

There is no "admin module" that owns every administrative endpoint. Each owning
module exports its own admin-prefixed routes, mounted under `/api/v1/admin`:

| Mounted prefix | Owning module |
| --- | --- |
| `/admin/stations` | `stations` |
| `/admin/trains`, `/admin/coaches` | `trains`, `coaches` |
| `/admin/routes` | `routes` |
| `/admin/trips` | `trips` |
| `/admin/users` | `users` |
| `/admin/bookings` | `bookings` |
| `/admin/payments/{id}/refund`, `/admin/refunds` | `refunds` |
| `/admin/audit` | `audit` |
| `/admin/analytics` | `analytics` |
| `/admin/dashboard`, `/admin/config` | `admin` |

Rules:

1. A module must not read or write another module's tables to serve an
   admin-prefixed route. Cross-module reads go through the owning module's
   service interface (`AGENTS.md` §6.3).
2. `RAILWAY_OPERATOR` is a role, not a module. Operator-facing capability is
   expressed as the role requirement on the owning module's route, per the
   permission matrix in `docs/03-user-roles-and-permissions.md` §2.
3. The `/admin` prefix carries the stricter role requirement; it is not itself
   an authorization check. Each route declares its own role, reproduced in §5.
4. `admin` owns dashboards and configuration only. It is not a router aggregator.
5. HTTP router assembly lives in `apps/api/src/http/router.ts`, not in `admin`
   and not in `modules/routes/`.

---

## 7. Conflict register (LLD and catalogue vs approved contract)

Treatment is limited to **code location**. This registry never picks a winner
for anything that would change the wire contract.

| ID | Source A | Source B | Divergence | Registry treatment | Status |
| --- | --- | --- | --- | --- | --- |
| `CF-01` | `LLD.md` §16: `POST /admin/refunds` | `README.md` §2: `API-PAY-04 POST /admin/payments/{id}/refund` | Different path for issuing a refund | Registered at the contract path; module `refunds` | resolved by contract precedence |
| `CF-02` | `LLD.md` §16: `GET /bookings/:id/refund` | Catalogue has no per-booking refund read; `API-ADM-09 GET /admin/refunds` is a queue | Different resource (one booking's refund vs the refund queue) | Only `API-ADM-09` registered. The LLD read is reserved and unregistered (§8) | needs owner/architect decision |
| `CF-03` | `LLD.md` §17: `GET /notifications` | `API-USR-03 GET /users/me/notifications` | Collection path | Registered at the contract path; module `notifications`; handler mounted under the `users` prefix | resolved by contract precedence |
| `CF-04` | `LLD.md` §17: `PATCH /notifications/:id/read` | `API-USR-04 PATCH /users/me/notifications/{id}` with body `{ read: true }` and `204` | Different path shape and an explicit body instead of a `/read` sub-path | Registered at the contract path and body | resolved by contract precedence |
| `CF-05` | `LLD.md` §4, §5, §6, §7, §8, §10 list `GET /trains`, `GET /routes`, `GET /trains/:id/coaches`, `GET /coaches/:id/seats`, `GET /trips` (list), `GET /trips/:id/availability` | None of the six is in the 47-operation catalogue | Six LLD read endpoints have no contract operation | Not registered; all six reserved (§8). Note `docs/12-ui-ux/page-api-map.md` `P-17` depends on `GET /trips` | needs owner/architect decision |
| `CF-06` | `LLD.md` §10: `GET /trips/:id/availability` | `API-INV-01 GET /trips/{id}/seat-map` | Two names for segment availability; contract has only the seat map | Seat map registered; availability reserved and unregistered | resolved by contract precedence |
| `CF-07` | `LLD.md` §9 assigns `GET /trips/:id` to the **search** module | Catalogue labels it `API-CAT-02` (catalog prefix) | Module ownership and ID prefix disagree | Assigned to `trips` — it returns a trip aggregate and `search` must not own trip data. The `CAT` prefix stays as the contract states it | needs owner/architect decision |
| `CF-08` | `README.md` §1.8 lists `POST /auth/forgot-password` and `POST /auth/reset-password`, and §1.7 gives a rate limit for forgot-password | Neither appears in the 47-operation catalogue; both are marked **Deferred** (`OQ-010`) | The auth surface table and the catalogue disagree | Deferred, not registered (§8). The `auth` router must not expose them | needs owner/architect decision |
| `CF-09` | `LLD.md` §18 lists controllers `GET /admin/dashboard`, `PATCH /admin/config`, `GET /admin/audit` | Catalogue has `API-ADM-06 GET /admin/config` **and** `API-ADM-07 PATCH /admin/config` | LLD omits the configuration read | Both registered in `admin` | resolved by contract precedence |
| `CF-10` | `LLD.md` §13 lists controllers `POST /bookings/:id/payment`, `POST /webhooks/payment` | Catalogue has `API-PAY-02 GET /bookings/{id}/payments` | LLD omits payment history | Registered in `payments` | resolved by contract precedence |
| `CF-11` | `LLD.md` §8 lists DB interactions with `trip_seat_inventory` | `docs/09-database/data-dictionary.md` §9 lists 24 application tables and has no `trip_seat_inventory` | A table name that does not exist in field-level truth | Ownership recorded as `trips`, `trip_stops`, `trip_fares`; `seat_allocations` is written by `reservations` and read by `inventory` | needs owner/architect decision |
| `CF-12` | `AGENTS.md` §19 numbers decisions `ADR-001`–`ADR-014` (for example `ADR-006` = fare model) | `docs/07-architecture/adr/README.md` registers `ADR-0001`–`ADR-0012` (`ADR-0006` = frontend/backend separation) | Two incompatible numbering schemes; no mapping exists | Registry cites the files in `docs/07-architecture/adr/` and never the `AGENTS.md` numbers. Fares are recorded as having **no ADR** | needs owner/architect decision |

**Summary.** 12 rows: 6 resolved by contract precedence, 6 awaiting an owner or
architect decision.

---

## 8. Reserved but unregistered paths

Each path below appears in the LLD or in `README.md` §1.8 but has no operation in
the approved catalogue. **NOT REGISTERED — awaiting decision.** A module folder
exists or is planned for each; no route may be added to it until the contract is
amended.

| Path (relative to `/api/v1`) | Would belong to | Source | Note |
| --- | --- | --- | --- |
| `GET /trains` | `trains` | `LLD.md` §4 | NOT REGISTERED — awaiting decision |
| `GET /routes` | `routes` | `LLD.md` §7 | NOT REGISTERED — awaiting decision |
| `GET /trains/{id}/coaches` | `coaches` | `LLD.md` §5 | NOT REGISTERED — awaiting decision |
| `GET /coaches/{id}/seats` | `seats` | `LLD.md` §6 | NOT REGISTERED — awaiting decision |
| `GET /trips` | `trips` | `LLD.md` §8 | NOT REGISTERED — awaiting decision. `page-api-map.md` `P-17` depends on it |
| `GET /trips/{id}/availability` | `inventory` | `LLD.md` §10 | NOT REGISTERED — awaiting decision. Overlaps `API-INV-01` |
| `POST /admin/refunds` | `refunds` | `LLD.md` §16 | NOT REGISTERED — awaiting decision. The contract exposes `API-PAY-04` instead |
| `GET /bookings/{id}/refund` | `refunds` | `LLD.md` §16 | NOT REGISTERED — awaiting decision |
| `GET /notifications` | `notifications` | `LLD.md` §17 | NOT REGISTERED — awaiting decision. The contract uses `API-USR-03` |
| `PATCH /notifications/{id}/read` | `notifications` | `LLD.md` §17 | NOT REGISTERED — awaiting decision. The contract uses `API-USR-04` |
| `POST /auth/forgot-password` | `auth` | `README.md` §1.8, `OQ-010` | NOT REGISTERED — deferred |
| `POST /auth/reset-password` | `auth` | `README.md` §1.8, `OQ-010` | NOT REGISTERED — deferred |

12 reserved paths: 10 from the LLD plus 2 deferred auth paths.

---

## 9. File-per-layer convention

```text
apps/api/src/modules/<folder>/<prefix>.<layer>.ts
```

Layers, in the order a request traverses them:

| Layer | File | Responsibility |
| --- | --- | --- |
| `routes` | `<prefix>.routes.ts` | Declares the module router; delegates only; mounts nothing |
| `controller` | `<prefix>.controller.ts` | Parses HTTP, calls validation, calls the service, maps the result |
| `service` | `<prefix>.service.ts` | Business rules, transactions, ownership and permission decisions |
| `repository` | `<prefix>.repository.ts` | Prisma access; reviewed raw SQL where required |
| `validation` | `<prefix>.validation.ts` | Zod schemas; unknown fields rejected (`SEC-005`) |
| `types` | `<prefix>.types.ts` | DTOs and domain types |

Rules:

1. **All 21 folders exist with all six files**: 21 × 6 = 126 placeholder
   files. Every file is a single leading block comment with nothing after it.
2. **Placeholders are comments only.** No executable code, no exports, no route
   registration. A module folder being present does not mean anything is wired.
3. **A repository file may state "no direct table access."** `search`,
   `cancellation`, `analytics`, and `fares` compose other modules' services
   rather than querying tables. Their repository file records that fact instead
   of being deleted, so the layer stays uniform and the reason is discoverable.
4. **`modules/routes/` means railway routes** (tables `routes`, `route_stops`).
   It is not the HTTP router. HTTP router assembly lives in
   `apps/api/src/http/router.ts`.
5. **Mounting is centralised.** No module mounts itself; `http/router.ts` imports
   each module's router and attaches it under `/api/v1`, with each module's
   admin-prefixed router attached under `/api/v1/admin` (§6).
6. **`fares` has a full skeleton and no route content.** The six files exist so
   the calculation boundary is not scattered, but `fare.routes.ts` registers
   nothing because there is no v1 fare endpoint.
7. **`idempotency_keys` is not owned here.** It is an HTTP middleware concern,
   not a module table.

---

## 10. Open items

| # | Item | Blocking | Reference |
| --- | --- | --- | --- |
| 1 | Are the six LLD-only reads in v1? `page-api-map.md` `P-17` already depends on `GET /trips` | This registry and the page map | `CF-05` |
| 2 | Refund paths: LLD `POST /admin/refunds` / `GET /bookings/{id}/refund` versus contract `API-PAY-04` / `API-ADM-09` | `refunds` routing | `CF-01`, `CF-02` |
| 3 | Notification paths: LLD `/notifications` versus contract `/users/me/notifications` | `notifications` routing and page mapping | `CF-03`, `CF-04` |
| 4 | Whether `analytics` may maintain a read model, and whether that model may join modules | `analytics`, `admin` | `CF-11`, §3 |
| 5 | Who owns the audit read: `audit` (append + read) or `admin` (oversight) | `audit`, `admin` | `LLD.md` §18, §19 |
| 6 | Is the webhook exposed unversioned (`/webhooks/payment`) or under `/api/v1`? | `payments`, deployment | §2 |
| 7 | Fare-model ADR missing; `fares` has no approved rule set | `fares`, `bookings`, `trips` | `CF-12`, §3 |
| 8 | Trip-detail ID prefix `CAT` versus `trips` ownership | Naming only; no wire change | `CF-07` |
| 9 | `POST /holds` idempotency: §5 recommends the header, §1.6 omits the operation | `reservations` | §5 note |
| 10 | Does the trip table set include a `trip_seat_inventory`-style snapshot? | Schema and `trips` | `CF-11` |
