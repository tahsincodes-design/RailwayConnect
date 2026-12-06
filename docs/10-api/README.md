# API Architecture and Contracts

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** F — REST API specification
- **Related:** [`openapi.yaml`](openapi.yaml), [`../07-architecture/adr/ADR-0004-rest-api.md`](../07-architecture/adr/ADR-0004-rest-api.md), [`../13-security/README.md`](../13-security/README.md)

> Contract only. No controller, handler, or server code exists. The
> machine-readable specification is [`openapi.yaml`](openapi.yaml). The API is
> still contract-only; a placeholder directory structure is now planned under
> `apps/api/src/modules/` with no executable code.

---

## 1. Conventions

| Rule | Value |
| --- | --- |
| Base path | `/api/v1` |
| Media type | `application/json; charset=utf-8` |
| Field casing | `camelCase` in JSON, `snake_case` in the database |
| Instants | ISO 8601 UTC, e.g. `2026-12-06T18:30:00.000Z` |
| Money | Integer poisha plus `currency: "BDT"` |
| IDs | UUID v4 strings |
| Correlation | Every response carries `X-Request-Id` and the body carries `requestId` on errors |
| Versioning | Breaking change → `/api/v2`; additive change → same version |

### 1.1 Success envelope

Single resource:

```json
{ "data": { "id": "3f1c…" } }
```

Collection:

```json
{ "data": [], "meta": { "nextCursor": null } }
```

### 1.2 Error envelope

```json
{
  "error": {
    "code": "SEAT_UNAVAILABLE",
    "message": "The selected seat is no longer available for this journey segment.",
    "requestId": "req_01H…",
    "details": [{ "field": "seatIds", "issue": "overlap" }]
  }
}
```

`message` is safe to display. `details` never contains secrets, SQL, or stack
traces (`SEC-018`).

### 1.3 Status codes

| Code | Use |
| --- | --- |
| `200` | Successful read or update |
| `201` | Resource created |
| `204` | Success, no body |
| `400` | Schema validation failure |
| `401` | Missing or invalid authentication |
| `403` | Authenticated but not permitted |
| `404` | Not found, or hidden from this caller |
| `409` | Conflict: seat taken, duplicate, invalid state transition, idempotency mismatch |
| `422` | Well-formed but violates a business rule |
| `429` | Rate limit exceeded |
| `500` | Unexpected server error |
| `503` | Dependency unavailable |

### 1.4 Error code catalogue

| Code | Status | Meaning |
| --- | --- | --- |
| `VALIDATION_FAILED` | 400 | Schema rejection |
| `UNAUTHENTICATED` | 401 | No or invalid session |
| `FORBIDDEN` | 403 | Role lacks permission |
| `NOT_FOUND` | 404 | Resource missing or hidden |
| `SEAT_UNAVAILABLE` | 409 | Exclusion constraint rejected the allocation |
| `HOLD_EXPIRED` | 409 | Hold no longer valid |
| `INVALID_STATE` | 409 | Disallowed state transition |
| `IDEMPOTENCY_MISMATCH` | 409 | Same key, different request |
| `DUPLICATE` | 409 | Unique constraint violation |
| `CANCELLATION_WINDOW_CLOSED` | 409 | Too close to departure |
| `PASSENGER_LIMIT_EXCEEDED` | 422 | Over the configured maximum |
| `FARE_MISMATCH` | 422 | Client total differs from server total (ignored, logged) |
| `PAYMENT_AMOUNT_MISMATCH` | 422 | Webhook amount differs |
| `RATE_LIMITED` | 429 | Throttled |
| `DEPENDENCY_UNAVAILABLE` | 503 | Sandbox or database unavailable |

### 1.5 Pagination

- Cursor-based for `bookings`, `audit`, `payments`, `notifications`.
- `?limit=` capped server-side (default 20, max 100).
- `?cursor=` is an opaque base64 value.
- Sort fields are allowlisted; an unknown sort is `400`, never passed to the ORM.

### 1.6 Idempotency

| Endpoint | Header | Scope | Retention |
| --- | --- | --- | --- |
| `POST /bookings` | `Idempotency-Key` required | `booking.create` | 24 h |
| `POST /bookings/:id/payment` | `Idempotency-Key` required | `payment.initiate` | 24 h |
| `POST /webhooks/payment` | provider event id | — | permanent |
| `POST /bookings/:id/cancel` | optional | `booking.cancel` | 24 h |

Same key + same request → original response. Same key + different request →
`409 IDEMPOTENCY_MISMATCH` (`H-5`).

### 1.7 Rate limits

| Group | Limit | Key |
| --- | --- | --- |
| `POST /auth/register` | 5 / hour | IP |
| `POST /auth/login` | 10 / 15 min | IP + email |
| `POST /auth/forgot-password` | 3 / hour | email |
| `GET /search/trips` | 60 / min | IP |
| `POST /holds` | 20 / 10 min | user |
| `POST /bookings` | 10 / 10 min | user |
| `POST /bookings/:id/payment` | 10 / 10 min | user |
| `POST /webhooks/payment` | 300 / min | provider |
| `POST /tickets/verify` | 120 / min | operator |
| Everything else authenticated | 120 / min | user |

Exceeding a limit returns `429` with `Retry-After`. In-process counters are
per-instance at MVP scale; this is documented as a limitation in
[`ADR-0011`](../07-architecture/adr/ADR-0011-redis-criteria.md).

### 1.8 Authentication surface

Better Auth owns the session and credential endpoints. The application exposes a
thin proxy so the browser talks to one origin and cookies behave predictably.

| Endpoint | Owner | Note |
| --- | --- | --- |
| `POST /auth/register` | Application | Creates account + profile atomically; role forced to `PASSENGER` |
| `POST /auth/login` | Better Auth (proxied) | Session cookie issued |
| `POST /auth/logout` | Better Auth (proxied) | Session revoked server-side |
| `GET /auth/session` | Better Auth (proxied) | Returns safe principal only |
| `POST /auth/forgot-password` | Better Auth (proxied) | **Deferred** (`OQ-010`) |
| `POST /auth/reset-password` | Better Auth (proxied) | **Deferred** (`OQ-010`) |

The proxy never returns password hashes, session tokens, or provider secrets.

---

## 2. Endpoint catalogue

Legend: **A** = authentication required, **R** = role restriction.

| ID | Method | Path | Roles | Purpose |
| --- | --- | --- | --- | --- |
| `API-AUTH-01` | POST | `/auth/register` | public | Create a passenger account |
| `API-AUTH-02` | POST | `/auth/login` | public | Authenticate |
| `API-AUTH-03` | POST | `/auth/logout` | A | Revoke session |
| `API-AUTH-04` | GET | `/auth/session` | A | Current principal |
| `API-USR-01` | GET | `/users/me` | A | Own profile |
| `API-USR-02` | PATCH | `/users/me` | A | Update own profile |
| `API-USR-03` | GET | `/users/me/notifications` | A | In-app notifications |
| `API-USR-04` | PATCH | `/users/me/notifications/{id}` | A | Mark read |
| `API-CAT-01` | GET | `/stations` | public | List stations |
| `API-CAT-02` | GET | `/trips/{id}` | public | Trip detail with stops and fares |
| `API-SRC-01` | GET | `/search/trips` | public | Journey search |
| `API-INV-01` | GET | `/trips/{id}/seat-map` | public | Segment seat availability |
| `API-INV-02` | POST | `/holds` | A, PASSENGER | Create a hold |
| `API-INV-03` | GET | `/holds/{id}` | A, owner | Hold status and countdown |
| `API-INV-04` | DELETE | `/holds/{id}` | A, owner | Release a hold |
| `API-BKG-01` | POST | `/bookings` | A, PASSENGER | Create a booking from a hold |
| `API-BKG-02` | GET | `/bookings` | A | Own bookings, paginated |
| `API-BKG-03` | GET | `/bookings/{id}` | A, owner | Booking detail |
| `API-BKG-04` | POST | `/bookings/{id}/cancel` | A, owner | Cancel a booking |
| `API-PAY-01` | POST | `/bookings/{id}/payment` | A, owner | Initiate sandbox payment |
| `API-PAY-02` | GET | `/bookings/{id}/payments` | A, owner | Payment history |
| `API-PAY-03` | POST | `/webhooks/payment` | provider | Signed payment event |
| `API-PAY-04` | POST | `/admin/payments/{id}/refund` | A, ADMIN | Issue a refund |
| `API-TKT-01` | GET | `/bookings/{id}/ticket` | A, owner | Printable ticket |
| `API-TKT-02` | POST | `/tickets/verify` | A, OPERATOR/ADMIN | Verify a token |
| `API-ADM-01` | GET | `/admin/dashboard` | A, OPERATOR/ADMIN | Operational summary |
| `API-ADM-02` | GET | `/admin/users` | A, ADMIN | List users |
| `API-ADM-03` | PATCH | `/admin/users/{id}/role` | A, ADMIN | Change role |
| `API-ADM-04` | PATCH | `/admin/users/{id}/status` | A, ADMIN | Enable or disable |
| `API-ADM-05` | GET | `/admin/audit` | A, ADMIN | Audit log |
| `API-ADM-06` | GET | `/admin/config` | A, ADMIN | Current configuration |
| `API-ADM-07` | PATCH | `/admin/config` | A, ADMIN | Update configuration |
| `API-ADM-08` | GET | `/admin/bookings` | A, OPERATOR/ADMIN | Booking oversight |
| `API-ADM-09` | GET | `/admin/refunds` | A, ADMIN | Refund queue |
| `API-ADM-10` | GET | `/admin/analytics/summary` | A, ADMIN | Aggregate metrics |
| `API-CAT-03` | POST | `/admin/stations` | A, OPERATOR/ADMIN | Create station |
| `API-CAT-04` | PATCH | `/admin/stations/{id}` | A, OPERATOR/ADMIN | Update station |
| `API-CAT-05` | POST | `/admin/trains` | A, OPERATOR/ADMIN | Create train |
| `API-CAT-06` | PATCH | `/admin/trains/{id}` | A, OPERATOR/ADMIN | Update train |
| `API-CAT-07` | POST | `/admin/trains/{id}/coaches` | A, OPERATOR/ADMIN | Add coach |
| `API-CAT-08` | POST | `/admin/coaches/{id}/seats` | A, OPERATOR/ADMIN | Generate seats |
| `API-CAT-09` | POST | `/admin/routes` | A, OPERATOR/ADMIN | Create route |
| `API-CAT-10` | PATCH | `/admin/routes/{id}` | A, OPERATOR/ADMIN | Update or version route |
| `API-SCH-01` | POST | `/admin/trips` | A, OPERATOR/ADMIN | Create a draft trip |
| `API-SCH-02` | POST | `/admin/trips/{id}/publish` | A, OPERATOR/ADMIN | Publish and generate inventory |
| `API-SCH-03` | PATCH | `/admin/trips/{id}/status` | A, OPERATOR/ADMIN | Change trip status |
| `API-SCH-04` | GET | `/admin/trips/{id}/manifest` | A, OPERATOR/ADMIN | Passenger manifest |

**Total: 47 endpoints across 43 paths.**

---

## 3. Detailed contracts — authentication and users

### `API-AUTH-01` — Register

| Field | Value |
| --- | --- |
| Method / path | `POST /auth/register` |
| Roles | Public |
| Headers | `Content-Type: application/json` |
| Body | `{ "name": string, "email": string, "password": string }` |
| Validation | `name` 2–100; `email` RFC 5322, ≤ 254; `password` 12–128; unknown fields rejected |
| Success | `201` `{ "data": { "user": { "id", "name", "email", "role" } } }` + `Set-Cookie` |
| Errors | `400`, `409 DUPLICATE`, `429` |
| Rate limit | 5 / hour / IP |
| Idempotency | Not required; duplicate email is the natural guard |
| Traces | `FR-AUTH-001`, `BR-AUTH-001`, `SEC-005` |

```json
// request
{ "name": "Ayesha Rahman", "email": "ayesha@example.test", "password": "correct-horse-battery" }
// 201
{ "data": { "user": { "id": "9a1e…", "name": "Ayesha Rahman", "email": "ayesha@example.test", "role": "PASSENGER" } } }
```

### `API-AUTH-02` — Login

| Field | Value |
| --- | --- |
| Method / path | `POST /auth/login` |
| Roles | Public |
| Body | `{ "email": string, "password": string }` |
| Validation | Same email and password rules; no enumeration-specific messages |
| Success | `200` `{ "data": { "user": {…} } }` + `Set-Cookie` |
| Errors | `400`, `401 UNAUTHENTICATED`, `429` |
| Rate limit | 10 / 15 min / IP + email |
| Traces | `FR-AUTH-002`, `SEC-010`, `SEC-011` |

### `API-AUTH-03` — Logout

| Field | Value |
| --- | --- |
| Method / path | `POST /auth/logout` |
| Roles | Authenticated |
| Success | `204`, session row deleted |
| Errors | `401` |
| Traces | `SEC-011` |

### `API-AUTH-04` — Session

| Field | Value |
| --- | --- |
| Method / path | `GET /auth/session` |
| Roles | Authenticated |
| Success | `200` `{ "data": { "userId", "email", "name", "role" } }` |
| Errors | `401` |
| Note | Returns no session token and no hash |
| Traces | `SEC-008` |

### `API-USR-01` / `API-USR-02` — Own profile

| Field | Value |
| --- | --- |
| Method / path | `GET` / `PATCH /users/me` |
| Roles | Authenticated |
| Body (PATCH) | `{ "name"?: string, "phone"?: string \| null }` |
| Validation | `name` 2–100; `phone` 7–20, `+ -` and digits; **email and role are not patchable** |
| Success | `200` `{ "data": { "id", "name", "email", "role", "phone", "createdAt" } }` |
| Errors | `400`, `401`, `429` |
| Traces | `FR-USER-001`, `BR-AUTH-002` |

### `API-USR-03` / `API-USR-04` — Notifications

| Field | Value |
| --- | --- |
| Method / path | `GET /users/me/notifications`, `PATCH /users/me/notifications/{id}` |
| Roles | Authenticated, owner |
| Query | `?limit`, `?cursor`, `?unreadOnly=true` |
| Body (PATCH) | `{ "read": true }` |
| Success | `200` collection; `204` on mark-read |
| Errors | `400`, `401`, `404` for a foreign notification |
| Traces | `FR-NOTIFICATION-001` |

---

## 4. Detailed contracts — catalog and search

### `API-CAT-01` — List stations

| Field | Value |
| --- | --- |
| Method / path | `GET /stations` |
| Roles | Public |
| Query | `?q=` (1–60 chars), `?limit` (max 100), `?cursor` |
| Success | `200` `{ "data": [{ "id", "code", "name" }], "meta": { "nextCursor" } }` |
| Errors | `400` |
| Traces | `FR-CATALOG-001` |

### `API-CAT-02` — Trip detail

| Field | Value |
| --- | --- |
| Method / path | `GET /trips/{id}` |
| Roles | Public |
| Path | `id` UUID |
| Success | `200` `{ "data": { "id", "train", "route", "serviceDate", "status", "stops": [...], "fares": [...] } }` |
| Errors | `404` for draft, cancelled, or unknown |
| Traces | `FR-SCHEDULE-002` |

### `API-SRC-01` — Journey search

| Field | Value |
| --- | --- |
| Method / path | `GET /search/trips` |
| Roles | Public |
| Query | `from` (station code), `to`, `date` (ISO date), `class?`, `sort?` (`departure`, `duration`, `fare`), `limit`, `cursor` |
| Validation | `from ≠ to`; date within `[today, today + horizon]`; sort allowlisted |
| Success | `200` `{ "data": [{ "tripId", "departureAt", "arrivalAt", "durationMinutes", "classes": [{ "travelClass", "fareMinor", "available" }] }], "meta": { "nextCursor" } }` |
| Errors | `400` |
| Rate limit | 60 / min / IP |
| Traces | `FR-SEARCH-001`, `BR-SEARCH-001` |

**Example**

```http
GET /api/v1/search/trips?from=DHKA&to=CTG&date=2026-12-20&sort=departure
```

```json
{
  "data": [
    {
      "tripId": "7c2a…",
      "departureAt": "2026-12-20T06:30:00.000Z",
      "arrivalAt": "2026-12-20T12:10:00.000Z",
      "durationMinutes": 340,
      "classes": [{ "travelClass": "SNIGDHA", "fareMinor": 65000, "available": 24 }]
    }
  ],
  "meta": { "nextCursor": null }
}
```

---

## 5. Detailed contracts — inventory

### `API-INV-01` — Seat map

| Field | Value |
| --- | --- |
| Method / path | `GET /trips/{id}/seat-map` |
| Roles | Public |
| Query | `from` (int), `to` (int) — stop sequences |
| Validation | `1 <= from < to <= maxSequence`; trip `PUBLISHED` |
| Success | `200` `{ "data": { "coaches": [{ "code", "travelClass", "seats": [{ "id", "label", "accessible", "status": "FREE" \| "TAKEN" }] }] } }` |
| Errors | `400`, `404` |
| Note | Advisory; the authoritative check is at hold creation |
| Traces | `FR-INVENTORY-004`, `BR-RESERVATION-008` |

### `API-INV-02` — Create hold

| Field | Value |
| --- | --- |
| Method / path | `POST /holds` |
| Roles | Authenticated `PASSENGER` |
| Headers | `Idempotency-Key` (recommended), `Content-Type` |
| Body | `{ "tripId": uuid, "from": int, "to": int, "seatIds": uuid[] }` |
| Validation | 1–`MAX_SEATS_PER_BOOKING` seats; all seats on the trip; `from < to`; no duplicate seats |
| Success | `201` `{ "data": { "id", "tripId", "expiresAt", "seats": [...] } }` |
| Errors | `400`, `401`, `409 SEAT_UNAVAILABLE`, `422 PASSENGER_LIMIT_EXCEEDED`, `429` |
| Rate limit | 20 / 10 min / user |
| Traces | `FR-INVENTORY-005`, `BR-RESERVATION-005`, `AC-INVENTORY-005e` |

```json
// request
{ "tripId": "7c2a…", "from": 2, "to": 5, "seatIds": ["b11…", "b12…"] }
// 201
{ "data": { "id": "h91…", "tripId": "7c2a…", "expiresAt": "2026-12-06T19:10:00.000Z", "seats": ["12A", "12B"] } }
// 409
{ "error": { "code": "SEAT_UNAVAILABLE", "message": "The selected seat is no longer available for this journey segment.", "requestId": "req_01H…" } }
```

### `API-INV-03` / `API-INV-04` — Hold status and release

| Field | Value |
| --- | --- |
| Method / path | `GET /holds/{id}`, `DELETE /holds/{id}` |
| Roles | Authenticated, owner |
| Success | `200` hold with `expiresAt` and `serverNow`; `204` on release |
| Errors | `401`, `404` for a foreign hold, `409` if already converted |
| Note | `serverNow` lets the client compute a countdown without trusting its clock |
| Traces | `FR-INVENTORY-006`, `BR-RESERVATION-007` |

---

## 6. Detailed contracts — bookings

### `API-BKG-01` — Create booking

| Field | Value |
| --- | --- |
| Method / path | `POST /bookings` |
| Roles | Authenticated `PASSENGER` |
| Headers | `Idempotency-Key` **required** |
| Body | `{ "holdId": uuid, "passengers": [{ "fullName", "age", "type" }] }` |
| Validation | Passenger count = seat count; `age` 0–120; `type` in `ADULT \| CHILD`; no unknown fields |
| Success | `201` `{ "data": { "id", "pnr", "status": "PENDING_PAYMENT", "totalMinor", "currency", "expiresAt" } }` |
| Errors | `400`, `401`, `409 HOLD_EXPIRED`, `409 IDEMPOTENCY_MISMATCH`, `422`, `429` |
| Rate limit | 10 / 10 min / user |
| Traces | `FR-BOOKING-001`, `FR-BOOKING-003`, `BR-BOOKING-012` |

### `API-BKG-02` / `API-BKG-03` — Read bookings

| Field | Value |
| --- | --- |
| Method / path | `GET /bookings`, `GET /bookings/{id}` |
| Roles | Authenticated, owner |
| Query | `?status=`, `?limit`, `?cursor` |
| Success | `200` collection with `pnr`, `status`, `trip`, `totalMinor`; `200` single with passengers and seats |
| Errors | `401`, `404` for a foreign booking |
| Note | Ownership filter is applied in the query, not after fetching |
| Traces | `FR-BOOKING-006`, `SEC-007` |

### `API-BKG-04` — Cancel

| Field | Value |
| --- | --- |
| Method / path | `POST /bookings/{id}/cancel` |
| Roles | Authenticated, owner |
| Body | `{ "reason"?: string }` (≤ 200 chars) |
| Success | `200` `{ "data": { "id", "status": "CANCELLED", "refund": { "amountMinor", "tierPercent", "status" } } }` |
| Errors | `401`, `404`, `409 INVALID_STATE`, `409 CANCELLATION_WINDOW_CLOSED` |
| Traces | `FR-CANCEL-001`, `BR-BOOKING-018`, `OQ-004` |

---

## 7. Detailed contracts — payments and tickets

### `API-PAY-01` — Initiate payment

| Field | Value |
| --- | --- |
| Method / path | `POST /bookings/{id}/payment` |
| Roles | Authenticated, owner |
| Headers | `Idempotency-Key` **required** |
| Body | none (amount comes from the server) |
| Success | `201` `{ "data": { "paymentId", "amountMinor", "currency", "checkoutUrl" } }` |
| Errors | `401`, `404`, `409 INVALID_STATE`, `503 DEPENDENCY_UNAVAILABLE` |
| Traces | `FR-PAYMENT-001`, `BR-BOOKING-014` |

### `API-PAY-02` — Payment history

| Field | Value |
| --- | --- |
| Method / path | `GET /bookings/{id}/payments` |
| Roles | Authenticated, owner |
| Success | `200` list of `{ id, amountMinor, currency, status, createdAt }` |
| Errors | `401`, `404` |
| Note | Never returns provider secrets or event payloads |
| Traces | `FR-PAYMENT-005` |

### `API-PAY-03` — Payment webhook

| Field | Value |
| --- | --- |
| Method / path | `POST /webhooks/payment` |
| Roles | Provider (signature-authenticated, no session) |
| Headers | `X-Signature`, `X-Timestamp`, `Content-Type` |
| Body | Provider event envelope (untrusted) |
| Validation | HMAC-SHA256 over canonical payload; timestamp within 5 min; amount, currency, reference match |
| Success | `200` with the recorded outcome |
| Errors | `400`, `401` invalid signature or stale timestamp, `422` mismatch |
| Idempotency | Provider event id, enforced by unique constraint |
| Rate limit | 300 / min / provider |
| Traces | `FR-PAYMENT-002`, `SEC-015`, `BR-PAYMENT-004` |

**Important.** This endpoint is **not** cookie-authenticated and must not be
CSRF-protected; it is authenticated by signature only.

### `API-PAY-04` — Admin refund

| Field | Value |
| --- | --- |
| Method / path | `POST /admin/payments/{id}/refund` |
| Roles | `ADMINISTRATOR` |
| Body | `{ "reason": string, "amountMinor"?: int }` |
| Validation | Captured payment exists; no successful refund; amount ≤ captured |
| Success | `201` `{ "data": { "id", "amountMinor", "status" } }` |
| Errors | `401`, `403`, `404`, `422` |
| Traces | `FR-REFUND-001`, `BR-PAYMENT-009` |

### `API-TKT-01` — Download ticket

| Field | Value |
| --- | --- |
| Method / path | `GET /bookings/{id}/ticket` |
| Roles | Authenticated, owner |
| Success | `200` `text/html` printable ticket, or `application/json` with the ticket DTO when `?format=json` |
| Errors | `401`, `404`, `409` if the booking is not `CONFIRMED` |
| Traces | `FR-TICKET-001`, `OQ-012` |

### `API-TKT-02` — Verify ticket

| Field | Value |
| --- | --- |
| Method / path | `POST /tickets/verify` |
| Roles | `RAILWAY_OPERATOR`, `ADMINISTRATOR` |
| Body | `{ "token": string }` |
| Validation | Token format, signature, key id |
| Success | `200` `{ "data": { "valid": true, "pnr", "passengerName", "seat", "travelDate" } }` |
| Errors | `400` malformed, `401`, `403`, `422` invalid or void |
| Rate limit | 120 / min / operator |
| Traces | `FR-TICKET-003`, `OQ-027` |

---

## 8. Detailed contracts — administration

### `API-ADM-02`…`API-ADM-04` — User administration

| Field | Value |
| --- | --- |
| Methods / paths | `GET /admin/users`, `PATCH /admin/users/{id}/role`, `PATCH /admin/users/{id}/status` |
| Roles | `ADMINISTRATOR` |
| Query | `?role=`, `?status=`, `?q=`, `?limit`, `?cursor` |
| Bodies | `{ "role": "RAILWAY_OPERATOR" }`, `{ "status": "DISABLED", "reason": string }` |
| Validation | Role and status from allowlists; `reason` required for status changes; last-admin guard |
| Success | `200` list; `200` updated user |
| Errors | `400`, `401`, `403`, `404`, `409` last-admin protection |
| Note | Every change writes `audit_logs` in the same transaction |
| Traces | `FR-ADMIN-003`, `BR-AUTH-003`, `SEC-022` |

### `API-ADM-05` — Audit log

| Field | Value |
| --- | --- |
| Method / path | `GET /admin/audit` |
| Roles | `ADMINISTRATOR` |
| Query | `?actorId`, `?action`, `?from`, `?to`, `?limit`, `?cursor` |
| Success | `200` paginated `{ actorId, actorRole, action, targetType, targetId, outcome, occurredAt }` |
| Errors | `400`, `401`, `403` |
| Note | Read-only; there is no write endpoint for audit |
| Traces | `SEC-022` |

### `API-ADM-06` / `API-ADM-07` — Configuration

| Field | Value |
| --- | --- |
| Methods / paths | `GET /admin/config`, `PATCH /admin/config` |
| Roles | `ADMINISTRATOR` |
| Body (PATCH) | `{ "seatHoldMinutes"?: 5–30, "maxSeatsPerBooking"?: 1–10, "refundTiers"?: {...} }` |
| Validation | Bounded integers; tier percentages sum correctly; versioned write |
| Success | `200` current config; `200` new version |
| Errors | `400`, `401`, `403`, `422` |
| Note | Existing holds keep their stored `expires_at` |
| Traces | `BR-BOOKING-020`, `OQ-001`, `OQ-002` |

### `API-CAT-03`…`API-SCH-04` — Catalog and scheduling administration

Shared contract for the 12 catalog and scheduling write endpoints:

| Field | Value |
| --- | --- |
| Roles | `RAILWAY_OPERATOR`, `ADMINISTRATOR` |
| Headers | `Content-Type`, session cookie |
| Bodies | Resource-specific, validated by strict Zod schemas |
| Common errors | `400` validation, `401`, `403`, `404`, `409 DUPLICATE`, `409 INVALID_STATE`, `422` |
| Idempotency | Not required; natural keys (`station code`, `train number`, `train + date`) prevent duplicates |
| Audit | Every write records an audit row |
| Traces | `FR-CATALOG-002`…`FR-SCHEDULE-004` |

Specific validation highlights:

| Endpoint | Key rule |
| --- | --- |
| `API-CAT-09` create route | ≥ 2 stops; unique stations; strictly increasing sequence; monotonic offsets |
| `API-CAT-10` update route | Creates a new version if a published trip references it |
| `API-SCH-01` create trip | Unique `(train, serviceDate)`; date not in the past |
| `API-SCH-02` publish trip | Coaches, seats, fares present; inventory generated atomically |
| `API-SCH-03` change status | Only `DRAFT → PUBLISHED`, `PUBLISHED → CANCELLED` (with approval), `PUBLISHED → DEPARTED`, `DEPARTED → COMPLETED` |
| `API-SCH-04` manifest | Read-only; passenger names and seats only, no contact details |

---

## 9. Cross-cutting requirements

| Requirement | Where enforced |
| --- | --- |
| Authentication | Middleware, every route except public catalog and the webhook |
| Authorization | Per-route role check plus object ownership in the service |
| Validation | Zod at the boundary, unknown fields rejected |
| Rate limiting | Middleware per group |
| Idempotency | `bookings` and `payment` initiation |
| Request id | Middleware; echoed in `X-Request-Id` and error bodies |
| No secret leakage | Central error handler; response serialisers |
| CORS | Explicit allowlist, credentials allowed only for that list |
| CSRF | Strict origin check on cookie-authenticated state changes; webhook exempt and signature-verified |

---

## 10. Open API decisions

| Decision | Blocks | Reference |
| --- | --- | --- |
| Whether Better Auth endpoints are proxied or called directly from the browser | M04 | `OQ-010`, `ADR-0005` |
| Cursor encoding and page size defaults | M08 | `M-11` |
| Exact refund tier schema | M10 | `OQ-005` |
| Whether `GET /trips/{id}` exposes draft trips to operators | M11 | `OQ-016` |
| Ticket format (HTML vs PDF vs JSON) | M10 | `OQ-012` |

---

## 11. Structure documents

- [`endpoint-registry.md`](endpoint-registry.md) — module ownership, route file,
  and mounting for all 47 operations. The registry owns **code location**; this
  document and `openapi.yaml` own the wire contract.
- [`directory-structure.md`](directory-structure.md) — planned repository and
  module layout, naming conventions, layer responsibilities, and the routing and
  request-pipeline diagrams.
