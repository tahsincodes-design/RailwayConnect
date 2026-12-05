# Test Case Catalogue

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** J — Test cases
- **Related:** [`README.md`](README.md), [`rtm.md`](rtm.md), [`../11-algorithms/README.md`](../11-algorithms/README.md)

> **Design only. None of these have been executed.** There is no test runner and
> no database in this repository. Priority: `P1` = release-blocking, `P2` = must
> pass before demo, `P3` = should pass before public announcement.
>
> Level: `U` = unit, `I` = integration (Supertest + real PostgreSQL), `E` = E2E
> (Playwright).

---

## 1. Authentication and session

| ID | Title | Level | Pri | Traces |
| --- | --- | --- | --- | --- |
| `TC-AUTH-001` | Registration creates an account and a `PASSENGER` profile | I | P1 | `FR-AUTH-001`, `BR-AUTH-001` |
| `TC-AUTH-002` | Registration rejects a client-supplied `role` field | I | P1 | `BR-AUTH-001`, `SEC-005`, `T-S-04` |
| `TC-AUTH-003` | Registration with an existing email returns `409` | I | P2 | `FR-AUTH-001` |
| `TC-AUTH-004` | Password shorter than 12 characters is rejected | U | P2 | `OQ-013` |
| `TC-AUTH-005` | Password longer than 128 characters is rejected | U | P3 | `OQ-013` |
| `TC-AUTH-006` | Login issues an `HttpOnly`, `SameSite` session cookie | I | P1 | `FR-AUTH-002`, `SEC-011` |
| `TC-AUTH-007` | Wrong password returns a generic `401` | I | P1 | `SEC-010`, `T-S-01` |
| `TC-AUTH-008` | Unknown email and wrong password are indistinguishable | I | P1 | `T-I-03` |
| `TC-AUTH-009` | Logout deletes the session and the old cookie is rejected | I | P1 | `SEC-011`, `ST-AUTH-05` |
| `TC-AUTH-010` | A disabled user cannot authenticate | I | P1 | `BR-AUTH-003`, `T-E-04` |
| `TC-AUTH-011` | `GET /auth/session` returns no token and no password hash | I | P1 | `SEC-008`, `T-I-05` |
| `TC-AUTH-012` | `PATCH /users/me` cannot change `email` or `role` | I | P1 | `T-E-03`, `BR-AUTH-002` |
| `TC-AUTH-013` | Profile update validates `name` and `phone` bounds | U | P3 | `SEC-005` |

---

## 2. Authorization and ownership

| ID | Title | Level | Pri | Traces |
| --- | --- | --- | --- | --- |
| `TC-AUTHZ-001` | Every non-public route returns `401` without a session | I | P1 | `BR-AUTH-004`, `ST-AUTHZ-01` |
| `TC-AUTHZ-002` | A passenger is denied every operator route with `403` | I | P1 | `T-E-01` |
| `TC-AUTHZ-003` | An operator is denied every administrator route with `403` | I | P1 | `T-E-02` |
| `TC-AUTHZ-004` | An operator cannot read the audit log | I | P1 | `T-I-08` |
| `TC-AUTHZ-005` | Reading another passenger's booking returns `404` | I | P1 | `BR-AUTH-005`, `T-I-01` |
| `TC-AUTHZ-006` | Cancelling another passenger's booking returns `404` | I | P1 | `BR-AUTH-005` |
| `TC-AUTHZ-007` | Downloading another passenger's ticket returns `404` | I | P1 | `BR-TICKET-004`, `T-I-02` |
| `TC-AUTHZ-008` | Reading another passenger's hold returns `404` | I | P1 | `BR-AUTH-005` |
| `TC-AUTHZ-009` | A role change takes effect on the next request | I | P1 | `BR-AUTH-006`, `T-E-04` |
| `TC-AUTHZ-010` | The last administrator cannot be demoted | I | P1 | `BR-AUTH-003`, `T-E-05` |
| `TC-AUTHZ-011` | The last administrator cannot be disabled | I | P1 | `BR-AUTH-003` |
| `TC-AUTHZ-012` | A user cannot change their own role | I | P1 | `T-E-03` |
| `TC-AUTHZ-013` | Marking another user's notification read returns `404` | I | P2 | `BR-AUTH-005` |
| `TC-AUTHZ-014` | An administrator can read any booking through the admin route only | I | P2 | `SEC-007` |
| `TC-AUTHZ-015` | Deny-by-default: a new route with no explicit policy is denied | U | P2 | `BR-AUTH-004` |

---

## 3. Catalog

| ID | Title | Level | Pri | Traces |
| --- | --- | --- | --- | --- |
| `TC-CATALOG-001` | Station code pattern is enforced (`^[A-Z0-9]{2,8}$`) | U | P2 | `BR-CATALOG-001` |
| `TC-CATALOG-002` | Duplicate station code returns `409` | I | P2 | `BR-CATALOG-001` |
| `TC-CATALOG-003` | A station referenced by a route cannot be hard-deleted | I | P2 | `BR-CATALOG-005` |
| `TC-CATALOG-004` | Duplicate train number returns `409` | I | P2 | `BR-CATALOG-002` |
| `TC-CATALOG-005` | Coach capacity must equal the generated seat count at publication | I | P2 | `FR-CATALOG-004` |
| `TC-CATALOG-006` | Seat labels are unique within a coach | I | P2 | `BR-CATALOG-004` |
| `TC-CATALOG-007` | A route with fewer than two stops is rejected | U | P2 | `BR-CATALOG-003` |
| `TC-CATALOG-008` | A route visiting the same station twice is rejected | U | P2 | `BR-CATALOG-003` |
| `TC-CATALOG-009` | Non-monotonic arrival/departure offsets are rejected | U | P2 | `BR-SCHEDULE-002` |
| `TC-CATALOG-010` | Editing a referenced route creates a new version | I | P1 | `T-T-04`, `BR-CATALOG-006` |
| `TC-CATALOG-011` | Fare rules are versioned and the change is audited | I | P2 | `BR-CATALOG-006` |
| `TC-CATALOG-012` | A zero or negative rate is rejected | U | P2 | `BR-DATA-002` |

---

## 4. Scheduling

| ID | Title | Level | Pri | Traces |
| --- | --- | --- | --- | --- |
| `TC-SCHEDULE-001` | Creating a trip produces a `DRAFT` with stops and fares | I | P1 | `FR-SCHEDULE-001` |
| `TC-SCHEDULE-002` | A duplicate `(train, serviceDate)` returns `409` | I | P2 | `BR-SCHEDULE-003` |
| `TC-SCHEDULE-003` | Publication generates inventory atomically | I | P1 | `FR-SCHEDULE-001`, `BR-SCHEDULE-004` |
| `TC-SCHEDULE-004` | A failed publication leaves the trip in `DRAFT` | I | P1 | `BR-RESERVATION-005` |
| `TC-SCHEDULE-005` | A cancelled trip disappears from search | I | P1 | `BR-SCHEDULE-005` |
| `TC-SCHEDULE-006` | Editing the route after publication does not change trip stops | I | P1 | `BR-SCHEDULE-004` |
| `TC-SCHEDULE-007` | Forbidden status transitions are rejected with `409` | I | P1 | `BR-BOOKING-003` |
| `TC-SCHEDULE-008` | An overnight journey stores the correct UTC instants | U | P2 | `BR-SCHEDULE-001`, `BR-SCHEDULE-002` |
| `TC-SCHEDULE-009` | The manifest exposes names and seats but no contact details | I | P2 | `T-I-06` |
| `TC-SCHEDULE-010` | A service date in the past cannot be scheduled | I | P3 | `FR-SCHEDULE-001` |

---

## 5. Search

| ID | Title | Level | Pri | Traces |
| --- | --- | --- | --- | --- |
| `TC-SEARCH-001` | Searching with the same origin and destination returns `400` | U | P2 | `BR-RESERVATION-002` |
| `TC-SEARCH-002` | A date outside the booking horizon returns `400` | U | P2 | `BR-SCHEDULE-008` |
| `TC-SEARCH-003` | A reversed station pair returns an empty list | I | P2 | `FR-SEARCH-001` |
| `TC-SEARCH-004` | Fare in the response is computed server-side | I | P1 | `BR-PAYMENT-002`, `T-T-01` |
| `TC-SEARCH-005` | An unknown `sort` value returns `400` and never reaches the ORM | I | P1 | `T-T-05`, `ST-INP-05` |
| `TC-SEARCH-006` | `limit` above the cap is clamped or rejected | I | P3 | `SEC-005` |
| `TC-SEARCH-007` | A trip departing inside the sales cutoff is excluded | I | P1 | `BR-BOOKING-010` |
| `TC-SEARCH-008` | An empty result is `200` with an empty array, not `404` | I | P2 | `FR-SEARCH-001` |
| `TC-SEARCH-009` | Availability count in search matches the seat map | I | P2 | `BR-RESERVATION-012` |

---

## 6. Inventory and holds

| ID | Title | Level | Pri | Traces |
| --- | --- | --- | --- | --- |
| `TC-INV-001` | `btree_gist` is installed in the test database | I | P1 | `ST-INV-02` |
| `TC-INV-002` | The exclusion constraint `seat_allocations_no_overlap` exists | I | P1 | `BR-RESERVATION-004`, `ST-INV-01` |
| `TC-INV-003` | Two concurrent overlapping holds: exactly one succeeds | I | P1 | `BR-RESERVATION-006`, `T-B-01` |
| `TC-INV-004` | Adjacent segments on the same seat both succeed | I | P1 | `BR-RESERVATION-011`, `T-B-08` |
| `TC-INV-005` | A multi-seat hold with one conflict persists nothing | I | P1 | `BR-RESERVATION-005`, `ST-INV-07` |
| `TC-INV-006` | An expired hold is released inside the hold transaction | I | P1 | `BR-RESERVATION-008` |
| `TC-INV-007` | Seats released by expiry are immediately reusable | I | P1 | `ST-INV-06` |
| `TC-INV-008` | The sweeper releases expired holds in batches | I | P2 | `FR-INVENTORY-004` |
| `TC-INV-009` | The client cannot extend `expiresAt` | I | P1 | `T-B-09`, `ST-INV-09` |
| `TC-INV-010` | A seat belonging to another trip is rejected | I | P1 | `T-T-03` |
| `TC-INV-011` | Duplicate seat ids in one request are rejected | U | P2 | `SEC-005` |
| `TC-INV-012` | Exceeding the seat limit returns `422` | I | P2 | `BR-RESERVATION-009` |
| `TC-INV-013` | A second active hold for the same user and trip is rejected | I | P2 | `ST-ABU-04` |
| `TC-INV-014` | A forced deadlock returns `409`, never `500` | I | P2 | `ST-INV-08` |
| `TC-INV-015` | The seat map never shows a seat as free when the constraint would reject it | I | P1 | `BR-RESERVATION-012` |
| `TC-INV-016` | Overlap predicate boundary matrix | U | P1 | `BR-RESERVATION-003` |
| `TC-INV-017` | A hold exactly at `expires_at` is treated as expired | U | P1 | `BR-RESERVATION-007` |
| `TC-INV-018` | Sweeper and booking running together process each row once | I | P2 | `ST-INV-05` |
| `TC-INV-019` | A `RELEASED` allocation is excluded from the constraint predicate | I | P1 | `BR-RESERVATION-004` |
| `TC-INV-020` | A hold for a reversed segment is rejected | I | P2 | `T-B-07` |

**`TC-INV-016` boundary matrix**

| Existing | Requested | Expected |
| --- | --- | --- |
| `[1,4)` | `[1,4)` | overlap |
| `[1,4)` | `[2,5)` | overlap |
| `[1,4)` | `[4,6)` | no overlap |
| `[1,4)` | `[0,1)` | no overlap |
| `[1,4)` | `[2,3)` | overlap (contained) |
| `[2,3)` | `[1,4)` | overlap (contains) |
| `[1,2)` | `[2,3)` | no overlap |

---

## 7. Booking

| ID | Title | Level | Pri | Traces |
| --- | --- | --- | --- | --- |
| `TC-BOOK-001` | A valid hold converts into a `PENDING_PAYMENT` booking | I | P1 | `FR-BOOKING-001` |
| `TC-BOOK-002` | Passenger count must equal seat count | I | P1 | `FR-BOOKING-002` |
| `TC-BOOK-003` | PNR matches the Crockford Base32 pattern and length | U | P1 | `BR-BOOKING-002` |
| `TC-BOOK-004` | A forced PNR collision retries and still produces one booking | I | P1 | `BR-BOOKING-002`, `H-3` |
| `TC-BOOK-005` | Replaying the same idempotency key returns the same booking | I | P1 | `BR-BOOKING-008`, `H-5` |
| `TC-BOOK-006` | Same key with a different body returns `409 IDEMPOTENCY_MISMATCH` | I | P1 | `H-5` |
| `TC-BOOK-007` | Converting the same hold twice returns `409` | I | P1 | `T-B-05` |
| `TC-BOOK-008` | Converting an expired hold returns `409 HOLD_EXPIRED` | I | P1 | `BR-RESERVATION-008` |
| `TC-BOOK-009` | `totalMinor` equals the sum of seat fares | I | P1 | `BR-BOOKING-005` |
| `TC-BOOK-010` | A booking is never hard-deleted after cancellation | I | P1 | `BR-BOOKING-007` |
| `TC-BOOK-011` | Passenger payload rejects national ID, passport, and card fields | I | P1 | `BR-BOOKING-009`, `SEC-020` |
| `TC-BOOK-012` | Cancelling inside the window produces a refund record | I | P2 | `FR-BOOKING-005` |
| `TC-BOOK-013` | Cancelling outside the window returns `409` | I | P2 | `BR-BOOKING-010` |
| `TC-BOOK-014` | The fare snapshot is unchanged after a fare rule edit | I | P1 | `BR-BOOKING-005` |

---

## 8. Payment

| ID | Title | Level | Pri | Traces |
| --- | --- | --- | --- | --- |
| `TC-PAY-001` | Initiation computes the amount from the booking snapshot | I | P1 | `BR-PAYMENT-002` |
| `TC-PAY-002` | A client-supplied `amountMinor` is ignored or rejected | I | P1 | `BR-PAYMENT-002`, `ST-PAY-09` |
| `TC-PAY-003` | A webhook without a signature is rejected with `401` | I | P1 | `SEC-015`, `ST-PAY-01` |
| `TC-PAY-004` | A webhook with a wrong signature is rejected | I | P1 | `ST-PAY-02` |
| `TC-PAY-005` | A webhook with a stale timestamp is rejected | I | P1 | `ST-PAY-03` |
| `TC-PAY-006` | An amount mismatch is rejected with `422` | I | P1 | `BR-PAYMENT-004`, `ST-PAY-04` |
| `TC-PAY-007` | A currency mismatch is rejected | I | P1 | `ST-PAY-05` |
| `TC-PAY-008` | An unknown payment reference is rejected and logged | I | P1 | `ST-PAY-06` |
| `TC-PAY-009` | A duplicate event returns the recorded outcome | I | P1 | `BR-PAYMENT-006`, `ST-PAY-07` |
| `TC-PAY-010` | Concurrent duplicate events have exactly one effect | I | P1 | `BR-PAYMENT-005`, `ST-PAY-08` |
| `TC-PAY-011` | A success event confirms the booking and issues one ticket | I | P1 | `BR-PAYMENT-003` |
| `TC-PAY-012` | A success after hold expiry sets `PAYMENT_REVIEW`, not `CONFIRMED` | I | P1 | `BR-PAYMENT-007`, `T-B-03` |
| `TC-PAY-013` | A failure event marks the payment `FAILED` and leaves the booking pending | I | P2 | `FR-PAYMENT-002` |
| `TC-PAY-014` | A second succeeded payment for one booking is impossible | I | P1 | `T-B-02` |
| `TC-PAY-015` | A refund cannot exceed the captured amount | I | P1 | `BR-PAYMENT-008`, `T-B-06` |
| `TC-PAY-016` | A duplicate refund is prevented by the partial unique index | I | P1 | `T-B-04` |
| `TC-PAY-017` | A frontend success redirect alone does not confirm a booking | I | P1 | `BR-PAYMENT-003` |
| `TC-PAY-018` | Webhook payloads are never written to logs | I | P2 | `SEC-019`, `T-I-05` |
| `TC-PAY-019` | `payment_events` rows cannot be updated or deleted | I | P2 | `BR-PAYMENT-010` |
| `TC-PAY-020` | Rounding: the confirmed total equals the sum of per-seat fares | U | P2 | `M-4` |

**`TC-PAY-010` detail**

1. Seed a `PENDING_PAYMENT` booking with a matching `payments` row.
2. Open two connections.
3. Send the same signed event to both, concurrently.
4. Expect one response with `duplicate: false`, one with `duplicate: true`.
5. Expect exactly one `payment_events` row, one `SUCCEEDED` payment, one
   `CONFIRMED` booking, one ticket.
6. Repeat 10 times; the assertion is on counts, never on which request wins.

---

## 9. Tickets

| ID | Title | Level | Pri | Traces |
| --- | --- | --- | --- | --- |
| `TC-TICKET-001` | Exactly one ticket exists per confirmed booking | I | P1 | `BR-TICKET-001` |
| `TC-TICKET-002` | Downloading a ticket for a non-confirmed booking returns `409` | I | P2 | `FR-TICKET-002` |
| `TC-TICKET-003` | A tampered token fails verification | I | P1 | `BR-TICKET-002`, `T-S-05` |
| `TC-TICKET-004` | An unknown key id is rejected | I | P2 | `OQ-027` |
| `TC-TICKET-005` | Verification on the wrong service date is rejected | I | P2 | `BR-TICKET-005` |
| `TC-TICKET-006` | A cancelled booking invalidates its ticket without rewriting rows | I | P1 | `BR-TICKET-003` |
| `TC-TICKET-007` | Cancellation marks the ticket `VOID` | I | P2 | `BR-TICKET-003` |
| `TC-TICKET-008` | Only an operator or administrator may verify a token | I | P1 | `BR-TICKET-004` |
| `TC-TICKET-009` | A token alone grants no access to ticket data | I | P1 | `OQ-027` |
| `TC-TICKET-010` | The token contains no passenger name or contact data | U | P2 | `BR-TICKET-002` |

---

## 10. Dashboards and notifications

| ID | Title | Level | Pri | Traces |
| --- | --- | --- | --- | --- |
| `TC-DASH-001` | The passenger dashboard lists only the caller's bookings | I | P1 | `FR-DASH-001` |
| `TC-DASH-002` | The operator dashboard exposes no passenger-level data | I | P1 | `T-I-06` |
| `TC-DASH-003` | Admin analytics return aggregates only | I | P2 | `FR-DASH-003` |
| `TC-DASH-004` | `unreadOnly=true` filters correctly | I | P3 | `FR-DASH-001` |
| `TC-DASH-005` | Empty collections render an empty state, not an error | E | P2 | `FR-DASH-001` |
| `TC-DASH-006` | Cursor pagination is stable across inserts | I | P2 | `M-11` |

---

## 11. Administration

| ID | Title | Level | Pri | Traces |
| --- | --- | --- | --- | --- |
| `TC-ADMIN-001` | A role change writes an audit row in the same transaction | I | P1 | `BR-AUTH-006`, `T-R-01` |
| `TC-ADMIN-002` | A status change requires a reason | I | P2 | `SEC-022` |
| `TC-ADMIN-003` | A configuration change increments the version | I | P2 | `BR-CATALOG-006` |
| `TC-ADMIN-004` | Configuration bounds are enforced | U | P2 | `BR-BOOKING-020` |
| `TC-ADMIN-005` | Existing holds keep their expiry after a config change | I | P2 | `BR-RESERVATION-007` |
| `TC-ADMIN-006` | Audit rows cannot be updated or deleted | I | P1 | `BR-DATA-005`, `ST-LOG-07` |
| `TC-ADMIN-007` | Audit filters by actor, action, and date range | I | P3 | `FR-ADMIN-001` |
| `TC-ADMIN-008` | Cancelling a trip starts refunds for affected bookings | I | P1 | `BR-SCHEDULE-006`, `T-B-11` |

---

## 12. Cross-cutting security

| ID | Title | Level | Pri | Traces |
| --- | --- | --- | --- | --- |
| `TC-SEC-001` | Unknown fields are rejected on every write endpoint | I | P1 | `SEC-005`, `ST-INP-01` |
| `TC-SEC-002` | An oversized body returns `413` | I | P2 | `ST-INP-02` |
| `TC-SEC-003` | A non-UUID path parameter returns `400` | I | P1 | `ST-INP-04` |
| `TC-SEC-004` | An unlisted CORS origin is rejected | I | P1 | `SEC-009`, `ST-SES-01` |
| `TC-SEC-005` | A forged `Origin` blocks a cookie-authenticated write | I | P1 | `SEC-012`, `ST-SES-03` |
| `TC-SEC-006` | Security headers are present on every response | I | P2 | `SEC-017` |
| `TC-SEC-007` | A forced `500` leaks no stack trace or SQL | I | P1 | `SEC-018`, `T-I-04` |
| `TC-SEC-008` | Logs redact `Authorization`, `Cookie`, password, and token | I | P1 | `SEC-019`, `ST-LOG-01` |
| `TC-SEC-009` | No secret appears in the client bundle | I | P1 | `T-I-07`, `ST-LOG-08` |
| `TC-SEC-010` | Rate limits return `429` with `Retry-After` | I | P2 | `SEC-010`, `ST-ABU-07` |
| `TC-SEC-011` | An external `returnUrl` is not followed | I | P1 | `SEC-023`, `ST-SES-07` |
| `TC-SEC-012` | An XSS payload in a name renders as text | E | P1 | `ST-INP-09` |
| `TC-SEC-013` | SQL metacharacters in a search field are inert | I | P2 | `ST-INP-08` |
| `TC-SEC-014` | The webhook route is exempt from CSRF but not from signature checks | I | P1 | `SEC-015` |

---

## 13. Accessibility and interface

| ID | Title | Level | Pri | Traces |
| --- | --- | --- | --- | --- |
| `TC-UI-001` | The whole booking flow is completable by keyboard | E | P1 | `NFR-ACCESSIBILITY-001` |
| `TC-UI-002` | The seat map has an equivalent table view | E | P1 | `NFR-ACCESSIBILITY-002` |
| `TC-UI-003` | Text and UI contrast meets WCAG AA | E | P2 | `NFR-ACCESSIBILITY-003` |
| `TC-UI-004` | Focus is always visible | E | P2 | `NFR-ACCESSIBILITY-004` |
| `TC-UI-005` | Form errors are announced and linked to fields | E | P1 | `NFR-ACCESSIBILITY-005` |
| `TC-UI-006` | `prefers-reduced-motion` removes non-essential motion | E | P3 | `NFR-ACCESSIBILITY-006` |
| `TC-UI-007` | The hold countdown is announced without per-second noise | E | P2 | `NFR-USABILITY-002` |
| `TC-UI-008` | The simulation disclaimer appears on every public page | E | P1 | `NFR-LEGAL-001` |
| `TC-UI-009` | The seat map is usable at 200 % zoom | E | P2 | `NFR-ACCESSIBILITY-003` |
| `TC-UI-010` | A `409 SEAT_UNAVAILABLE` highlights the taken seats and offers reselect | E | P1 | `FR-INVENTORY-003` |

---

## 14. Operations and data integrity

| ID | Title | Level | Pri | Traces |
| --- | --- | --- | --- | --- |
| `TC-OPS-001` | All migrations apply cleanly to an empty database | I | P1 | `NFR-MAINTAINABILITY-002` |
| `TC-OPS-002` | The seed script is idempotent | I | P1 | `BR-DATA-003` |
| `TC-OPS-003` | Instants are stored in UTC and rendered in `Asia/Dhaka` | U | P1 | `BR-DATA-001` |
| `TC-OPS-004` | No monetary column is a floating-point type | I | P1 | `BR-DATA-002` |
| `TC-OPS-005` | A foreign key blocks deleting a referenced booking | I | P2 | `BR-BOOKING-007` |
| `TC-OPS-006` | The health endpoint reports database reachability | I | P2 | `NFR-OBSERVABILITY-001` |
| `TC-OPS-007` | Money arithmetic never produces a fractional poisha | U | P1 | `BR-DATA-002` |

---

## 15. End-to-end journeys

| ID | Title | Level | Pri | Traces |
| --- | --- | --- | --- | --- |
| `TC-E2E-001` | Search → hold → book → pay → confirmation → ticket | E | P1 | `UC-001`…`UC-005` |
| `TC-E2E-002` | Registration → search → booking → ticket download | E | P1 | `FR-AUTH-001`, `FR-TICKET-002` |
| `TC-E2E-003` | Hold expires while the passenger is on the details page | E | P1 | `BR-RESERVATION-008` |
| `TC-E2E-004` | Cancellation shows the refund tier and updates the booking | E | P2 | `FR-BOOKING-005` |
| `TC-E2E-005` | Operator publishes a trip and it becomes searchable | E | P1 | `FR-SCHEDULE-001` |
| `TC-E2E-006` | Administrator changes a role and the audit log shows it | E | P2 | `BR-AUTH-006` |
| `TC-E2E-007` | Operator verifies a valid and an invalid ticket | E | P2 | `FR-TICKET-003` |
| `TC-E2E-008` | A passenger cannot reach an admin page by URL | E | P1 | `BR-AUTH-004` |
| `TC-E2E-009` | Seat taken between map load and hold shows a recoverable error | E | P1 | `T-B-01` |
| `TC-E2E-010` | Payment failure lets the passenger retry before expiry | E | P2 | `FR-PAYMENT-001` |

---

## 16. Counts

| Area | Cases |
| --- | --- |
| Authentication | 13 |
| Authorization and ownership | 15 |
| Catalog | 12 |
| Scheduling | 10 |
| Search | 9 |
| Inventory and holds | 20 |
| Booking | 14 |
| Payment | 20 |
| Tickets | 10 |
| Dashboards | 6 |
| Administration | 8 |
| Security | 14 |
| Accessibility | 10 |
| Operations | 7 |
| End-to-end | 10 |
| **Total** | **178** |

**Level split** (counted from the tables above): 21 unit, 135 integration,
22 end-to-end. The integration-heavy split is intentional — overlap, idempotency,
and expiry are only real against PostgreSQL.
