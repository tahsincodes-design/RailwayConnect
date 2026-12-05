# RailConnect Software Requirements Specification

- **Status:** Approved baseline; pending decisions are marked `OQ-###` and assumptions `ASM-###`
- **Last updated:** 2026-12-06
- **Owner:** Project owner
- **Related:** [`01-project-overview.md`](01-project-overview.md), [`03-user-roles-and-permissions.md`](03-user-roles-and-permissions.md), [`04-use-cases-and-user-stories.md`](04-use-cases-and-user-stories.md), [`05-mvp-scope.md`](05-mvp-scope.md)

> **Simulation notice:** All fares, schedules, quotas, cancellation rules, and
> refund rules in this document are simulated product rules. They are not
> official Bangladesh Railway regulations. RailConnect is not affiliated with
> Bangladesh Railway and does not sell official tickets.

---

## 1. Introduction

### 1.1 Purpose

This document defines the functional and non-functional requirements for the
RailConnect MVP. It is the canonical requirements baseline for design,
implementation, testing, and review.

### 1.2 Scope

The SRS covers the passenger booking journey, operator tools, administrator
controls, segment-aware inventory, sandbox payments, digital tickets, security,
accessibility, and quality attributes. It excludes real railway integration,
real payments, real passenger data, and native mobile applications.

### 1.3 Audience

Project owner, academic supervisor, frontend and backend developers, testers,
security reviewers, and future maintainers.

### 1.4 Conventions

- Requirement IDs follow the conventions in section 1.5.
- **Must** requirements are required for MVP acceptance.
- **Should** requirements are expected but may be deferred with approval.
- **Could** requirements are optional enhancements.
- **Won't this release** items are explicitly excluded.
- Acceptance criteria use `AC-<AREA>-###a` identifiers, where the trailing letter
  distinguishes multiple criteria for the same requirement.
- Business rules use `BR-<AREA>-###`.
- Pending decisions use `OQ-###`; assumptions use `ASM-###`.
- A requirement is not implemented merely because it is documented.

### 1.5 Identifier scheme

| Prefix | Meaning | Example |
| --- | --- | --- |
| `FR-<AREA>-###` | Functional requirement | `FR-BOOKING-001` |
| `NFR-<AREA>-###` | Non-functional requirement | `NFR-SECURITY-001` |
| `BR-<AREA>-###` | Business rule or invariant | `BR-RESERVATION-003` |
| `UC-###` | Use case | `UC-003` |
| `US-<AREA>-###` | User story | `US-PASSENGER-004` |
| `AC-<AREA>-###a` | Acceptance criterion | `AC-BOOKING-001a` |
| `OQ-###` | Open question | `OQ-001` |
| `ASM-###` | Assumption | `ASM-001` |
| `DEP-###` | Dependency | `DEP-001` |
| `RISK-###` | Risk | `RISK-001` |

### 1.6 Coverage map for the approved requirements plan

| Topic | Primary location |
| --- | --- |
| 1. Introduction and background | Overview §1–3; SRS §1 |
| 2. Problem statement | Overview §3 |
| 3. Project vision | Overview §4 |
| 4. Project objectives | Overview §5 |
| 5. Project scope | Overview §6 |
| 6. In-scope and out-of-scope | Overview §7; MVP §4 |
| 7. Stakeholders | Overview §8 |
| 8. Target users | Overview §9 |
| 9. User personas | Overview §10 |
| 10. Roles | Roles §1 |
| 11. Permission matrix | Roles §2 |
| 12. Functional requirements | SRS §3 |
| 13. Non-functional requirements | SRS §4 |
| 14. Authentication requirements | SRS §6.1; `FR-AUTH-*` |
| 15. Train and station management | SRS §6.2; `FR-CATALOG-*` |
| 16. Route and trip scheduling | SRS §6.3; `FR-SCHEDULE-*` |
| 17. Search and filtering | SRS §6.4; `FR-SEARCH-*` |
| 18. Seat selection and reservation | SRS §6.5; `FR-INVENTORY-*` |
| 19. Booking and payment | SRS §6.6; `FR-BOOKING-*`, `FR-PAYMENT-*` |
| 20. Ticket generation and verification | SRS §6.7; `FR-TICKET-*` |
| 21. Cancellation and refund | SRS §6.8; `FR-BOOKING-005`, `FR-PAYMENT-005` |
| 22. Dashboard requirements | SRS §6.9; `FR-DASH-*` |
| 23. Accessibility requirements | SRS §7 |
| 24. Security and privacy | SRS §8 |
| 25. Business constraints | SRS §5 |
| 26. Use cases and user stories | Use cases document |
| 27. Acceptance criteria | SRS §9; Use cases §5 |
| 28. MoSCoW prioritization | MVP §2 |
| 29. Future opportunities | MVP §5 |
| 30. Assumptions, dependencies, risks | SRS §11; MVP §6 |

---

## 2. Overall Description

### 2.1 Product perspective

RailConnect is a modular monolith with a Next.js frontend, an Express REST API,
and PostgreSQL accessed through Prisma. The API is the source of truth for
availability, fares, ownership, roles, and payment status. The frontend may cache
data but never decides these values.

### 2.2 User roles

The system recognises public visitors, passengers, railway operators,
administrators, and internal system actors. Role definitions and permissions are
canonical in [`03-user-roles-and-permissions.md`](03-user-roles-and-permissions.md).

### 2.3 Operating environment

- Modern desktop and mobile browsers.
- Responsive web interface, mobile-first from 320 px.
- Node.js LTS backend on Render.
- Next.js frontend on Vercel.
- PostgreSQL on Neon.
- Internal sandbox payment component.
- No real railway API, no real payment gateway, no production passenger data.

### 2.4 Design and implementation constraints

- Locked technology stack in `AGENTS.md`.
- Strict TypeScript.
- REST API under `/api/v1`.
- PostgreSQL constraints are the final authority for reservation integrity.
- Money is stored as integer poisha.
- Instants are stored in UTC; `Asia/Dhaka` is used for service dates and display.
- Redis is not used unless separately justified and approved.
- The visual identity is not finalised until design approval.

### 2.5 Assumptions and dependencies

Assumptions, dependencies, risks, and open questions are defined in section 11.
Pending decisions do not block documentation but must be resolved before the
affected implementation milestone.

---

## 3. Functional Requirements

### 3.1 Functional requirement catalogue

| ID | Title | Priority | Primary actor |
| --- | --- | --- | --- |
| `FR-AUTH-001` | Passenger self-registration | Must | Visitor |
| `FR-AUTH-002` | Login, session, and logout | Must | Registered user |
| `FR-AUTH-003` | Password reset | Should | Registered user |
| `FR-AUTH-004` | Privileged provisioning and user administration | Must | Administrator |
| `FR-AUTH-005` | Profile management | Should | Authenticated user |
| `FR-CATALOG-001` | Station management | Must | Operator / Administrator |
| `FR-CATALOG-002` | Train management | Must | Operator / Administrator |
| `FR-CATALOG-003` | Route and stop management | Must | Operator / Administrator |
| `FR-CATALOG-004` | Coach and seat layout management | Must | Operator / Administrator |
| `FR-CATALOG-005` | Fare and policy configuration | Must | Administrator |
| `FR-SCHEDULE-001` | Create and publish trip | Must | Operator / Administrator |
| `FR-SCHEDULE-002` | Trip lifecycle and cancellation | Must | Operator / Administrator |
| `FR-SCHEDULE-003` | Schedule exceptions and changes | Should | Operator / Administrator |
| `FR-SEARCH-001` | Journey search | Must | Public |
| `FR-SEARCH-002` | Filtering and sorting | Should | Public |
| `FR-SEARCH-003` | Trip details and availability summary | Must | Public |
| `FR-INVENTORY-001` | Segment availability | Must | Public / Passenger |
| `FR-INVENTORY-002` | Seat map | Must | Public / Passenger |
| `FR-INVENTORY-003` | Create seat hold | Must | Passenger |
| `FR-INVENTORY-004` | Expire and release holds | Must | System / Passenger |
| `FR-INVENTORY-005` | Enforce segment-safe allocation | Must | System |
| `FR-BOOKING-001` | Create booking from hold | Must | Passenger |
| `FR-BOOKING-002` | Passenger details | Must | Passenger |
| `FR-BOOKING-003` | PNR generation | Must | System |
| `FR-BOOKING-004` | View and manage own bookings | Must | Passenger |
| `FR-BOOKING-005` | Cancel booking | Should | Passenger / Administrator |
| `FR-PAYMENT-001` | Initiate sandbox payment | Must | Passenger |
| `FR-PAYMENT-002` | Verify payment and webhook | Must | Sandbox / System |
| `FR-PAYMENT-003` | Idempotent payment processing | Must | System |
| `FR-PAYMENT-004` | Late payment reconciliation | Must | System / Administrator |
| `FR-PAYMENT-005` | Sandbox refund | Should | Administrator / System |
| `FR-TICKET-001` | Generate digital ticket | Must | System |
| `FR-TICKET-002` | View and download ticket | Must | Passenger |
| `FR-TICKET-003` | Verify ticket | Should | Operator / Administrator |
| `FR-DASH-001` | Passenger dashboard | Must | Passenger |
| `FR-DASH-002` | Operator dashboard | Should | Operator / Administrator |
| `FR-DASH-003` | Administrator dashboard | Should | Administrator |
| `FR-ADMIN-001` | Audit log and configuration | Should | Administrator |

### 3.2 Detailed functional requirements

#### FR-AUTH-001 — Passenger self-registration — Must

- **Description:** Public self-service creation of passenger-only accounts.
- **Actor:** Visitor.
- **Preconditions:** Registration is enabled; the email is not already registered.
- **Expected behaviour:** Validate name, email, and password; normalise the email;
  create the account through Better Auth; assign the `PASSENGER` role on the
  server; reject or ignore role, permission, and account-status fields; optionally
  create a session.
- **Alternative/error flows:** Duplicate email returns a safe conflict message;
  weak password returns field errors; invalid email returns `400`; excessive
  attempts return `429`; disabled registration returns `403`.
- **Acceptance criteria:**
  - `AC-AUTH-001a`: A newly registered account has exactly the `PASSENGER` role and no privileged permission.
  - `AC-AUTH-001b`: A client-supplied role or status cannot create an operator or administrator.
  - `AC-AUTH-001c`: The password is hashed and is never returned in a response or written to logs.
  - `AC-AUTH-001d`: A duplicate email does not create a second account.
- **Related:** `BR-AUTH-001`, `BR-AUTH-002`, `UC-013`.

#### FR-AUTH-002 — Login, session, and logout — Must

- **Description:** Authenticate registered users and manage revocable sessions.
- **Actor:** Registered user.
- **Preconditions:** An active account exists and the credentials are valid.
- **Expected behaviour:** Verify credentials through Better Auth; create a secure
  session; return a safe profile and the database role; logout revokes the
  session; expired or invalid sessions return `401`.
- **Alternative/error flows:** Invalid credentials return a generic `401`;
  disabled account returns `403`; excessive attempts return `429`; expired
  session requires re-authentication; session fixation is prevented.
- **Acceptance criteria:**
  - `AC-AUTH-002a`: The session cookie is `HttpOnly`, `Secure` in production, and uses an appropriate `SameSite` policy.
  - `AC-AUTH-002b`: The role returned to the client matches the role stored in the database.
  - `AC-AUTH-002c`: Logout invalidates the session on the server.
  - `AC-AUTH-002d`: No password hash, session token, or secret appears in the response.
- **Related:** `BR-AUTH-002`, `BR-AUTH-008`, `NFR-SECURITY-005`, `UC-013`.

#### FR-AUTH-003 — Password reset — Should

- **Description:** Self-service password reset using a single-use token.
- **Actor:** Registered user.
- **Preconditions:** The account exists and an email delivery channel is configured.
- **Expected behaviour:** Accept a reset request; always return a generic response;
  create a hashed, single-use, short-lived token; allow a new password that meets
  policy; revoke existing sessions after a successful reset.
- **Alternative/error flows:** Unknown email returns the same generic response;
  expired or invalid token returns `400`; email delivery failure returns a safe
  `503`; repeated requests are rate-limited.
- **Acceptance criteria:**
  - `AC-AUTH-003a`: The response does not reveal whether an account exists.
  - `AC-AUTH-003b`: Reset tokens are hashed at rest, single-use, and expire.
  - `AC-AUTH-003c`: A successful reset revokes existing sessions.
  - `AC-AUTH-003d`: Reset requests are rate-limited and logged without token values.
- **Related:** `BR-AUTH-008`, `NFR-SECURITY-006`, `OQ-010`, `UC-013`.

#### FR-AUTH-004 — Privileged provisioning and user administration — Must

- **Description:** Administrator-only user listing, account status control,
  privileged account creation, and role assignment.
- **Actor:** Administrator.
- **Preconditions:** The actor is an authenticated administrator; for role changes,
  the target user exists and at least one other active administrator remains.
- **Expected behaviour:** List and search users; create operator or administrator
  accounts; assign or revoke roles; disable accounts; require a reason; audit every
  privileged action; apply changes immediately.
- **Alternative/error flows:** Removing the last administrator returns `409`;
  invalid role returns `400`; a non-administrator attempt returns `403`; missing
  target returns `404`; self-demotion of the last administrator is rejected.
- **Acceptance criteria:**
  - `AC-AUTH-004a`: Public registration cannot create a privileged account.
  - `AC-AUTH-004b`: Every role or status change creates an audit record with actor, target, reason, and timestamp.
  - `AC-AUTH-004c`: The last active administrator cannot be demoted, disabled, or deleted.
  - `AC-AUTH-004d`: A non-administrator cannot list users, assign roles, or change account status.
- **Related:** `BR-AUTH-003`, `BR-AUTH-006`, `UC-010`, `UC-011`.

#### FR-AUTH-005 — Profile management — Should

- **Description:** View and update the authenticated user's own profile.
- **Actor:** Authenticated user.
- **Preconditions:** The user is authenticated.
- **Expected behaviour:** Update name and optional phone; change password with the
  current password; email change requires verification; role and account status
  are immutable from this surface; security-relevant changes are audited.
- **Alternative/error flows:** Validation failure returns `400`; duplicate email
  returns `409`; wrong current password returns `400`; forbidden fields are
  rejected.
- **Acceptance criteria:**
  - `AC-AUTH-005a`: A user can read and update only their own profile.
  - `AC-AUTH-005b`: Role and account status cannot be changed through profile endpoints.
  - `AC-AUTH-005c`: A password change revokes other sessions where supported.
  - `AC-AUTH-005d`: Responses contain no password hash or session secret.
- **Related:** `BR-AUTH-002`, `BR-AUTH-005`, `NFR-PRIVACY-001`.

#### FR-CATALOG-001 — Station management — Must

- **Description:** Create, edit, and deactivate stations.
- **Actor:** Operator or Administrator.
- **Preconditions:** The actor has the station-management permission.
- **Expected behaviour:** Maintain a unique station code, name, district or
  division, and active status; deactivate referenced stations instead of deleting
  them; audit changes.
- **Alternative/error flows:** Duplicate code returns `409`; invalid data returns
  `400`; deleting a referenced station returns `409` and offers deactivation.
- **Acceptance criteria:**
  - `AC-CATALOG-001a`: Station codes are unique.
  - `AC-CATALOG-001b`: Only active stations appear in public search.
  - `AC-CATALOG-001c`: A referenced station cannot be hard-deleted.
  - `AC-CATALOG-001d`: Create, update, and deactivate actions are audited.
- **Related:** `BR-CATALOG-001`, `BR-CATALOG-005`, `UC-007`.

#### FR-CATALOG-002 — Train management — Must

- **Description:** Manage reusable train master data.
- **Actor:** Operator or Administrator.
- **Preconditions:** The actor has train-management permission.
- **Expected behaviour:** Maintain train number, name, type, operator, route, and
  active status; enforce a unique train number; keep trains distinct from trips;
  snapshot train data when a trip is published; audit changes.
- **Alternative/error flows:** Duplicate number returns `409`; invalid or inactive
  route returns `400`; a referenced train is deactivated rather than deleted.
- **Acceptance criteria:**
  - `AC-CATALOG-002a`: Train numbers are unique.
  - `AC-CATALOG-002b`: Editing a train does not retroactively alter a published trip.
  - `AC-CATALOG-002c`: A referenced train cannot be hard-deleted.
  - `AC-CATALOG-002d`: Train changes are audited.
- **Related:** `BR-RESERVATION-001`, `BR-CATALOG-002`, `BR-SCHEDULE-004`, `UC-007`.

#### FR-CATALOG-003 — Route and stop management — Must

- **Description:** Define an ordered route with stop sequences, timings, and
  distances.
- **Actor:** Operator or Administrator.
- **Preconditions:** At least two active stations exist.
- **Expected behaviour:** Maintain ordered stops with increasing sequence numbers,
  arrival and departure offsets, optional day offsets, and distance; validate
  ordering; version routes used by published trips; audit changes.
- **Alternative/error flows:** Duplicate station on a route returns `400`;
  non-increasing times or sequences return `400`; fewer than two stops returns
  `400`; editing an in-use route creates a new version.
- **Acceptance criteria:**
  - `AC-CATALOG-003a`: A route has at least two stops with strictly increasing sequence numbers.
  - `AC-CATALOG-003b`: Arrival and departure offsets are valid and ordered.
  - `AC-CATALOG-003c`: Published trips retain their route snapshot.
  - `AC-CATALOG-003d`: Route changes are audited.
- **Related:** `BR-CATALOG-003`, `BR-SCHEDULE-002`, `BR-SCHEDULE-004`, `UC-007`.

#### FR-CATALOG-004 — Coach and seat layout management — Must

- **Description:** Define coaches, classes, seat labels, and seat layout.
- **Actor:** Operator or Administrator.
- **Preconditions:** The train exists.
- **Expected behaviour:** Maintain coach code, class, capacity, seat labels, layout
  metadata, and accessible-seat flags; enforce unique seat labels within a coach;
  generate trip inventory from the layout.
- **Alternative/error flows:** Duplicate seat label returns `409`; capacity
  mismatch returns `400`; editing a layout used by published trips creates a new
  version.
- **Acceptance criteria:**
  - `AC-CATALOG-004a`: Seat labels are unique within a coach.
  - `AC-CATALOG-004b`: Generated inventory matches the coach capacity and layout.
  - `AC-CATALOG-004c`: Accessible seats are explicitly flagged.
  - `AC-CATALOG-004d`: No orphan seats are generated.
- **Related:** `BR-CATALOG-004`, `BR-SCHEDULE-004`, `NFR-ACCESSIBILITY-003`, `UC-007`.

#### FR-CATALOG-005 — Fare and policy configuration — Must

- **Description:** Configure simulated fare rules and booking policies.
- **Actor:** Administrator.
- **Preconditions:** The actor is an administrator; travel classes exist.
- **Expected behaviour:** Configure fare per kilometre and class, minimum fare,
  child discount, hold duration, maximum seats per booking, and cancellation
  policy; version rules; calculate fares on the server; audit changes.
- **Alternative/error flows:** Negative or invalid values return `400`; missing
  fare rules block trip publication; conflicting rules return `409`.
- **Acceptance criteria:**
  - `AC-CATALOG-005a`: Fare calculation is deterministic and server-side.
  - `AC-CATALOG-005b`: A client-supplied price cannot change the booking total.
  - `AC-CATALOG-005c`: Existing bookings retain their fare snapshot.
  - `AC-CATALOG-005d`: Fare and policy changes are audited.
- **Related:** `BR-BOOKING-005`, `BR-PAYMENT-002`, `OQ-006`, `OQ-007`, `UC-012`.

#### FR-SCHEDULE-001 — Create and publish trip — Must

- **Description:** Schedule a dated trip from a train master.
- **Actor:** Operator or Administrator.
- **Preconditions:** The train has a valid route, coach layout, and fare rules; the
  service date is valid; no duplicate train and service-date combination exists.
- **Expected behaviour:** Snapshot the route, coaches, and fares; generate trip
  stops and seat inventory atomically; move the trip from `DRAFT` to `PUBLISHED`;
  audit the action.
- **Alternative/error flows:** Duplicate trip returns `409`; past date returns
  `400`; missing configuration returns `422`; generation failure rolls back.
- **Acceptance criteria:**
  - `AC-SCHEDULE-001a`: A trip is unique by train and service date in the MVP.
  - `AC-SCHEDULE-001b`: Trip stops and seat inventory are created atomically.
  - `AC-SCHEDULE-001c`: A published trip appears in search and cannot be silently mutated.
  - `AC-SCHEDULE-001d`: Trip publication is audited.
- **Related:** `BR-SCHEDULE-003`, `BR-SCHEDULE-004`, `UC-008`.

#### FR-SCHEDULE-002 — Trip lifecycle and cancellation — Must

- **Description:** Enforce trip status transitions and cancellation.
- **Actor:** Operator or Administrator.
- **Preconditions:** The trip exists and the requested transition is valid.
- **Expected behaviour:** Support `DRAFT`, `PUBLISHED`, `DEPARTED`, `COMPLETED`,
  and `CANCELLED`; cancellation blocks new sales, marks affected bookings, and
  starts the simulated refund workflow; require a reason; audit.
- **Alternative/error flows:** Invalid transition returns `409`; cancellation with
  confirmed bookings requires administrator approval; a departed trip cannot be
  cancelled through this flow.
- **Acceptance criteria:**
  - `AC-SCHEDULE-002a`: Only valid trip transitions are accepted.
  - `AC-SCHEDULE-002b`: No new booking is accepted after cancellation.
  - `AC-SCHEDULE-002c`: Affected passengers can see the cancellation status.
  - `AC-SCHEDULE-002d`: Refund actions are traceable and audited.
- **Related:** `BR-SCHEDULE-005`, `BR-SCHEDULE-006`, `FR-PAYMENT-005`, `UC-008`.

#### FR-SCHEDULE-003 — Schedule exceptions and changes — Should

- **Description:** Manage date-specific cancellations or departure-time changes.
- **Actor:** Operator or Administrator.
- **Preconditions:** The trip is published.
- **Expected behaviour:** Cancel a specific trip or adjust departure time before
  sales; after sales, require revalidation and passenger notification; audit.
- **Alternative/error flows:** Changes after departure return `409`; changes with
  confirmed bookings require approval and may trigger refunds; invalid times
  return `400`.
- **Acceptance criteria:**
  - `AC-SCHEDULE-003a`: Schedule exceptions are visible to affected passengers.
  - `AC-SCHEDULE-003b`: A sold trip cannot be changed silently.
  - `AC-SCHEDULE-003c`: Affected bookings are flagged for review or refund.
  - `AC-SCHEDULE-003d`: Exception changes are audited.
- **Related:** `BR-SCHEDULE-007`, `BR-SCHEDULE-008`, `UC-008`.

#### FR-SEARCH-001 — Journey search — Must

- **Description:** Find published trips for an origin, destination, and service date.
- **Actor:** Public visitor.
- **Preconditions:** Origin and destination are active, distinct stations; the date is valid and not in the past.
- **Expected behaviour:** Find published, non-cancelled trips whose route contains both stations in the correct order; calculate the segment; return train, departure, arrival, duration, classes, server-calculated fares, and availability summary; paginate results.
- **Alternative/error flows:** Same station returns `400`; past date returns `400`; invalid station returns `400`; no matching trips returns an empty result; cancelled trips are excluded.
- **Acceptance criteria:**
  - `AC-SEARCH-001a`: Results contain only published, non-cancelled trips with origin before destination.
  - `AC-SEARCH-001b`: Departure and arrival reflect the selected service date and `Asia/Dhaka` display.
  - `AC-SEARCH-001c`: Fares and availability are calculated on the server.
  - `AC-SEARCH-001d`: No passenger or payment data appears in search responses.
- **Related:** `BR-SCHEDULE-001`, `BR-RESERVATION-012`, `UC-001`.

#### FR-SEARCH-002 — Filtering and sorting — Should

- **Description:** Filter and sort journey search results.
- **Actor:** Public visitor.
- **Preconditions:** A valid search has been performed.
- **Expected behaviour:** Allow filters for travel class, departure window, availability, and train type; allow sorting by departure, duration, and fare; use an allowlist of filter and sort fields; preserve stable pagination.
- **Alternative/error flows:** Invalid filter or sort returns `400`; no matches returns an empty state; unsupported fields are rejected.
- **Acceptance criteria:**
  - `AC-SEARCH-002a`: Filters return only matching trips.
  - `AC-SEARCH-002b`: Sort fields are allowlisted and cannot inject database fields.
  - `AC-SEARCH-002c`: Pagination does not duplicate or skip results for a stable query.
  - `AC-SEARCH-002d`: Filter state is reflected in the URL without exposing sensitive data.
- **Related:** `FR-SEARCH-001`, `NFR-SECURITY-004`, `UC-001`.

#### FR-SEARCH-003 — Trip details and availability summary — Must

- **Description:** Show detailed trip information and segment availability.
- **Actor:** Public visitor.
- **Preconditions:** The trip is published and the segment is valid.
- **Expected behaviour:** Show ordered stops, times, day offsets, coaches, classes, fare range, and available seat counts for the selected segment; label availability as advisory; provide a path to seat selection.
- **Alternative/error flows:** Cancelled trip shows its status; invalid segment returns `400`; availability changes prompt revalidation at hold time.
- **Acceptance criteria:**
  - `AC-SEARCH-003a`: Stop order and day offsets are correct for overnight journeys.
  - `AC-SEARCH-003b`: Availability is segment-specific, not trip-wide.
  - `AC-SEARCH-003c`: The interface states that availability is revalidated when a hold is created.
  - `AC-SEARCH-003d`: No personal data is exposed.
- **Related:** `FR-INVENTORY-001`, `BR-RESERVATION-002`, `BR-RESERVATION-012`, `UC-001`.

#### FR-INVENTORY-001 — Segment availability — Must

- **Description:** Calculate available seats for a specific trip segment.
- **Actor:** Public visitor or Passenger.
- **Preconditions:** The trip is published and the segment is valid.
- **Expected behaviour:** Count seats that are not allocated to overlapping `HELD` or `CONFIRMED` segments; exclude expired holds; return counts per class and coach; keep seat identity public but passenger identity private.
- **Alternative/error flows:** No seats returns zero; stale holds are cleaned lazily; a concurrent change requires revalidation at hold time.
- **Acceptance criteria:**
  - `AC-INVENTORY-001a`: Availability matches the allocation records in the database.
  - `AC-INVENTORY-001b`: Expired holds do not reduce availability.
  - `AC-INVENTORY-001c`: Adjacent segments can show the same seat as available.
  - `AC-INVENTORY-001d`: No passenger identity is exposed.
- **Related:** `BR-RESERVATION-003`, `BR-RESERVATION-008`, `BR-RESERVATION-011`, `UC-002`.

#### FR-INVENTORY-002 — Seat map — Must

- **Description:** Render a coach and seat layout with segment-specific seat states.
- **Actor:** Public visitor or Passenger.
- **Preconditions:** The trip is published and a segment is selected.
- **Expected behaviour:** Show available, held, booked, and unavailable seats for the selected segment; provide a legend, coach navigation, maximum-selection feedback, and an accessible list alternative; never show passenger identity.
- **Alternative/error flows:** Unavailable seats are disabled; a cancelled trip shows a message; a missing layout shows a safe error.
- **Acceptance criteria:**
  - `AC-INVENTORY-002a`: Seat states are correct for the selected segment.
  - `AC-INVENTORY-002b`: The seat map is keyboard operable and has a non-visual list alternative.
  - `AC-INVENTORY-002c`: The layout is responsive from 320 px.
  - `AC-INVENTORY-002d`: No personal data is rendered.
- **Related:** `BR-RESERVATION-010`, `BR-RESERVATION-011`, `NFR-ACCESSIBILITY-003`, `UC-002`.

#### FR-INVENTORY-003 — Create seat hold — Must

- **Description:** Temporarily reserve selected seats for a segment.
- **Actor:** Passenger.
- **Preconditions:** The passenger is authenticated; the trip is published; the segment is valid; the seats are available; the request is within the maximum-seat limit.
- **Expected behaviour:** In one transaction, revalidate the trip, segment, seats, and fare; create `HELD` allocations with a server-calculated `expiresAt`; return a hold identifier, expiry, and server quote; do not create a confirmed booking.
- **Alternative/error flows:** A seat is taken returns `409` with a refreshed map; hold limit returns `409` or `429`; expired or cancelled trip returns `409`; invalid seats return `400`; duplicate idempotency key returns the original hold.
- **Acceptance criteria:**
  - `AC-INVENTORY-003a`: Hold creation is atomic; no partial seat set is persisted.
  - `AC-INVENTORY-003b`: The database rejects overlapping allocations for the same trip and seat.
  - `AC-INVENTORY-003c`: Only the creating passenger can use the hold.
  - `AC-INVENTORY-003d`: Expiry is based on server time and cannot be extended by the client.
- **Related:** `BR-RESERVATION-003`–`BR-RESERVATION-009`, `UC-002`.

#### FR-INVENTORY-004 — Expire and release holds — Must

- **Description:** Release seats when holds expire or are abandoned.
- **Actor:** System or Passenger.
- **Preconditions:** An active hold exists.
- **Expected behaviour:** Expire holds lazily during inventory reads and writes and with a periodic sweeper; mark allocations `RELEASED`; make seats available; make release idempotent and observable.
- **Alternative/error flows:** Sweeper failure is covered by lazy expiry; a late request returns `409`; a passenger can explicitly release an unused hold.
- **Acceptance criteria:**
  - `AC-INVENTORY-004a`: Expired holds no longer block availability.
  - `AC-INVENTORY-004b`: Releasing a hold twice does not corrupt inventory.
  - `AC-INVENTORY-004c`: Expiry is testable with controlled time.
  - `AC-INVENTORY-004d`: Expiry failures are logged without secrets or passenger data.
- **Related:** `BR-RESERVATION-007`, `BR-RESERVATION-008`, `OQ-001`, `UC-002`.

#### FR-INVENTORY-005 — Enforce segment-safe allocation — Must

- **Description:** Prevent overlapping seat allocations at the database level.
- **Actor:** System.
- **Preconditions:** A hold or booking write is attempted.
- **Expected behaviour:** Use a PostgreSQL exclusion constraint over trip, seat, and half-open stop range, restricted to `HELD` and `CONFIRMED` allocations; release stale holds for the requested range in the same transaction before inserting; perform writes in a transaction; reject overlapping allocations; retry serialization or deadlock failures only within a bounded policy.
- **Alternative/error flows:** Constraint violation returns `409`; bounded retry is exhausted returns a safe conflict; unrecoverable database error returns `500` without internal details.
- **Acceptance criteria:**
  - `AC-INVENTORY-005a`: A concurrent test with multiple requests for the same seat and segment produces exactly one winner.
  - `AC-INVENTORY-005b`: Adjacent segments on the same seat are accepted.
  - `AC-INVENTORY-005c`: The same seat on different trips is independent.
  - `AC-INVENTORY-005d`: Application checks cannot override the database constraint.
  - `AC-INVENTORY-005e`: A released allocation does not block a new allocation for an overlapping segment on the same seat.
- **Related:** `BR-RESERVATION-003`–`BR-RESERVATION-006`, `BR-RESERVATION-008`, `NFR-RELIABILITY-001`, `NFR-TESTABILITY-002`.

#### FR-BOOKING-001 — Create booking from hold — Must

- **Description:** Convert an active hold into a `PENDING_PAYMENT` booking.
- **Actor:** Passenger.
- **Preconditions:** The passenger owns an active, unexpired hold; passenger details are valid.
- **Expected behaviour:** In one transaction, revalidate the hold, availability, and fare; create the booking with a PNR and fare snapshot; link the hold; return the booking and payment instructions.
- **Alternative/error flows:** Expired hold returns `409`; a lost seat returns `409`; invalid passenger details return `400`; a duplicate idempotency key returns the existing booking.
- **Acceptance criteria:**
  - `AC-BOOKING-001a`: One hold produces at most one booking.
  - `AC-BOOKING-001b`: The total is calculated by the server and stored as integer poisha.
  - `AC-BOOKING-001c`: The booking remains `PENDING_PAYMENT` until verified payment.
  - `AC-BOOKING-001d`: Only the hold owner can create the booking.
- **Related:** `BR-BOOKING-001`, `BR-BOOKING-005`, `BR-BOOKING-008`, `UC-003`.

#### FR-BOOKING-002 — Passenger details — Must

- **Description:** Capture the minimum passenger details required for the ticket.
- **Actor:** Passenger.
- **Preconditions:** The hold is active.
- **Expected behaviour:** Collect passenger name, age or date of birth, passenger type, and optional contact details; validate each passenger; assign selected seats; record acceptance of the simulation disclaimer.
- **Alternative/error flows:** Missing or invalid data returns `400`; too many passengers returns `409`; an age/category mismatch returns `400`; unsupported sensitive fields are rejected.
- **Acceptance criteria:**
  - `AC-BOOKING-002a`: Only the minimum required passenger data is stored.
  - `AC-BOOKING-002b`: National ID, passport, and card data are not collected.
  - `AC-BOOKING-002c`: Each passenger is linked to a selected seat.
  - `AC-BOOKING-002d`: Validation errors are field-specific and accessible.
- **Related:** `BR-BOOKING-009`, `NFR-PRIVACY-001`, `OQ-008`, `UC-003`.

#### FR-BOOKING-003 — PNR generation — Must

- **Description:** Generate a unique, non-sequential booking reference.
- **Actor:** System.
- **Preconditions:** A booking is being created.
- **Expected behaviour:** Generate a random 6–8 character Crockford Base32 PNR; enforce uniqueness with a database constraint; retry a bounded number of times on collision; store it separately from the internal UUID.
- **Alternative/error flows:** Collision retries; exhaustion returns `503`; manual regeneration is not part of the MVP.
- **Acceptance criteria:**
  - `AC-BOOKING-003a`: Every PNR is unique.
  - `AC-BOOKING-003b`: PNRs are non-sequential and contain no personal data.
  - `AC-BOOKING-003c`: The PNR format is validated and displayed consistently.
  - `AC-BOOKING-003d`: The internal booking identifier is not exposed as the PNR.
- **Related:** `BR-BOOKING-002`, `OQ-009`, `UC-003`.

#### FR-BOOKING-004 — View and manage own bookings — Must

- **Description:** List, filter, and view the authenticated passenger's own bookings.
- **Actor:** Passenger.
- **Preconditions:** The passenger is authenticated.
- **Expected behaviour:** Show upcoming, past, and cancelled bookings; allow filtering and pagination; show booking status, trip, segment, passengers, seats, fare, payment status, and ticket link; enforce ownership.
- **Alternative/error flows:** Another passenger's booking returns `404`; an expired session returns `401`; no bookings shows an empty state.
- **Acceptance criteria:**
  - `AC-BOOKING-004a`: A passenger can see only their own bookings.
  - `AC-BOOKING-004b`: Cross-owner access returns `404` and does not leak existence.
  - `AC-BOOKING-004c`: Status and payment information match the server records.
  - `AC-BOOKING-004d`: The list is responsive and accessible.
- **Related:** `BR-BOOKING-006`, `NFR-SECURITY-012`, `UC-004`.

#### FR-BOOKING-005 — Cancel booking — Should

- **Description:** Cancel an eligible confirmed booking and initiate a simulated refund.
- **Actor:** Passenger or Administrator.
- **Preconditions:** The booking is `CONFIRMED`; the cancellation cutoff has not passed; the trip has not departed; the policy allows cancellation.
- **Expected behaviour:** Validate eligibility; in a transaction, release seats, set the booking to `CANCELLED`, create a refund record per policy, invalidate the ticket, and audit the action.
- **Alternative/error flows:** After cutoff returns `409`; an already cancelled booking is idempotent or returns `409`; an uncaptured payment cancels the pending booking; an administrator override requires a reason.
- **Acceptance criteria:**
  - `AC-BOOKING-005a`: Cancellation releases the seats for the segment.
  - `AC-BOOKING-005b`: A refund record is created according to the approved policy.
  - `AC-BOOKING-005c`: The ticket becomes invalid after cancellation.
  - `AC-BOOKING-005d`: Repeated cancellation does not create a second refund.
- **Related:** `BR-BOOKING-007`, `BR-PAYMENT-008`, `FR-PAYMENT-005`, `OQ-004`, `OQ-005`, `UC-005`.

#### FR-PAYMENT-001 — Initiate sandbox payment — Must

- **Description:** Create a sandbox payment intent for a pending booking.
- **Actor:** Passenger.
- **Preconditions:** The booking is `PENDING_PAYMENT`; the hold is active; the amount is server-calculated.
- **Expected behaviour:** Create a payment intent with booking ID, amount in poisha, currency `BDT`, and an idempotency key; return a sandbox checkout URL or token; never accept amount or currency from the client.
- **Alternative/error flows:** Expired hold returns `409`; an already-paid booking returns its status; a duplicate idempotency key returns the same intent; sandbox unavailability returns `503`.
- **Acceptance criteria:**
  - `AC-PAYMENT-001a`: The payment amount and currency match the server booking total.
  - `AC-PAYMENT-001b`: No card data is collected or stored.
  - `AC-PAYMENT-001c`: Payment initiation is idempotent.
  - `AC-PAYMENT-001d`: Only the booking owner can initiate payment.
- **Related:** `BR-PAYMENT-001`, `BR-PAYMENT-002`, `OQ-011`, `UC-003`.

#### FR-PAYMENT-002 — Verify payment and webhook — Must

- **Description:** Verify sandbox payment events and confirm eligible bookings.
- **Actor:** Sandbox payment component or System.
- **Preconditions:** A signed webhook or a server-side payment-status check is available.
- **Expected behaviour:** Verify signature and timestamp; load the booking; validate amount, currency, and booking reference; process the event idempotently; confirm the booking and generate a ticket only when the hold is still valid.
- **Alternative/error flows:** Invalid signature returns `401` or `400`; unknown booking is rejected and logged; amount or currency mismatch goes to review; an expired hold goes to reconciliation; a duplicate event returns the prior outcome.
- **Acceptance criteria:**
  - `AC-PAYMENT-002a`: No booking is confirmed without verified payment.
  - `AC-PAYMENT-002b`: A replayed event does not create a second confirmation or ticket.
  - `AC-PAYMENT-002c`: Signature, amount, currency, and reference are checked.
  - `AC-PAYMENT-002d`: Logs contain no secrets or unnecessary passenger data.
- **Related:** `BR-PAYMENT-003`, `BR-PAYMENT-004`, `BR-PAYMENT-006`, `UC-003`, `UC-014`.

#### FR-PAYMENT-003 — Idempotent payment processing — Must

- **Description:** Process each sandbox payment event exactly once.
- **Actor:** System.
- **Preconditions:** A payment event is received.
- **Expected behaviour:** Enforce a unique constraint on provider and provider event ID; insert and process the event in a transaction; return the stored outcome for duplicates; ensure concurrent duplicates produce one winner.
- **Alternative/error flows:** Unique violation fetches the existing result; a retryable processing failure is retried; a poison event is marked for manual review.
- **Acceptance criteria:**
  - `AC-PAYMENT-003a`: One event produces at most one booking confirmation, ticket, and simulated charge.
  - `AC-PAYMENT-003b`: A duplicate event returns the same outcome.
  - `AC-PAYMENT-003c`: Concurrent duplicate delivery is safe.
  - `AC-PAYMENT-003d`: The event record is immutable and auditable.
- **Related:** `BR-PAYMENT-005`, `BR-PAYMENT-006`, `NFR-RELIABILITY-002`, `UC-014`.

#### FR-PAYMENT-004 — Late payment reconciliation — Must

- **Description:** Handle a successful payment that arrives after the hold or booking expires.
- **Actor:** System or Administrator.
- **Preconditions:** Payment success is verified after expiry.
- **Expected behaviour:** Record the event; attempt an atomic reacquisition of the same seats if inventory is still available; otherwise mark the booking `PAYMENT_REVIEW` and initiate a sandbox refund; never overwrite another booking.
- **Alternative/error flows:** Inventory unavailable triggers refund; reacquisition failure triggers review; duplicate events are idempotent; an administrator can resolve a review with an audited reason.
- **Acceptance criteria:**
  - `AC-PAYMENT-004a`: A late payment never double-allocates a seat.
  - `AC-PAYMENT-004b`: The payment is either confirmed against available inventory or refunded/reviewed.
  - `AC-PAYMENT-004c`: The outcome is visible to the passenger and administrator.
  - `AC-PAYMENT-004d`: The reconciliation action is audited.
- **Related:** `BR-PAYMENT-007`, `BR-RESERVATION-008`, `UC-014`.

#### FR-PAYMENT-005 — Sandbox refund — Should

- **Description:** Refund a captured sandbox payment according to policy.
- **Actor:** Administrator or System.
- **Preconditions:** A captured sandbox payment exists; a cancellation, trip cancellation, or late-payment review applies.
- **Expected behaviour:** Calculate the policy refund; create a refund record; invoke the sandbox refund; update payment and booking status; invalidate the ticket; audit the action.
- **Alternative/error flows:** An already-refunded payment returns its outcome; a partial refund follows policy; sandbox failure is retried or marked for manual review; no refund is allowed after the policy cutoff.
- **Acceptance criteria:**
  - `AC-PAYMENT-005a`: A refund never exceeds the captured amount.
  - `AC-PAYMENT-005b`: One payment has at most one successful refund.
  - `AC-PAYMENT-005c`: The refund is traceable to the booking and policy.
  - `AC-PAYMENT-005d`: No real money is moved.
- **Related:** `BR-PAYMENT-008`, `BR-BOOKING-007`, `OQ-005`, `UC-005`, `UC-011`.

#### FR-TICKET-001 — Generate digital ticket — Must

- **Description:** Generate a digital ticket for a confirmed booking.
- **Actor:** System.
- **Preconditions:** The booking is `CONFIRMED`.
- **Expected behaviour:** Create a ticket with PNR, passenger names, trip, segment, coach, seat, fare, issue time, status, and a signed verification token; assign a unique ticket number; store a snapshot of ticket data.
- **Alternative/error flows:** A non-confirmed booking is rejected; generation failure is retried; regeneration is idempotent.
- **Acceptance criteria:**
  - `AC-TICKET-001a`: Tickets exist only for confirmed bookings.
  - `AC-TICKET-001b`: The ticket contains only necessary passenger data.
  - `AC-TICKET-001c`: The verification token is signed and tamper-evident.
  - `AC-TICKET-001d`: Ticket status reflects later cancellation or trip status.
- **Related:** `BR-TICKET-001`, `BR-TICKET-002`, `BR-TICKET-005`, `UC-004`.

#### FR-TICKET-002 — View and download ticket — Must

- **Description:** View, print, or download the authenticated passenger's own ticket.
- **Actor:** Passenger.
- **Preconditions:** The passenger owns the booking and the booking is confirmed.
- **Expected behaviour:** Render a printable ticket with PNR, journey details, passenger and seat information, fare, disclaimer, and verification token; provide a print/download action.
- **Alternative/error flows:** Cancelled booking shows an invalid ticket state; another owner receives `404`; an expired session returns `401`.
- **Acceptance criteria:**
  - `AC-TICKET-002a`: Only the owner can view or download the ticket.
  - `AC-TICKET-002b`: The printable layout is accessible and legible.
  - `AC-TICKET-002c`: The ticket contains no secrets beyond the verification token.
  - `AC-TICKET-002d`: The download format follows the approved ticket decision.
- **Related:** `BR-TICKET-004`, `OQ-012`, `NFR-ACCESSIBILITY-001`, `UC-004`.

#### FR-TICKET-003 — Verify ticket — Should

- **Description:** Verify a ticket's authenticity and current status.
- **Actor:** Operator or Administrator.
- **Preconditions:** The actor is authenticated and authorised; a ticket token, PNR, or ticket number is supplied.
- **Expected behaviour:** Verify the signature; show valid or invalid status, trip, segment, passenger count, seat, and current booking status; avoid unnecessary personal data; log the verification.
- **Alternative/error flows:** Invalid signature shows invalid; cancelled ticket shows invalid with reason; wrong trip or date shows a warning; unknown ticket returns not found.
- **Acceptance criteria:**
  - `AC-TICKET-003a`: Tampered tokens are rejected.
  - `AC-TICKET-003b`: Cancelled or refunded tickets verify as invalid.
  - `AC-TICKET-003c`: Only authorised operators or administrators can verify.
  - `AC-TICKET-003d`: Verification is audited.
- **Related:** `BR-TICKET-002`, `BR-TICKET-003`, `BR-AUTH-004`, `UC-006`.

#### FR-DASH-001 — Passenger dashboard — Must

- **Description:** Provide a passenger home for bookings, holds, and tickets.
- **Actor:** Passenger.
- **Preconditions:** The passenger is authenticated.
- **Expected behaviour:** Show upcoming, past, and cancelled bookings; active holds with a countdown; ticket links; profile access; and a quick search entry point.
- **Alternative/error flows:** Empty state; data-load error with retry; expired session redirects to login.
- **Acceptance criteria:**
  - `AC-DASH-001a`: Only the passenger's own data is shown.
  - `AC-DASH-001b`: Statuses and hold expiry are accurate.
  - `AC-DASH-001c`: The dashboard is responsive and accessible.
  - `AC-DASH-001d`: Loading, empty, and error states are present.
- **Related:** `FR-BOOKING-004`, `FR-INVENTORY-004`, `UC-004`.

#### FR-DASH-002 — Operator dashboard — Should

- **Description:** Provide operational trip, occupancy, and manifest views.
- **Actor:** Operator or Administrator.
- **Preconditions:** The actor is authenticated with operational permission.
- **Expected behaviour:** Show trips by date and route, occupancy, a minimal passenger manifest, inventory overview, alerts, and actions to create, edit, or cancel trips.
- **Alternative/error flows:** No trips shows an empty state; unauthorised access returns `403`; scoped data only; destructive actions require confirmation.
- **Acceptance criteria:**
  - `AC-DASH-002a`: Operators see only operationally necessary data.
  - `AC-DASH-002b`: Operators cannot manage users or roles.
  - `AC-DASH-002c`: Operational actions are audited.
  - `AC-DASH-002d`: The dashboard is usable on mobile and desktop.
- **Related:** `FR-SCHEDULE-002`, `FR-TICKET-003`, `BR-AUTH-004`, `UC-009`.

#### FR-DASH-003 — Administrator dashboard — Should

- **Description:** Provide administrative oversight and exception handling.
- **Actor:** Administrator.
- **Preconditions:** The actor is an authenticated administrator.
- **Expected behaviour:** Show users and roles, audit events, payment reconciliation, policy configuration, system health, and operational reports.
- **Alternative/error flows:** Empty states; sensitive actions require confirmation; last-administrator protection; errors do not expose secrets.
- **Acceptance criteria:**
  - `AC-DASH-003a`: Only administrators can access the dashboard.
  - `AC-DASH-003b`: Sensitive actions are confirmed and audited.
  - `AC-DASH-003c`: Payment exceptions are visible and resolvable.
  - `AC-DASH-003d`: No secrets or unnecessary personal data are displayed.
- **Related:** `FR-AUTH-004`, `FR-ADMIN-001`, `FR-PAYMENT-004`, `UC-011`.

#### FR-ADMIN-001 — Audit log and configuration — Should

- **Description:** View and filter append-only audit records and manage system policies.
- **Actor:** Administrator.
- **Preconditions:** The actor is an administrator.
- **Expected behaviour:** Show audit events with actor, action, target, timestamp, outcome, and reason; allow filtering; configure hold duration, maximum seats, cancellation policy, and fare rules; audit every configuration change.
- **Alternative/error flows:** Invalid configuration returns `400`; audit records are immutable; export is deferred.
- **Acceptance criteria:**
  - `AC-ADMIN-001a`: Audit records are append-only and cannot be edited through the application.
  - `AC-ADMIN-001b`: Configuration changes take effect for new operations.
  - `AC-ADMIN-001c`: Every configuration change is audited.
  - `AC-ADMIN-001d`: Audit and configuration views expose no secrets.
- **Related:** `BR-DATA-005`, `BR-AUTH-006`, `UC-011`, `UC-012`.

---

## 4. Non-Functional Requirements

Targets marked **proposed** require approval in the MVP scope review. Verification
may be by automated test, load test, manual review, or checklist.

### 4.1 Performance

| ID | Requirement | Target / verification | Priority |
| --- | --- | --- | --- |
| `NFR-PERFORMANCE-001` | Journey search responds quickly at target load | P95 ≤ 1.5 s, P99 ≤ 3 s with 100 concurrent users; load test | Must |
| `NFR-PERFORMANCE-002` | Availability and seat-map reads are responsive | P95 ≤ 1.0 s; API timing test | Must |
| `NFR-PERFORMANCE-003` | Hold and booking APIs are responsive | P95 ≤ 2.0 s excluding sandbox provider; API timing test | Must |
| `NFR-PERFORMANCE-004` | Core pages meet mobile web-vitals targets | LCP ≤ 2.5 s and CLS ≤ 0.1 on a defined mobile 4G profile; Lighthouse | Should |
| `NFR-PERFORMANCE-005` | Critical queries are indexed and avoid N+1 access | Query review and EXPLAIN checks for search, availability, and booking | Must |

### 4.2 Scalability and reliability

| ID | Requirement | Target / verification | Priority |
| --- | --- | --- | --- |
| `NFR-SCALABILITY-001` | Support the demo target dataset and load | 100 concurrent users, 50 concurrent hold attempts, 1,000 trips, 100,000 allocations; load test | Should |
| `NFR-SCALABILITY-002` | API can scale horizontally without shared in-memory state | Stateless API; database constraints remain authoritative | Must |
| `NFR-AVAILABILITY-001` | Demo availability target | 99.5% monthly, excluding documented free-tier cold starts; monitoring review | Should |
| `NFR-RELIABILITY-001` | No double allocation under concurrency | Zero overlapping active allocations in concurrency tests | Must |
| `NFR-RELIABILITY-002` | Payment replay cannot duplicate outcomes | One confirmation, ticket, and simulated charge per event; replay tests | Must |
| `NFR-RELIABILITY-003` | Dependency failures are handled safely | Bounded retries, timeouts, safe errors, no partial writes; failure-injection tests | Must |
| `NFR-RECOVERY-001` | Database recovery is defined | Proposed RPO ≤ 24 h, RTO ≤ 8 h; restore drill | Should |

### 4.3 Security

| ID | Requirement | Target / verification | Priority |
| --- | --- | --- | --- |
| `NFR-SECURITY-001` | Address common web risks | OWASP Top 10 review with documented mitigations | Must |
| `NFR-SECURITY-002` | Every protected endpoint enforces authentication and authorization | 100% endpoint inventory and tests | Must |
| `NFR-SECURITY-003` | Secrets are never committed or exposed | `.env` ignored; secret scan; configuration review | Must |
| `NFR-SECURITY-004` | All external input is validated | Strict schemas; unknown fields rejected; validation tests | Must |
| `NFR-SECURITY-005` | Sessions and state-changing requests are protected | Secure cookies, expiry, revocation, CSRF or strict origin checks | Must |
| `NFR-SECURITY-006` | Abuse-prone endpoints are rate-limited | Auth, search, hold, booking, payment, and verification limits; `429` tests | Must |
| `NFR-SECURITY-007` | Payment webhooks are verified and idempotent | Signature, timestamp, amount, currency, reference, and event uniqueness | Must |
| `NFR-SECURITY-008` | No real card data is collected or stored | Code and schema review; sandbox only | Must |
| `NFR-SECURITY-009` | Logs redact secrets and unnecessary personal data | Log review; redaction tests | Must |
| `NFR-SECURITY-010` | Dependencies are reviewed and audited | Minimal dependencies; available audit tooling; documented findings | Should |
| `NFR-SECURITY-011` | Security headers are applied | Helmet/CSP configuration review | Should |
| `NFR-SECURITY-012` | Object ownership prevents IDOR | Cross-owner tests for bookings, tickets, payments, and profiles | Must |
| `NFR-SECURITY-013` | Errors do not leak internals | Safe error contract; stack traces only in server logs | Must |

### 4.4 Privacy

| ID | Requirement | Target / verification | Priority |
| --- | --- | --- | --- |
| `NFR-PRIVACY-001` | Collect only necessary passenger data | Data inventory and schema review; no NID, passport, or card data | Must |
| `NFR-PRIVACY-002` | Retention and deletion are defined | Policy approved before production-like use; deletion procedure | Should |
| `NFR-PRIVACY-003` | Only synthetic data is used | Seed and test-data review | Must |
| `NFR-PRIVACY-004` | Personal data is excluded from logs and analytics | Log review; no third-party telemetry by default | Must |

### 4.5 Accessibility

| ID | Requirement | Target / verification | Priority |
| --- | --- | --- | --- |
| `NFR-ACCESSIBILITY-001` | Critical flows meet WCAG 2.2 AA | Manual checklist plus automated checks where approved | Must |
| `NFR-ACCESSIBILITY-002` | All interactive flows are keyboard operable | Keyboard-only walkthrough of search, seat selection, checkout, and verification | Must |
| `NFR-ACCESSIBILITY-003` | Seat selection has a non-visual alternative | Accessible list/table view with equivalent seat states and actions | Must |
| `NFR-ACCESSIBILITY-004` | Contrast and touch targets are sufficient | WCAG contrast checks; minimum touch target review | Must |
| `NFR-ACCESSIBILITY-005` | Motion respects user preference | `prefers-reduced-motion` review | Should |
| `NFR-ACCESSIBILITY-006` | Errors are identified and announced | Field-level errors, focus management, and screen-reader review | Must |

### 4.6 Usability and compatibility

| ID | Requirement | Target / verification | Priority |
| --- | --- | --- | --- |
| `NFR-USABILITY-001` | Mobile-first responsive design | Usable from 320 px; manual device review | Must |
| `NFR-USABILITY-002` | Core booking flow is concise | Search → select → passengers → pay → ticket in no more than five primary steps | Should |
| `NFR-USABILITY-003` | Meaningful loading, empty, success, and error states | UI review for every critical screen | Must |
| `NFR-USABILITY-004` | Consistent design language | Shared tokens and components; design review | Must |
| `NFR-COMPATIBILITY-001` | Supported browsers | Latest two major versions of Chrome, Edge, Firefox, and Safari | Should |
| `NFR-COMPATIBILITY-002` | Responsive across common viewports | 320 px to 1440 px and above; visual review | Must |

### 4.7 Maintainability and testability

| ID | Requirement | Target / verification | Priority |
| --- | --- | --- | --- |
| `NFR-MAINTAINABILITY-001` | Strict TypeScript and linting | `strict: true`; lint and type-check pass in CI | Must |
| `NFR-MAINTAINABILITY-002` | Modular monolith boundaries are respected | Module dependency review | Must |
| `NFR-MAINTAINABILITY-003` | Significant decisions and behaviour are documented | ADRs and documentation updates in the same task | Must |
| `NFR-MAINTAINABILITY-004` | Database changes use reviewed migrations | Prisma migrations committed; no `db push` in shared environments | Must |
| `NFR-TESTABILITY-001` | Unit, integration, and end-to-end tests exist | Critical flows covered by Vitest, Supertest, and Playwright | Must |
| `NFR-TESTABILITY-002` | Concurrency and constraints are tested on real PostgreSQL | No mocked database for overlap and transaction tests | Must |
| `NFR-TESTABILITY-003` | Tests are deterministic and traceable | Controlled time, isolated data, requirement links | Must |

### 4.8 Observability, localization, and legal

| ID | Requirement | Target / verification | Priority |
| --- | --- | --- | --- |
| `NFR-OBSERVABILITY-001` | Structured logs include request IDs | Log review; correlation across API errors | Should |
| `NFR-OBSERVABILITY-002` | Privileged and security-relevant actions are audited | Append-only audit records; review | Must |
| `NFR-OBSERVABILITY-003` | Health and readiness are observable without secrets | Health endpoint and safe status response | Should |
| `NFR-LOCALIZATION-001` | English MVP; Bengali can be added later | Externalised user-facing strings; no hardcoded locale assumptions | Should |
| `NFR-LOCALIZATION-002` | BDT, `Asia/Dhaka`, and UTF-8 are handled consistently | Money, timezone, and encoding tests | Must |
| `NFR-LEGAL-001` | Simulation disclaimer is visible | Public pages, checkout, and ticket review | Must |
| `NFR-LEGAL-002` | No official branding or real payment claims | Branding and content review | Must |

---

## 5. Business Rules

Business rules are invariants. Application checks are for user experience; the
database and server-side domain logic are the final authority.

### 5.1 Reservation and inventory

| ID | Rule | Verification |
| --- | --- | --- |
| `BR-RESERVATION-001` | A train is reusable master data; inventory and bookings always reference a dated trip. | Schema review; trip tests |
| `BR-RESERVATION-002` | A segment is a half-open stop interval `[originStopSequence, destinationStopSequence)` with origin before destination. | Unit tests for valid and invalid segments |
| `BR-RESERVATION-003` | Two allocations overlap when `existing.origin < requested.destination && requested.origin < existing.destination`; overlapping allocations for the same trip and seat are forbidden. | Concurrency and overlap tests |
| `BR-RESERVATION-004` | A PostgreSQL exclusion constraint over trip, seat, and stop range, restricted to `HELD` and `CONFIRMED` allocations, is the final overlap authority. | Migration review; constraint tests |
| `BR-RESERVATION-005` | Hold and booking writes are atomic; a partial seat set is never persisted. | Transaction failure tests |
| `BR-RESERVATION-006` | One seat may have at most one active allocation for a given trip and overlapping segment. | Constraint and concurrency tests |
| `BR-RESERVATION-007` | Holds expire after a server-controlled duration; the proposed default is 10 minutes. | Fake-time tests; configuration review |
| `BR-RESERVATION-008` | Expired holds release their seats and must not block new inventory, even before a sweeper runs. | Expiry and lazy-cleanup tests |
| `BR-RESERVATION-009` | A booking may hold at most a configured number of seats; the proposed default is six. | Boundary tests |
| `BR-RESERVATION-010` | Allocation states `HELD`, `CONFIRMED`, and `RELEASED` are separate from booking states. | State-machine review |
| `BR-RESERVATION-011` | Adjacent segments may reuse the same seat; the same seat on different trips is independent. | Overlap and adjacency tests |
| `BR-RESERVATION-012` | Availability is advisory until a hold is created; hold creation revalidates inventory and no overbooking is permitted. | Race and revalidation tests |

### 5.2 Booking

| ID | Rule | Verification |
| --- | --- | --- |
| `BR-BOOKING-001` | A booking references one trip, one segment, its passengers, allocated seats, and a fare snapshot. | Schema and booking tests |
| `BR-BOOKING-002` | PNRs are unique, random, non-sequential, and contain no personal data. | Uniqueness and format tests |
| `BR-BOOKING-003` | Booking states follow `PENDING_PAYMENT → CONFIRMED/EXPIRED/CANCELLED`, `CONFIRMED → CANCELLED/COMPLETED`, and `EXPIRED → PAYMENT_REVIEW → REFUNDED/CONFIRMED`. | State-machine tests |
| `BR-BOOKING-004` | Only the server may transition a booking. | API and authorization tests |
| `BR-BOOKING-005` | The fare snapshot is immutable after booking creation. | Fare-change regression test |
| `BR-BOOKING-006` | A passenger may access only their own bookings, tickets, and payments; cross-owner requests return `404`. | IDOR tests |
| `BR-BOOKING-007` | Confirmed bookings are not hard-deleted; cancellation preserves the record and audit trail. | Deletion and audit tests |
| `BR-BOOKING-008` | One hold produces at most one booking; booking creation accepts an idempotency key. | Replay and concurrency tests |
| `BR-BOOKING-009` | Passenger data is minimised; national ID, passport, and card data are not collected. | Schema and UI review |
| `BR-BOOKING-010` | Booking sales stop 30 minutes before departure; this is a proposed simulated rule. | Cutoff tests; `OQ-003` |
| `BR-BOOKING-011` | Booking modification and partial cancellation are out of scope for the MVP. | Scope review |

### 5.3 Payment

| ID | Rule | Verification |
| --- | --- | --- |
| `BR-PAYMENT-001` | Only a sandbox payment component is used; no live keys, real money, or card data. | Configuration and code review |
| `BR-PAYMENT-002` | The server calculates the amount and currency; client-supplied prices are ignored. | Tampering tests |
| `BR-PAYMENT-003` | A booking is confirmed only after backend payment verification. | Forged-success tests |
| `BR-PAYMENT-004` | Signature, timestamp, amount, currency, and booking reference are verified. | Webhook validation tests |
| `BR-PAYMENT-005` | Payment events are idempotent using a unique provider event ID. | Duplicate and concurrent tests |
| `BR-PAYMENT-006` | A duplicate event returns the prior outcome and cannot create another booking, ticket, or charge. | Replay tests |
| `BR-PAYMENT-007` | A late payment after expiry is reconciled: rebook atomically if inventory is available, otherwise refund or mark for review; it never overwrites another booking. | Late-payment tests |
| `BR-PAYMENT-008` | Refunds apply only to the original sandbox payment and never exceed the captured amount. | Refund boundary tests |
| `BR-PAYMENT-009` | Client-reported payment status is never trusted. | API tampering tests |
| `BR-PAYMENT-010` | Payment events are immutable and auditable. | Audit review |

### 5.4 Authentication, roles, and ownership

| ID | Rule | Verification |
| --- | --- | --- |
| `BR-AUTH-001` | Public registration creates passenger accounts only. | Registration tests |
| `BR-AUTH-002` | Roles and permissions are read from trusted server-side state. | Role-tampering tests |
| `BR-AUTH-003` | Privileged accounts are provisioned only by an administrator; the last administrator is protected. | Admin tests |
| `BR-AUTH-004` | Authorization is deny-by-default and checked on every protected endpoint. | Endpoint inventory and tests |
| `BR-AUTH-005` | Object ownership is enforced independently of role; unauthorised access returns `404`. | IDOR tests |
| `BR-AUTH-006` | Role changes are audited and take effect immediately. | Audit and session tests |
| `BR-AUTH-007` | Administrator accounts are not used for passenger bookings. | Policy review |
| `BR-AUTH-008` | Sessions are revocable and use secure cookies. | Session tests |

### 5.5 Scheduling

| ID | Rule | Verification |
| --- | --- | --- |
| `BR-SCHEDULE-001` | Service dates use `Asia/Dhaka`; instants are stored in UTC. | Timezone tests |
| `BR-SCHEDULE-002` | Stops have strictly increasing sequence numbers; overnight journeys use explicit day offsets. | Route validation tests |
| `BR-SCHEDULE-003` | A train has at most one trip per service date in the MVP. | Uniqueness test |
| `BR-SCHEDULE-004` | Publishing a trip snapshots its route, coaches, seats, and fares. | Snapshot tests |
| `BR-SCHEDULE-005` | No booking is accepted for a cancelled, departed, completed, or past trip. | Cutoff tests |
| `BR-SCHEDULE-006` | Trip cancellation blocks sales, flags bookings, and starts the simulated refund workflow. | Cancellation tests |
| `BR-SCHEDULE-007` | Schedule changes after sales require revalidation and passenger-visible status; no silent changes. | Change tests |
| `BR-SCHEDULE-008` | The proposed booking horizon is 60 days and the proposed sales cutoff is 30 minutes before departure. | Configuration review; `OQ-003` |

### 5.6 Tickets

| ID | Rule | Verification |
| --- | --- | --- |
| `BR-TICKET-001` | A ticket exists only for a confirmed booking. | Generation tests |
| `BR-TICKET-002` | The verification token is signed, tamper-evident, and contains no unnecessary personal data. | Tamper tests |
| `BR-TICKET-003` | A ticket is invalid after cancellation, refund, or trip cancellation. | Status tests |
| `BR-TICKET-004` | Only the owner may download a ticket; operators and administrators may verify it. | Authorization tests |
| `BR-TICKET-005` | The ticket stores an issue-time snapshot and derives current validity from booking and trip status. | Snapshot/status tests |

### 5.7 Catalog and data

| ID | Rule | Verification |
| --- | --- | --- |
| `BR-CATALOG-001` | Station codes are unique. | Uniqueness test |
| `BR-CATALOG-002` | Train numbers are unique. | Uniqueness test |
| `BR-CATALOG-003` | A route has at least two stops with strictly increasing sequence numbers. | Validation tests |
| `BR-CATALOG-004` | Seat labels are unique within a coach. | Uniqueness test |
| `BR-CATALOG-005` | Referenced master records are deactivated, not hard-deleted. | Deletion tests |
| `BR-CATALOG-006` | Fare and policy rules are versioned and audited. | Versioning tests |
| `BR-DATA-001` | Instants are stored in UTC and displayed in `Asia/Dhaka`. | Timezone tests |
| `BR-DATA-002` | Money is stored as integer poisha with currency `BDT`; floating-point money is forbidden. | Schema review |
| `BR-DATA-003` | Development, test, and demo data are synthetic. | Data review |
| `BR-DATA-004` | Logs contain no secrets and no unnecessary personal data. | Log review |
| `BR-DATA-005` | Audit records are append-only. | Audit tests |

---

## 6. Domain Requirements

### 6.1 Authentication requirements

Authentication is email and password through Better Auth. Authorization is
enforced in the application and is not delegated to the UI.

| Policy | Requirement | Trace |
| --- | --- | --- |
| Credential | Email and password only for MVP; optional Google OAuth is deferred | `FR-AUTH-001`, `FR-AUTH-002` |
| Password | Proposed minimum 12 characters and maximum 128; no forced composition rules; reject common or breached passwords where supported | `OQ-013` |
| Session | Secure, `HttpOnly`, appropriate `SameSite`; proposed 7-day absolute lifetime with revocation | `NFR-SECURITY-005` |
| Logout | Revokes the server session and clears the cookie | `FR-AUTH-002` |
| Reset | Single-use, hashed, short-lived token; proposed 30-minute lifetime | `FR-AUTH-003`, `OQ-010` |
| Verification | Email verification is deferred until an email provider is approved | `OQ-010` |
| Throttling | Login, registration, reset, hold, booking, and payment are rate-limited | `NFR-SECURITY-006` |
| Role binding | Roles are read from the database on every authorization decision | `BR-AUTH-002` |
| Privileged accounts | Created or promoted only by an administrator; last administrator protected | `FR-AUTH-004`, `BR-AUTH-003` |
| MFA | Out of scope for MVP | `OQ-014` |
| OAuth | Optional Google OAuth in a later milestone | `OQ-014` |

### 6.2 Train and station management requirements

- Stations have a unique code, display name, district or division, and active
  status.
- Trains have a unique number, name, type, operator, active status, and route.
- Coaches have a code, travel class, capacity, seat layout, and accessible-seat
  flags.
- Seats have labels unique within a coach.
- Routes have at least two ordered stops with increasing sequence numbers.
- Stop timings include arrival and departure offsets and an explicit day offset
  for overnight journeys.
- Referenced records are deactivated, not hard-deleted.
- Published trips snapshot their route, coach, seat, and fare configuration.
- Master-data changes are audited.

### 6.3 Route and trip scheduling requirements

**Trip statuses:** `DRAFT`, `PUBLISHED`, `DEPARTED`, `COMPLETED`, `CANCELLED`.

| From | To | Condition |
| --- | --- | --- |
| `DRAFT` | `PUBLISHED` | Route, coach, seat, and fare configuration valid |
| `PUBLISHED` | `DEPARTED` | Operational time reached |
| `PUBLISHED` | `CANCELLED` | Authorised cancellation with reason |
| `DEPARTED` | `COMPLETED` | Journey finished |
| `DEPARTED` | `CANCELLED` | Exceptional administrator action only |

- Service dates use `Asia/Dhaka`; stored instants use UTC.
- A train has at most one trip per service date in the MVP.
- The proposed booking horizon is 60 days (`OQ-003`).
- The proposed sales cutoff is 30 minutes before departure (`OQ-003`).
- Cancellation blocks new sales and starts refund handling for affected bookings.
- Schedule changes after sales require revalidation and visible passenger status.
- No booking is accepted for a cancelled, departed, completed, or past trip.

### 6.4 Search and filtering requirements

**Inputs:** origin station, destination station, service date, optional class.

**Outputs:** train identity, departure and arrival, duration, classes, server-calculated
fare range, segment availability summary, and trip status.

**Filters:** class, departure window, availability, train type.

**Sorting:** departure time, duration, and fare. All sort and filter fields are
allowlisted.

**Rules:**

- Origin and destination must be active and distinct.
- The date must be valid and not in the past.
- Both stops must exist on the trip route in the correct order.
- Cancelled trips are excluded.
- Results are paginated with a bounded page size.
- Availability is advisory and revalidated when a hold is created.
- Search responses contain no passenger or payment data.

### 6.5 Seat selection and reservation requirements

**Segment model:** a segment is `[originStopSequence, destinationStopSequence)`.

**Overlap rule:** for the same trip and seat, an existing allocation overlaps a
requested allocation when:

```text
existing.originStopSequence < requested.destinationStopSequence
AND requested.originStopSequence < existing.destinationStopSequence
```

**Example:** with stops `1..6`, `[1,4)` and `[2,5)` overlap; `[1,2)` and `[2,3)`
do not.

**Database enforcement:** a PostgreSQL exclusion constraint over
`(trip_id, seat_id, int4range(origin_stop_sequence, destination_stop_sequence, '[)'))`
with `btree_gist`, restricted to active allocations:

```sql
ALTER TABLE seat_allocations
  ADD CONSTRAINT seat_allocations_no_overlap
  EXCLUDE USING gist (
    trip_id WITH =,
    seat_id WITH =,
    int4range(origin_stop_sequence, destination_stop_sequence, '[)') WITH &&
  )
  WHERE (status IN ('HELD', 'CONFIRMED'));
```

The `WHERE` predicate is required. Without it, `RELEASED` allocations would
continue to satisfy the constraint and permanently block reuse of the seat for
any overlapping segment.

The predicate alone is **not sufficient**, because an expired-but-unswept
`HELD` row still matches it. Every hold and booking write must therefore
release stale allocations for the requested stop range in the same transaction,
before inserting:

```sql
UPDATE seat_allocations
   SET status = 'RELEASED'
 WHERE trip_id = $1
   AND seat_id = ANY($2)
   AND status = 'HELD'
   AND expires_at <= now()
   AND int4range(origin_stop_sequence, destination_stop_sequence, '[)')
       && int4range($3, $4, '[)');
```

The periodic sweeper is a backstop, not the primary mechanism. Released rows are
retained as history and must never be hard-deleted. Prisma cannot express
exclusion constraints in `schema.prisma`; this requires a reviewed raw SQL
migration. Extension availability on Neon must be verified before implementation.

**Hold lifecycle:**

1. Passenger selects a segment and seats.
2. Server revalidates trip, segment, availability, limits, and fare.
3. Transaction creates `HELD` allocations with a server expiry.
4. Passenger completes passenger details and payment.
5. Verified payment converts the hold to `CONFIRMED`.
6. Expiry or cancellation releases the seats.

**Rules:**

- Holds are owned by the creating passenger.
- Expiry is server-controlled; proposed default 10 minutes (`OQ-001`).
- Maximum seats per booking is proposed as six (`OQ-002`).
- Expired holds must not block inventory, even before a sweeper runs.
- Adjacent segments may reuse a seat; different trips are independent.
- No overbooking is permitted.
- Seat maps must provide an accessible list alternative.
- Accessible seats are flagged; no gender-based quota is assumed (`OQ-015`).
- The client cannot extend a hold or alter the fare.

### 6.6 Booking and payment requirements

**Booking state machine:**

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT
    PENDING_PAYMENT --> CONFIRMED: verified payment
    PENDING_PAYMENT --> EXPIRED: hold expires
    PENDING_PAYMENT --> CANCELLED: passenger cancels
    CONFIRMED --> CANCELLED: policy allows
    CONFIRMED --> COMPLETED: journey completed
    EXPIRED --> PAYMENT_REVIEW: late payment
    PAYMENT_REVIEW --> REFUNDED: sandbox refund
    PAYMENT_REVIEW --> CONFIRMED: reacquired inventory
```

**Flow:**

1. Create booking from an active hold with passenger details.
2. Generate a unique PNR and store a fare snapshot.
3. Initiate a sandbox payment for the server-calculated amount.
4. Receive a signed sandbox event.
5. Verify signature, timestamp, amount, currency, and booking reference.
6. Process the event idempotently.
7. Confirm the booking and generate the ticket, or reconcile a failure.

**Rules:**

- The client never supplies the payable amount, currency, role, ownership, or
  payment status.
- A booking is not confirmed by a frontend redirect alone.
- Duplicate events return the prior outcome.
- A late payment is rebooked only if inventory is still available; otherwise it
  is refunded or marked for review.
- Payment events are immutable and auditable.
- No card data is stored.
- PNRs are random, non-sequential, unique, and separate from internal IDs.

### 6.7 Ticket generation and verification requirements

- A ticket is generated only for a `CONFIRMED` booking.
- Ticket content: PNR, passenger names, trip, segment, coach, seat, fare, issue
  time, current validity, disclaimer, and signed verification token.
- The verification token is signed and tamper-evident; it contains no unnecessary
  personal data.
- A ticket is invalid after cancellation, refund, or trip cancellation.
- Only the owner may download a ticket.
- Operators and administrators may verify a ticket and see only the operational
  data needed.
- Verification is online-only in the MVP.
- Printable HTML is the proposed MVP format; PDF generation is deferred pending
  dependency approval (`OQ-012`).

### 6.8 Cancellation and refund requirements

The following is a **simulated policy** and requires approval (`OQ-004`, `OQ-005`).

| Time before departure | Proposed refund |
| --- | --- |
| More than 24 hours | 100% of fare |
| 2 to 24 hours | 50% of fare |
| Less than 2 hours | 0% |
| After departure | Not cancellable |

**Rules:**

- Cancellation releases the seats for the segment.
- Cancellation creates a refund record and invalidates the ticket.
- Refunds apply only to the original sandbox payment.
- A refund never exceeds the captured amount.
- Repeated cancellation is idempotent and cannot create a second refund.
- Trip cancellation refunds affected confirmed bookings at 100%, subject to
  administrator approval where required.
- An administrator override requires a reason and an audit record.
- No real money is moved.

### 6.9 Dashboard requirements

| Dashboard | Required content | Required actions | Data scope |
| --- | --- | --- | --- |
| Passenger | Upcoming, past, and cancelled bookings; active holds with countdown; ticket links; profile; quick search | View booking, view/download ticket, cancel eligible booking, release hold | Own records only |
| Operator | Trips by date and route; occupancy; minimal manifest; inventory overview; alerts | Create, edit, publish, or cancel trip; verify ticket | Operational scope, minimal PII |
| Administrator | Users and roles; audit; payment reconciliation; policy configuration; health; reports | Manage users/roles, resolve payment exceptions, configure policies, view audit | Full oversight, audited |

All dashboards require loading, empty, success, and error states, responsive
layouts, and accessible controls.

---

## 7. Accessibility Requirements

- Target **WCAG 2.2 Level AA** for critical passenger and operator flows.
- All interactive controls are keyboard operable with a visible focus indicator.
- Every form control has a programmatic label, instructions, and accessible error
  association.
- Errors are announced and focus moves to the first invalid field.
- Colour is never the only indicator of seat state, status, or error.
- Text and UI components meet contrast requirements.
- Touch targets are large enough for mobile use.
- Layouts reflow from 320 px without horizontal scrolling for primary content.
- The seat map has an equivalent list/table view with the same seat states and
  actions.
- Hold countdowns are communicated as text, not only visually, and expiry is
  announced.
- Motion respects `prefers-reduced-motion`.
- Tables have headers and captions where appropriate.
- Page language is declared; the structure is ready for Bengali localisation.
- Automated checks supplement, but do not replace, manual keyboard and
  screen-reader review.

Trace: `NFR-ACCESSIBILITY-001`–`NFR-ACCESSIBILITY-006`, `FR-INVENTORY-002`,
`FR-BOOKING-002`, `FR-TICKET-002`.

---

## 8. Security and Privacy Requirements

### 8.1 Threat and control summary

| Threat | Required control | Trace |
| --- | --- | --- |
| Account takeover | Secure password handling, throttling, session revocation, optional verification | `NFR-SECURITY-005`, `NFR-SECURITY-006` |
| Role escalation | Server-side role checks; public registration passenger-only; last-admin protection | `BR-AUTH-001`–`BR-AUTH-003` |
| IDOR / cross-owner access | Object ownership checks; `404` for unauthorised resources | `BR-AUTH-005`, `NFR-SECURITY-012` |
| Payment forgery | Backend verification; signed webhooks; amount and currency checks | `BR-PAYMENT-003`, `BR-PAYMENT-004` |
| Replay / duplicate events | Unique provider event ID; idempotent processing | `BR-PAYMENT-005`, `BR-PAYMENT-006` |
| Double booking | Transactional writes; PostgreSQL exclusion constraint; concurrency tests | `BR-RESERVATION-003`–`BR-RESERVATION-006` |
| Price tampering | Server-calculated fares; client values ignored | `BR-PAYMENT-002`, `BR-BOOKING-005` |
| Injection | Strict validation; Prisma parameterisation; reviewed raw SQL | `NFR-SECURITY-004`, `NFR-SECURITY-001` |
| XSS | Framework escaping; no unsafe HTML; CSP | `NFR-SECURITY-011` |
| CSRF | Secure cookies; CSRF protection or strict origin checks | `NFR-SECURITY-005` |
| Secret leakage | Environment-only secrets; redacted logs; no client secrets | `NFR-SECURITY-003`, `NFR-SECURITY-009` |
| Enumeration | Generic auth responses; `404` for hidden resources | `BR-AUTH-005` |
| Denial of service | Rate limits, body-size limits, bounded queries | `NFR-SECURITY-006` |
| PII exposure | Data minimisation; operational need-to-know; no PII in logs | `NFR-PRIVACY-001`, `NFR-PRIVACY-004` |

### 8.2 Security rules

- Secrets live only in environment variables or the deployment secret store.
- `.env` files are ignored; `.env.example` contains empty placeholders.
- Every protected endpoint validates authentication, permission, and ownership.
- Inputs are validated with strict schemas; unknown fields are rejected.
- Cookies are `HttpOnly`, `Secure` in production, and use an appropriate
  `SameSite` policy.
- CORS uses an explicit allowlist; credentials are never combined with `*`.
- Auth, search, hold, booking, payment, and verification endpoints are
  rate-limited.
- Payment webhooks are signed, timestamp-checked, amount-checked, and idempotent.
- No card data, national ID, or passport data is collected.
- Error responses do not expose stack traces, SQL errors, or secrets.
- Privileged actions and payment exceptions are audited.
- Dependencies are minimal and reviewed; available audits are run.

### 8.3 Privacy rules

- Collect only the data needed for a booking and ticket.
- Use synthetic passenger data in development, tests, and demos.
- Do not log passenger names, contact details, tokens, or payment payloads.
- Define retention and account-deletion behaviour before production-like use
  (`OQ-018`).
- Show the simulation disclaimer on public pages, checkout, and tickets.
- Do not use third-party analytics or telemetry by default.

Trace: `NFR-SECURITY-001`–`NFR-SECURITY-013`, `NFR-PRIVACY-001`–`NFR-PRIVACY-004`,
`BR-AUTH-*`, `BR-PAYMENT-*`.

---

## 9. Acceptance Criteria

Release-level criteria supplement the acceptance criteria attached to each
functional requirement.

| ID | Criterion |
| --- | --- |
| `AC-MVP-001` | A passenger can search a valid journey, hold seats, create a booking, complete a sandbox payment, and view a confirmed ticket. |
| `AC-MVP-002` | Concurrent requests for the same seat and overlapping segment produce exactly one successful allocation and clear conflicts for the others. |
| `AC-MVP-003` | The same seat can be allocated to adjacent non-overlapping segments, and the overlap rule is enforced by the database. |
| `AC-MVP-004` | An expired hold releases its seats and no longer blocks availability. |
| `AC-MVP-005` | A tampered client price, currency, role, ownership field, or payment status does not change server behaviour. |
| `AC-MVP-006` | A duplicate payment event does not create a second booking, ticket, or simulated charge. |
| `AC-MVP-007` | A payment arriving after expiry is rebooked only if inventory remains, otherwise refunded or placed in review without double allocation. |
| `AC-MVP-008` | A passenger cannot read, cancel, or download another passenger's booking or ticket; the response is `404`. |
| `AC-MVP-009` | A passenger cannot perform operator or administrator actions, including role changes, fare configuration, and audit access. |
| `AC-MVP-010` | Public registration cannot create a privileged account, and the last administrator cannot be removed. |
| `AC-MVP-011` | A valid ticket verifies successfully; a tampered, cancelled, or refunded ticket verifies as invalid. |
| `AC-MVP-012` | Cancellation follows the approved cutoff and refund policy, releases seats, invalidates the ticket, and creates at most one refund. |
| `AC-MVP-013` | Critical flows pass the WCAG 2.2 AA checklist, including keyboard-only seat selection and accessible error messages. |
| `AC-MVP-014` | No secret, real credential, card number, or unnecessary personal data appears in the repository, client bundle, or logs. |
| `AC-MVP-015` | Critical screens have responsive layouts and meaningful loading, empty, success, and error states. |

---

## 10. Traceability

| Area | Functional requirements | Use cases | Release criteria |
| --- | --- | --- | --- |
| Authentication and roles | `FR-AUTH-001`–`FR-AUTH-005` | `UC-010`, `UC-013` | `AC-MVP-009`, `AC-MVP-010` |
| Catalog and scheduling | `FR-CATALOG-001`–`FR-CATALOG-005`, `FR-SCHEDULE-001`–`FR-SCHEDULE-003` | `UC-007`, `UC-008`, `UC-012` | `AC-MVP-001`, `AC-MVP-015` |
| Search | `FR-SEARCH-001`–`FR-SEARCH-003` | `UC-001` | `AC-MVP-001`, `AC-MVP-015` |
| Inventory and holds | `FR-INVENTORY-001`–`FR-INVENTORY-005` | `UC-002` | `AC-MVP-002`–`AC-MVP-004` |
| Booking | `FR-BOOKING-001`–`FR-BOOKING-005` | `UC-003`, `UC-004`, `UC-005` | `AC-MVP-001`, `AC-MVP-005`, `AC-MVP-008` |
| Payment | `FR-PAYMENT-001`–`FR-PAYMENT-005` | `UC-003`, `UC-005`, `UC-014` | `AC-MVP-006`, `AC-MVP-007` |
| Ticket | `FR-TICKET-001`–`FR-TICKET-003` | `UC-004`, `UC-006` | `AC-MVP-011` |
| Dashboards | `FR-DASH-001`–`FR-DASH-003` | `UC-004`, `UC-009`, `UC-011` | `AC-MVP-015` |
| Administration | `FR-ADMIN-001` | `UC-010`, `UC-011`, `UC-012` | `AC-MVP-009`, `AC-MVP-010` |

Detailed user-story and acceptance traceability is maintained in
[`04-use-cases-and-user-stories.md`](04-use-cases-and-user-stories.md).

---

## 11. Assumptions, Dependencies, Risks, and Open Questions

### 11.1 Assumptions

| ID | Assumption | Impact if false |
| --- | --- | --- |
| `ASM-001` | One simulated railway operator is sufficient for the MVP. | Multi-operator scoping and permissions expand. |
| `ASM-002` | Seats are assigned, not coach-level quotas. | Reservation model and constraint design change. |
| `ASM-003` | BDT is the only currency. | Money, formatting, and payment flows expand. |
| `ASM-004` | English is the only MVP language. | Localisation work increases. |
| `ASM-005` | All data is synthetic. | Privacy and legal requirements change. |
| `ASM-006` | Payment is an internal sandbox. | Provider integration, secrets, and webhook work expand. |
| `ASM-007` | Printable HTML is the MVP ticket format. | PDF dependency and rendering work increase. |
| `ASM-008` | Email verification is not required for MVP. | Email provider and account-flow work increase. |
| `ASM-009` | An administrator seeds stations, trains, routes, and trips. | Operator onboarding and bulk import are required. |
| `ASM-010` | Users have modern browsers and internet access. | Compatibility and offline work increase. |
| `ASM-011` | One trip per train per service date is sufficient. | Scheduling and uniqueness rules change. |
| `ASM-012` | No gender-based quota is required. | Seat allocation and policy complexity increase. |
| `ASM-013` | Booking modification and partial cancellation are out of MVP. | Refund and inventory workflows expand. |
| `ASM-014` | `Asia/Dhaka` is the only operational timezone. | Timezone and scheduling complexity increases. |
| `ASM-015` | The MVP is a demonstration, not a production service. | Availability, support, and compliance expectations increase. |

### 11.2 Dependencies

| ID | Dependency | Risk / note |
| --- | --- | --- |
| `DEP-001` | Neon PostgreSQL | Database availability, extension support, and backups |
| `DEP-002` | Render | API hosting, cold starts, cron/sweeper options |
| `DEP-003` | Vercel | Frontend hosting, preview deployments |
| `DEP-004` | Better Auth | Session, password, and integration behaviour |
| `DEP-005` | Prisma | Migrations and raw SQL for constraints |
| `DEP-006` | Internal sandbox payment component | Simulated events and refunds |
| `DEP-007` | Email provider, if approved | Verification and reset flows |
| `DEP-008` | QR generation library, if approved | Ticket verification token rendering |
| `DEP-009` | PDF library, if approved | Downloadable ticket format |
| `DEP-010` | Test PostgreSQL instance | Concurrency and constraint tests |

### 11.3 Risks

| ID | Risk | Likelihood / impact | Mitigation |
| --- | --- | --- | --- |
| `RISK-001` | Double booking under concurrency | High / High | Database constraint, transactions, concurrency tests |
| `RISK-002` | Duplicate or late payment causes incorrect state | High / High | Event uniqueness, idempotency, reconciliation, tests |
| `RISK-003` | Scope creep delays MVP | High / Medium | MoSCoW, milestone gates, explicit exclusions |
| `RISK-004` | Better Auth and Express integration complexity | Medium / High | ADR, integration spike, single auth authority |
| `RISK-005` | Timezone or overnight-journey errors | Medium / High | UTC storage, day offsets, timezone tests |
| `RISK-006` | Seat map inaccessible or confusing | Medium / Medium | List alternative, keyboard tests, manual review |
| `RISK-007` | Free-tier limits or cold starts | Medium / Medium | Document limitations, avoid production claims |
| `RISK-008` | Test database strategy is unresolved | Medium / Medium | Local disposable PostgreSQL; ADR |
| `RISK-009` | PII or secrets leak into logs or client bundle | Medium / High | Redaction, review, secret scans, minimisation |
| `RISK-010` | Role escalation or IDOR | Medium / High | Central authorization, ownership tests |
| `RISK-011` | QR or PDF dependency approval delays ticket work | Medium / Low | Printable HTML first; defer PDF |
| `RISK-012` | Branding implies official affiliation | Medium / High | Disclaimer, no official marks, content review |
| `RISK-013` | Trip cancellation with bookings is complex | Medium / High | Admin approval, refund workflow, staged delivery |
| `RISK-014` | Student time constraints | High / High | Prioritise Must requirements, small milestones |
| `RISK-015` | Data loss in the demo database | Low / High | Neon backups, seed reproducibility |

### 11.4 Open questions and recommended defaults

These decisions are **pending approval**. Defaults are recommendations, not
approved policy.

| ID | Question | Recommended default |
| --- | --- | --- |
| `OQ-001` | How long should a seat hold last? | 10 minutes, server-controlled |
| `OQ-002` | Maximum seats per booking? | 6 |
| `OQ-003` | Booking horizon and sales cutoff? | 60 days ahead; sales stop 30 minutes before departure |
| `OQ-004` | Cancellation cutoff? | No cancellation within 2 hours of departure |
| `OQ-005` | Refund policy? | 100% over 24 h; 50% from 2–24 h; 0% under 2 h; 100% for operator trip cancellation |
| `OQ-006` | Fare model? | Distance-based per kilometre and class, with a minimum fare; no taxes or service fees |
| `OQ-007` | Passenger categories? | Adult and child; child fare 50%; infants without a separate seat deferred |
| `OQ-008` | Passenger data fields? | Name, age or date of birth, passenger type, optional contact; no gender, NID, or passport |
| `OQ-009` | PNR format? | 6–8 characters, Crockford Base32, random and unique |
| `OQ-010` | Email verification and password reset? | Defer both until an email provider is approved; document the limitation |
| `OQ-011` | Payment sandbox? | Internal mock with signed, replayable events; no external live service |
| `OQ-012` | Ticket format? | Printable HTML with signed token; PDF deferred |
| `OQ-013` | Password policy? | Minimum 12 characters, maximum 128, no forced composition rules |
| `OQ-014` | MFA and Google OAuth? | Out of MVP; evaluate later |
| `OQ-015` | Gender-based quotas? | None in MVP |
| `OQ-016` | Operator scope? | Global operator scope in MVP; route-level scoping later |
| `OQ-017` | Should administrators book as passengers? | No; use a separate passenger account |
| `OQ-018` | Data retention and account deletion? | Define before production-like use; synthetic data in MVP |
| `OQ-019` | Audit retention? | Retain for the demo lifecycle; define export/retention later |
| `OQ-020` | Test database strategy? | Disposable local PostgreSQL with isolated test databases |
| `OQ-021` | Documentation numbering? | Adopt the renumbered set in `docs/README.md`; update links when new docs are added |
| `OQ-022` | Milestone numbering vs `AGENTS.md` roadmap? | Reconcile the roadmap in the next planning update; do not silently renumber |


