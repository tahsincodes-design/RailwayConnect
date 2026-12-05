# Page-to-API Mapping

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** H — Frontend/backend contract map
- **Related:** [`README.md`](README.md), [`wireframes.md`](wireframes.md), [`../10-api/README.md`](../10-api/README.md)

> Which API calls each page depends on, when they fire, and what happens when they
> fail. Server Components fetch on the server; client mutations use TanStack Query.
> No page reads the database directly.

---

## 1. Public pages

| Page | Call | Trigger | On error |
| --- | --- | --- | --- |
| `P-01` Home | `GET /stations` | Server render | Inline banner; the search form still renders with a text input fallback |
| `P-01` Home | `GET /search/trips` (preview) | Server render, optional | Omit the section |
| `P-02` Search results | `GET /search/trips` | Server render on query change | `400` → inline field errors; `429` → retry notice |
| `P-03` Trip detail | `GET /trips/{id}` | Server render | `404` → not-found page |
| `P-03` Trip detail | `GET /trips/{id}/seat-map` | On class selection | Inline "availability unavailable" |
| `P-04` Login | `POST /auth/login` | Submit | `401` generic alert; `429` retry time |
| `P-05` Register | `POST /auth/register` | Submit | `409` generic; `400` field errors |
| `P-06` Forgot password | `POST /auth/forgot-password` | Submit | **Deferred**; the route exists but is disabled |

---

## 2. Passenger booking flow

| Page | Call | Trigger | On error |
| --- | --- | --- | --- |
| `P-06` Seat selection | `GET /trips/{id}/seat-map` | Mount and on segment change | Banner with retry |
| `P-06` Seat selection | `POST /holds` | "Continue" | `409 SEAT_UNAVAILABLE` → highlight taken seats; `422` → limit message |
| `P-07` Passenger details | `GET /holds/{id}` | Mount | `404`/`409` → "hold expired, start again" |
| `P-08` Summary | `GET /holds/{id}` | Mount | Same as above |
| `P-08` Summary | `POST /bookings` | "Create booking" | `409 HOLD_EXPIRED` → modal; `422` → count mismatch |
| `P-09` Payment | `POST /bookings/{id}/payment` | "Pay" | `503` → retry; `409` → state message |
| `P-10` Confirmation | `GET /bookings/{id}` | Mount, then poll while `PENDING_PAYMENT` | Poll backs off; never shows a false success |
| `P-11` Ticket | `GET /bookings/{id}/ticket` | Mount or "View ticket" | `409` → "not confirmed"; `404` → not found |

**Booking-flow invariants visible to the UI**

- The hold countdown uses `serverNow` and `expiresAt` from the API, never the
  browser clock.
- The UI never computes a fare or a total; it renders `totalMinor`.
- The UI never decides whether a seat is free; it renders the server's answer and
  handles `409` gracefully.

---

## 3. Passenger account pages

| Page | Call | Trigger | On error |
| --- | --- | --- | --- |
| `P-12` Dashboard | `GET /bookings?status=` | Server render | Empty state on error, with retry |
| `P-12` Dashboard | `GET /users/me/notifications?unreadOnly=true` | Server render | Omit the panel |
| `P-13` Booking history | `GET /bookings` | Filter or cursor change | Retry banner |
| `P-14` Booking detail | `GET /bookings/{id}` | Server render | `404` → not found |
| `P-14` Booking detail | `POST /bookings/{id}/cancel` | Dialog confirm | `409` → reason shown; refund summary on success |
| `P-15` Profile | `GET /users/me` | Server render | Retry |
| `P-15` Profile | `PATCH /users/me` | Save | `400` field errors; success toast |

---

## 4. Operator pages

| Page | Call | Trigger | On error |
| --- | --- | --- | --- |
| `P-16` Operator dashboard | `GET /admin/dashboard` | Server render | Retry |
| `P-17` Trains | `GET /trips` | Server render | Retry |
| `P-17` Trains | `POST /admin/trains`, `PATCH /admin/trains/{id}` | Save | `409` duplicate; inline field errors |
| `P-17` Trains | `POST /admin/trains/{id}/coaches` | Add coach | `409` duplicate code |
| `P-17` Trains | `POST /admin/coaches/{id}/seats` | Generate | `409` label conflict |
| `P-18` Stations | `GET /stations` | Server render | Retry |
| `P-18` Stations | `POST/PATCH /admin/stations` | Save | `409` duplicate code |
| `P-19` Routes | `POST/PATCH /admin/routes` | Save | `422` structural rule; shows the exact stop |
| `P-20` Trips | `POST /admin/trips` | Save draft | `409` duplicate train+date |
| `P-20` Trips | `POST /admin/trips/{id}/publish` | Publish | `422` incomplete config; `409` invalid state |
| `P-20` Trips | `GET /admin/trips/{id}/manifest` | Open manifest | `404` |
| `P-20` Trips | `PATCH /admin/trips/{id}/status` | Cancel or advance | `409`; cancel requires double confirmation |
| Verify | `POST /tickets/verify` | Scan or submit token | `422` with a reason code; no PII in the error |

---

## 5. Administrator pages

| Page | Call | Trigger | On error |
| --- | --- | --- | --- |
| `P-21` Admin dashboard | `GET /admin/dashboard` | Server render | Retry |
| `P-21` Admin dashboard | `GET /admin/analytics/summary` | Server render | Omit chart |
| `P-22` Users | `GET /admin/users` | Filter change | Retry |
| `P-22` Users | `PATCH /admin/users/{id}/role` | Apply | `409` last-admin guard |
| `P-22` Users | `PATCH /admin/users/{id}/status` | Apply | `409`; reason required |
| `P-23` Payments | `GET /admin/refunds` | Filter change | Retry |
| `P-23` Payments | `POST /admin/payments/{id}/refund` | Confirm | `422` duplicate or exceeds captured |
| Audit | `GET /admin/audit` | Filter change | Retry |
| Config | `GET/PATCH /admin/config` | Load or save | `422` out of bounds |

---

## 6. Shared client behaviour

| Concern | Rule |
| --- | --- |
| Auth state | TanStack Query caches `GET /auth/session`; `401` clears it and redirects |
| Request id | Every response's `X-Request-Id` is logged client-side for support |
| Retries | Read requests retry twice on network error; mutations never auto-retry unless idempotent |
| Optimistic updates | Only for notification read state; never for seats, payments, or bookings |
| Cache invalidation | After a hold, booking, payment, or cancellation, invalidate the affected queries |
| Error boundary | Route-level `error.tsx` plus a global boundary |
| Loading | `loading.tsx` per route segment |
| No secrets | No token, key, or database URL ever reaches the client bundle |

---

## 7. Endpoint usage summary

| Group | Endpoints used by pages | Endpoints not used by any page |
| --- | --- | --- |
| Auth | 4 | — |
| Users | 4 | — |
| Catalog | 3 | — |
| Search | 1 | — |
| Inventory | 4 | — |
| Bookings | 4 | — |
| Payments | 3 | `POST /webhooks/payment` (provider only) |
| Tickets | 2 | — |
| Admin | 15 | — |

`POST /webhooks/payment` is intentionally unreachable from the UI. If any page
ever calls it, that is a defect.
