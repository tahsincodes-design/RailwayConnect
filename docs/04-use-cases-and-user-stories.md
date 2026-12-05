# RailConnect Use Cases and User Stories

- **Status:** Approved baseline; pending decisions are marked `OQ-###`
- **Last updated:** 2026-12-06
- **Owner:** Project owner
- **Related:** [`02-software-requirements-specification.md`](02-software-requirements-specification.md), [`03-user-roles-and-permissions.md`](03-user-roles-and-permissions.md)

> All flows describe a simulated railway booking system. No real ticket, payment,
> or passenger data is involved.

---

## 1. Actors

| Actor | Description |
| --- | --- |
| Public visitor | Unauthenticated user browsing public information |
| Passenger | Registered customer managing their own bookings |
| Railway Operator | Operational staff managing catalog, trips, inventory, and verification |
| Administrator | Platform administrator managing users, roles, policies, audit, and payment exceptions |
| System | Internal expiry, PNR, ticket, payment, and reconciliation processes |
| Sandbox payment component | Simulated payment service producing signed events |

---

## 2. Use Case Catalogue

| ID | Use case | Primary actor | Related requirements |
| --- | --- | --- | --- |
| `UC-001` | Search journey | Public visitor | `FR-SEARCH-001`–`FR-SEARCH-003` |
| `UC-002` | Hold seats | Passenger | `FR-INVENTORY-001`–`FR-INVENTORY-005` |
| `UC-003` | Create booking and pay | Passenger | `FR-BOOKING-001`–`FR-BOOKING-003`, `FR-PAYMENT-001`–`FR-PAYMENT-003` |
| `UC-004` | View and download ticket | Passenger | `FR-BOOKING-004`, `FR-TICKET-001`, `FR-TICKET-002`, `FR-DASH-001` |
| `UC-005` | Cancel booking and refund | Passenger | `FR-BOOKING-005`, `FR-PAYMENT-005` |
| `UC-006` | Verify ticket | Railway Operator | `FR-TICKET-003` |
| `UC-007` | Manage catalog | Railway Operator | `FR-CATALOG-001`–`FR-CATALOG-005` |
| `UC-008` | Schedule, publish, or cancel trip | Railway Operator | `FR-SCHEDULE-001`–`FR-SCHEDULE-003` |
| `UC-009` | View operator manifest and dashboard | Railway Operator | `FR-DASH-002` |
| `UC-010` | Manage users and roles | Administrator | `FR-AUTH-004` |
| `UC-011` | Review audit and payment reconciliation | Administrator | `FR-ADMIN-001`, `FR-PAYMENT-004`, `FR-PAYMENT-005`, `FR-DASH-003` |
| `UC-012` | Configure fares and policies | Administrator | `FR-CATALOG-005`, `FR-ADMIN-001` |
| `UC-013` | Register, log in, or reset password | Public visitor / User | `FR-AUTH-001`–`FR-AUTH-003`, `FR-AUTH-005` |
| `UC-014` | Handle duplicate or late payment | System / Administrator | `FR-PAYMENT-002`–`FR-PAYMENT-004` |

---

## 3. Detailed Use Cases

### UC-001 — Search journey

- **Primary actor:** Public visitor.
- **Goal:** Find a published trip for a valid origin, destination, and date.
- **Preconditions:** Origin and destination are active, distinct stations; the date is valid.
- **Main flow:** Enter origin, destination, date, and optional class → validate input → query published trips with the stops in order → calculate segment, fare, and availability → display results with filters and sorting.
- **Alternatives:** Invalid station or date returns `400`; no results shows an empty state; cancelled trips are excluded; availability is revalidated at hold time.
- **Postconditions:** Results are displayed; no booking or inventory is changed.
- **Related:** `FR-SEARCH-001`–`FR-SEARCH-003`, `AC-SEARCH-001a`–`AC-SEARCH-003d`.

### UC-002 — Hold seats

- **Goal:** Temporarily reserve selected seats for a segment.
- **Primary actor:** Passenger.
- **Preconditions:** Authenticated; trip published; valid segment; seats available; within the seat limit.
- **Main flow:** Select segment → open seat map → choose seats → submit hold → server revalidates and creates `HELD` allocations in a transaction → return hold ID and expiry.
- **Alternatives:** Seat taken returns `409` with refreshed map; expired trip returns `409`; invalid selection returns `400`; duplicate idempotency key returns the existing hold.
- **Postconditions:** Seats are held for the configured duration; no booking exists yet.
- **Related:** `FR-INVENTORY-001`–`FR-INVENTORY-005`, `AC-INVENTORY-003a`–`AC-INVENTORY-005d`.

### UC-003 — Create booking and pay

- **Goal:** Convert a hold into a confirmed booking and ticket.
- **Primary actor:** Passenger.
- **Preconditions:** Active hold owned by the passenger; valid passenger details.
- **Main flow:** Enter passenger details → create booking with PNR and fare snapshot → initiate sandbox payment → receive signed event → verify and process idempotently → confirm booking → generate ticket.
- **Alternatives:** Hold expired returns `409`; payment fails leaves the booking pending until expiry; amount mismatch goes to review; duplicate event returns the prior outcome.
- **Postconditions:** Booking is `CONFIRMED` and a ticket exists, or the booking remains pending/expired with no confirmed allocation.
- **Related:** `FR-BOOKING-001`–`FR-BOOKING-003`, `FR-PAYMENT-001`–`FR-PAYMENT-003`, `AC-MVP-001`, `AC-MVP-006`.

### UC-004 — View and download ticket

- **Goal:** View or print a digital ticket for an owned booking.
- **Primary actor:** Passenger.
- **Preconditions:** Authenticated owner; booking confirmed.
- **Main flow:** Open booking → open ticket → render printable ticket with PNR, journey, passenger, seat, fare, and verification token → print or download.
- **Alternatives:** Cancelled booking shows invalid; another owner returns `404`; expired session returns `401`.
- **Postconditions:** Ticket is displayed or downloaded; no state changes.
- **Related:** `FR-BOOKING-004`, `FR-TICKET-001`, `FR-TICKET-002`, `FR-DASH-001`, `AC-TICKET-002a`–`AC-TICKET-002d`.

### UC-005 — Cancel booking and refund

- **Goal:** Cancel an eligible booking and receive a simulated refund.
- **Primary actor:** Passenger.
- **Preconditions:** Confirmed booking; before cutoff; trip not departed; policy allows.
- **Main flow:** Request cancellation → validate policy → release seats → set booking `CANCELLED` → create refund record → invalidate ticket → show outcome.
- **Alternatives:** After cutoff returns `409`; already cancelled is idempotent; administrator override requires a reason; sandbox refund failure goes to review.
- **Postconditions:** Seats are released; refund is recorded; ticket is invalid.
- **Related:** `FR-BOOKING-005`, `FR-PAYMENT-005`, `AC-MVP-012`.

### UC-006 — Verify ticket

- **Goal:** Confirm a ticket is authentic and currently valid.
- **Primary actor:** Railway Operator.
- **Preconditions:** Authenticated operator or administrator; ticket token, PNR, or ticket number available.
- **Main flow:** Scan or enter token → verify signature → load ticket and booking status → display validity, trip, segment, passenger count, and seat.
- **Alternatives:** Invalid signature shows invalid; cancelled or refunded ticket shows invalid with reason; unknown ticket shows not found.
- **Postconditions:** Verification result is shown and audited; no ticket data is modified.
- **Related:** `FR-TICKET-003`, `AC-TICKET-003a`–`AC-TICKET-003d`.

### UC-007 — Manage catalog

- **Goal:** Maintain stations, trains, routes, coaches, and seats.
- **Primary actor:** Railway Operator.
- **Preconditions:** Authenticated with catalog permission.
- **Main flow:** Create or edit a record → validate uniqueness and references → save → audit → publish only valid configurations.
- **Alternatives:** Duplicate code returns `409`; invalid route or seat layout returns `400`; referenced records are deactivated, not deleted.
- **Postconditions:** Catalog is updated; published trips retain snapshots.
- **Related:** `FR-CATALOG-001`–`FR-CATALOG-005`, `AC-CATALOG-001a`–`AC-CATALOG-005d`.

### UC-008 — Schedule, publish, or cancel trip

- **Goal:** Create a dated trip and manage its lifecycle.
- **Primary actor:** Railway Operator.
- **Preconditions:** Valid train, route, coach layout, fares, and service date.
- **Main flow:** Select train and date → snapshot configuration → generate stops and inventory → publish → later mark departed/completed or cancel with reason.
- **Alternatives:** Duplicate trip returns `409`; missing configuration returns `422`; cancellation with confirmed bookings requires administrator approval and refund handling.
- **Postconditions:** Trip is published or cancelled; affected bookings are visible; refunds are traceable.
- **Related:** `FR-SCHEDULE-001`–`FR-SCHEDULE-003`, `AC-SCHEDULE-001a`–`AC-SCHEDULE-003d`.

### UC-009 — View operator manifest and dashboard

- **Goal:** Monitor trips, occupancy, and operational bookings.
- **Primary actor:** Railway Operator.
- **Preconditions:** Authenticated with operational permission.
- **Main flow:** Select date or route → view trips and occupancy → open minimal manifest → verify tickets or take permitted trip actions.
- **Alternatives:** No trips shows empty state; unauthorised access returns `403`; only scoped data is shown.
- **Postconditions:** No state change unless an action is taken; actions are audited.
- **Related:** `FR-DASH-002`, `AC-DASH-002a`–`AC-DASH-002d`.

### UC-010 — Manage users and roles

- **Goal:** Create privileged accounts and manage roles.
- **Primary actor:** Administrator.
- **Preconditions:** Authenticated administrator; target exists for changes.
- **Main flow:** Search user → choose action → provide reason → apply role or status change → audit → re-evaluate sessions.
- **Alternatives:** Last-admin demotion returns `409`; invalid role returns `400`; non-admin attempt returns `403`.
- **Postconditions:** Role or status is updated and audited.
- **Related:** `FR-AUTH-004`, `AC-AUTH-004a`–`AC-AUTH-004d`.

### UC-011 — Review audit and payment reconciliation

- **Goal:** Investigate privileged actions and payment exceptions.
- **Primary actor:** Administrator.
- **Preconditions:** Authenticated administrator.
- **Main flow:** Filter audit or payment review queue → inspect safe details → choose resolution → provide reason → apply refund, rebook, or close → audit.
- **Alternatives:** Duplicate resolution is idempotent; invalid transition returns `409`; sensitive data is minimised.
- **Postconditions:** Exception is resolved or remains in review; audit is complete.
- **Related:** `FR-ADMIN-001`, `FR-PAYMENT-004`, `FR-PAYMENT-005`, `FR-DASH-003`.

### UC-012 — Configure fares and policies

- **Goal:** Change simulated fares, hold duration, seat limits, or cancellation policy.
- **Primary actor:** Administrator.
- **Preconditions:** Authenticated administrator; valid configuration.
- **Main flow:** Edit rule → validate → version → save → audit → apply to new operations.
- **Alternatives:** Negative or missing values return `400`; conflicting rules return `409`; existing bookings retain snapshots.
- **Postconditions:** New operations use the updated configuration; history is preserved.
- **Related:** `FR-CATALOG-005`, `FR-ADMIN-001`, `AC-CATALOG-005a`–`AC-CATALOG-005d`.

### UC-013 — Register, log in, or reset password

- **Goal:** Create or access a passenger account securely.
- **Primary actor:** Public visitor or registered user.
- **Preconditions:** Registration enabled; valid credentials or reset token.
- **Main flow:** Register → receive passenger role → log in → create session; or request reset → use single-use token → set new password.
- **Alternatives:** Duplicate email returns safe conflict; invalid credentials return generic `401`; reset is unavailable until email is approved; rate limits return `429`.
- **Postconditions:** Session exists or password is changed; no privileged role is created.
- **Related:** `FR-AUTH-001`–`FR-AUTH-003`, `AC-AUTH-001a`–`AC-AUTH-003d`.

### UC-014 — Handle duplicate or late payment

- **Goal:** Keep payment state correct when events are duplicated or delayed.
- **Primary actor:** System or Administrator.
- **Preconditions:** A verified sandbox event exists.
- **Main flow:** Check event uniqueness → validate amount and reference → process once → confirm, rebook, refund, or review → audit.
- **Alternatives:** Duplicate event returns prior outcome; inventory unavailable triggers refund/review; invalid event is rejected and logged safely.
- **Postconditions:** No double allocation, duplicate ticket, or duplicate simulated charge.
- **Related:** `FR-PAYMENT-002`–`FR-PAYMENT-004`, `AC-MVP-006`, `AC-MVP-007`.

---

## 4. User Stories

### Passenger stories

| ID | Story | Acceptance criteria |
| --- | --- | --- |
| `US-PASSENGER-001` | As a passenger, I want to search for trains by origin, destination, and date so that I can plan my journey. | Given valid stations and date, when I search, then I see only published trips with the stops in order. |
| `US-PASSENGER-002` | As a passenger, I want to filter and sort results so that I can choose a suitable departure and fare. | Given results, when I filter by class or sort by departure, then only matching results appear in a stable order. |
| `US-PASSENGER-003` | As a passenger, I want to hold seats temporarily so that I can complete checkout without losing them immediately. | Given available seats, when I hold them, then the server returns a hold with a server-controlled expiry and no other passenger can take those seats. |
| `US-PASSENGER-004` | As a passenger, I want to pay in a sandbox so that I can confirm my booking safely. | Given a pending booking, when the sandbox event is verified, then the booking becomes confirmed and a ticket is generated; a duplicate event changes nothing. |
| `US-PASSENGER-005` | As a passenger, I want to view and print my ticket so that I can show it when travelling. | Given a confirmed booking that I own, when I open the ticket, then I can view and print it; another passenger receives `404`. |
| `US-PASSENGER-006` | As a passenger, I want to cancel an eligible booking so that I can receive a simulated refund. | Given a booking before the cutoff, when I cancel, then the seats are released, the ticket is invalid, and at most one refund is created. |
| `US-PASSENGER-007` | As a passenger, I want to manage my profile so that my contact details are current. | Given I am logged in, when I update my own profile, then only my data changes and my role cannot be altered. |

### Operator stories

| ID | Story | Acceptance criteria |
| --- | --- | --- |
| `US-OPERATOR-001` | As an operator, I want to manage stations, trains, routes, and seats so that trips can be published accurately. | Given valid master data, when I create or edit a record, then uniqueness and reference rules are enforced and the action is audited. |
| `US-OPERATOR-002` | As an operator, I want to schedule and publish trips so that passengers can book them. | Given a valid train and date, when I publish a trip, then its stops and inventory are generated atomically and it appears in search. |
| `US-OPERATOR-003` | As an operator, I want to view a trip manifest so that I can manage operations. | Given a published trip, when I open its manifest, then I see only operationally necessary passenger data. |
| `US-OPERATOR-004` | As an operator, I want to verify a ticket so that invalid or cancelled tickets are rejected. | Given a ticket token, when I verify it, then a valid ticket is accepted and a tampered or cancelled ticket is rejected. |

### Administrator stories

| ID | Story | Acceptance criteria |
| --- | --- | --- |
| `US-ADMIN-001` | As an administrator, I want to manage users and roles so that access remains controlled. | Given a target user, when I change a role with a reason, then the change is audited and the last administrator is protected. |
| `US-ADMIN-002` | As an administrator, I want to review audit records so that I can investigate sensitive actions. | Given audit events, when I filter them, then I see actor, action, target, time, outcome, and reason without secrets. |
| `US-ADMIN-003` | As an administrator, I want to resolve payment exceptions so that passengers are not double-charged or double-booked. | Given a late or mismatched payment, when I resolve it, then the outcome is rebook, refund, or review, and the action is audited. |
| `US-ADMIN-004` | As an administrator, I want to configure fares and policies so that the simulation follows approved rules. | Given a valid policy, when I save it, then new operations use it, existing bookings keep their snapshot, and the change is audited. |

---

## 5. Acceptance Criteria and Traceability

Detailed acceptance criteria are attached to each functional requirement in
[`02-software-requirements-specification.md`](02-software-requirements-specification.md#3-functional-requirements).
Release-level criteria are in SRS §9. The matrix below shows the main story
coverage.

| User story | Functional requirements | Release criteria |
| --- | --- | --- |
| `US-PASSENGER-001` | `FR-SEARCH-001`–`FR-SEARCH-003` | `AC-MVP-001` |
| `US-PASSENGER-002` | `FR-SEARCH-002` | `AC-MVP-015` |
| `US-PASSENGER-003` | `FR-INVENTORY-003`–`FR-INVENTORY-005` | `AC-MVP-002`–`AC-MVP-004` |
| `US-PASSENGER-004` | `FR-PAYMENT-001`–`FR-PAYMENT-003` | `AC-MVP-001`, `AC-MVP-006` |
| `US-PASSENGER-005` | `FR-TICKET-001`, `FR-TICKET-002` | `AC-MVP-011` |
| `US-PASSENGER-006` | `FR-BOOKING-005`, `FR-PAYMENT-005` | `AC-MVP-012` |
| `US-PASSENGER-007` | `FR-AUTH-005` | `AC-AUTHZ-002`, `AC-AUTHZ-010` |
| `US-OPERATOR-001` | `FR-CATALOG-001`–`FR-CATALOG-004` | `AC-MVP-001`, `AC-MVP-015` |
| `US-OPERATOR-002` | `FR-SCHEDULE-001`–`FR-SCHEDULE-003` | `AC-MVP-001` |
| `US-OPERATOR-003` | `FR-DASH-002` | `AC-MVP-015` |
| `US-OPERATOR-004` | `FR-TICKET-003` | `AC-MVP-011` |
| `US-ADMIN-001` | `FR-AUTH-004` | `AC-MVP-009`, `AC-MVP-010` |
| `US-ADMIN-002` | `FR-ADMIN-001` | `AC-MVP-009` |
| `US-ADMIN-003` | `FR-PAYMENT-004`, `FR-PAYMENT-005` | `AC-MVP-007` |
| `US-ADMIN-004` | `FR-CATALOG-005`, `FR-ADMIN-001` | `AC-MVP-005`, `AC-MVP-012` |

---

## 6. Related Documents

- [`01-project-overview.md`](01-project-overview.md)
- [`02-software-requirements-specification.md`](02-software-requirements-specification.md)
- [`03-user-roles-and-permissions.md`](03-user-roles-and-permissions.md)
- [`05-mvp-scope.md`](05-mvp-scope.md)
