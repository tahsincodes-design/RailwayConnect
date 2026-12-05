# RailConnect MVP Scope

- **Status:** Approved baseline; pending decisions are marked `OQ-###`
- **Last updated:** 2026-12-06
- **Owner:** Project owner
- **Related:** [`01-project-overview.md`](01-project-overview.md), [`02-software-requirements-specification.md`](02-software-requirements-specification.md), [`03-user-roles-and-permissions.md`](03-user-roles-and-permissions.md), [`04-use-cases-and-user-stories.md`](04-use-cases-and-user-stories.md)

> The MVP is a simulated railway booking product. It does not sell official
> tickets and does not process real payments.

---

## 1. MVP Definition

The MVP is complete when a passenger can search a valid journey, hold seats for a
specific segment, create a booking, complete a sandbox payment, receive a digital
ticket, and manage that booking, while an operator can publish and monitor trips
and an administrator can control access and resolve payment exceptions.

The MVP must demonstrate correctness under concurrency, secure ownership, and
role-based access. A visually complete screen that bypasses these rules is not an
acceptable MVP.

---

## 2. MoSCoW Prioritization

### 2.1 Must have

| Requirement | Why it is required |
| --- | --- |
| `FR-AUTH-001`, `FR-AUTH-002`, `FR-AUTH-004` | Passenger registration, secure sessions, and controlled privileged access |
| `FR-CATALOG-001`–`FR-CATALOG-005` | Stations, trains, routes, seats, and fares are prerequisites for trips |
| `FR-SCHEDULE-001`, `FR-SCHEDULE-002` | Dated trips and lifecycle control are required for search and booking |
| `FR-SEARCH-001`, `FR-SEARCH-003` | Passengers must find and understand journeys |
| `FR-INVENTORY-001`–`FR-INVENTORY-005` | Segment availability, seat map, holds, expiry, and concurrency safety |
| `FR-BOOKING-001`–`FR-BOOKING-004` | Booking, passenger details, PNR, and ownership |
| `FR-PAYMENT-001`–`FR-PAYMENT-004` | Sandbox payment, verification, idempotency, and late-payment handling |
| `FR-TICKET-001`, `FR-TICKET-002` | Confirmed bookings need a digital ticket |
| `FR-DASH-001` | Passengers need access to their bookings and holds |
| `NFR-SECURITY-001`–`NFR-SECURITY-009`, `NFR-SECURITY-012`–`NFR-SECURITY-013` | Security baseline for auth, validation, sessions, payment, logs, ownership, and errors |
| `NFR-RELIABILITY-001`–`NFR-RELIABILITY-003` | No double allocation, duplicate payment outcome, or unsafe failure |
| `NFR-ACCESSIBILITY-001`–`NFR-ACCESSIBILITY-004`, `NFR-ACCESSIBILITY-006` | Accessible critical flows |
| `NFR-TESTABILITY-001`–`NFR-TESTABILITY-003` | Critical behaviour must be verified |
| `NFR-LEGAL-001`, `NFR-LEGAL-002` | Simulation and payment disclaimers |

### 2.2 Should have

| Requirement | Reason for priority |
| --- | --- |
| `FR-AUTH-003` | Password reset depends on an email provider decision (`OQ-010`) |
| `FR-AUTH-005` | Profile management is useful but not required for the first booking flow |
| `FR-SCHEDULE-003` | Schedule exceptions improve operations but add cancellation complexity |
| `FR-SEARCH-002` | Filtering and sorting improve discovery |
| `FR-BOOKING-005` | Cancellation is part of the full lifecycle but can follow the core booking flow |
| `FR-PAYMENT-005` | Sandbox refunds are needed for cancellation and trip disruption |
| `FR-TICKET-003` | Operator ticket verification is valuable for the complete journey |
| `FR-DASH-002` | Operator dashboard for day-to-day operations |
| `FR-DASH-003` | Administrator dashboard for oversight |
| `FR-ADMIN-001` | Audit UI and configuration management |
| `NFR-PERFORMANCE-004` | Web-vitals target |
| `NFR-AVAILABILITY-001`, `NFR-RECOVERY-001` | Operational resilience targets |
| `NFR-ACCESSIBILITY-005` | Reduced-motion support |
| `NFR-SECURITY-010`, `NFR-SECURITY-011` | Dependency audit and security headers |
| `NFR-LOCALIZATION-001` | Localisation readiness |
| `NFR-OBSERVABILITY-001`, `NFR-OBSERVABILITY-003` | Structured logs and health visibility |

### 2.3 Could have

- Bengali localisation.
- PDF ticket download.
- Google OAuth.
- Email notifications.
- Waitlist and PNR status subscriptions.
- QR scanner integration.
- Progressive web app installation.
- Advanced occupancy and revenue reports.
- Route-scoped operator permissions.
- Booking modification and partial cancellation.
- Offline ticket verification.
- Import of synthetic bulk schedules.

### 2.4 Won't have this release

- Real ticket sales or Bangladesh Railway integration.
- Live payment processing, real card data, or real money movement.
- Production passenger data.
- Native mobile applications.
- SMS notifications.
- Multi-currency.
- Gender-based quotas or tatkal-style quotas.
- Microservices, Redis, event streaming, or Kubernetes.
- Official railway branding or claims of affiliation.

---

## 3. Release Slices

These slices define delivery order. They are not separate products.

| Slice | Scope | Exit condition |
| --- | --- | --- |
| **Slice 1 — Foundations** | Authentication, roles, catalog, trip scheduling, public search | A seeded trip is searchable and only authorised users can manage it |
| **Slice 2 — Reservation core** | Segment availability, seat map, holds, expiry, overlap constraint | Concurrent holds are safe and expired holds release seats |
| **Slice 3 — Booking and payment** | Passenger details, PNR, sandbox payment, idempotency, ticket generation | A passenger completes the end-to-end flow with a confirmed ticket |
| **Slice 4 — Operations and hardening** | Cancellation/refund, dashboards, audit/config, accessibility, security review, end-to-end tests | All Must requirements and release acceptance criteria pass |

---

## 4. Explicit Exclusions

The following are excluded from the MVP and require a new approved milestone:

- Real payment gateway integration.
- Real railway data or official ticket issuance.
- Booking changes after confirmation.
- Partial cancellation of individual passengers.
- Seat upgrades or class changes.
- Food, luggage, or ancillary services.
- Loyalty, promotions, or referral programmes.
- Multi-operator settlement.
- Native mobile applications.
- Offline ticket verification.
- Production-grade customer support workflows.

---

## 5. Future Opportunities

- Bengali and English localisation.
- PDF ticket generation with an approved library.
- Google OAuth and optional multi-factor authentication.
- Email and SMS notifications through an approved provider.
- Waitlist and automatic seat-release notifications.
- PNR status subscription.
- Progressive web app and offline ticket display.
- QR scanner integration for operators.
- Route-scoped operator roles.
- Multi-operator and multi-currency support.
- Booking modification and partial cancellation.
- Advanced analytics for occupancy and revenue.
- Accessible-seat prioritisation and assistance requests.
- Real railway data import only with written permission and a new legal review.

---

## 6. Exit Criteria

The MVP is accepted only when:

1. All **Must** requirements are implemented and traceable.
2. `AC-MVP-001`–`AC-MVP-015` pass.
3. Concurrent booking tests show zero double allocations.
4. Duplicate and late payment tests show no duplicate ticket or charge.
5. Cross-owner and role-escalation tests pass.
6. Critical flows pass the WCAG 2.2 AA checklist.
7. No secrets, real credentials, card data, or real passenger data are present.
8. Lint, strict TypeScript, unit, integration, and end-to-end checks pass.
9. Documentation and ADRs match the implemented behaviour.
10. Known limitations and deferred decisions are recorded.

---

## 7. Dependencies and Risks

Dependencies and risks are defined in
[`02-software-requirements-specification.md`](02-software-requirements-specification.md#11-assumptions-dependencies-risks-and-open-questions).
The highest-risk items for MVP delivery are:

- `RISK-001` — double booking under concurrency.
- `RISK-002` — duplicate or late payment handling.
- `RISK-003` — scope creep.
- `RISK-004` — Better Auth and Express integration.
- `RISK-005` — timezone and overnight journeys.
- `RISK-014` — student time constraints.

---

## 8. Pending Decisions Affecting MVP

| Decision | Default recommendation | Impact |
| --- | --- | --- |
| `OQ-001` hold duration | 10 minutes | Inventory and tests |
| `OQ-002` maximum seats | 6 | Booking validation and UI |
| `OQ-003` horizon and cutoff | 60 days; 30-minute cutoff | Search and booking rules |
| `OQ-004` cancellation cutoff | 2 hours before departure | Cancellation flow |
| `OQ-005` refund tiers | 100% / 50% / 0% | Refund records and tests |
| `OQ-006` fare model | Distance-based per class | Fare calculation |
| `OQ-007` passenger categories | Adult and child | Pricing and forms |
| `OQ-008` passenger data | Minimal fields; no NID or gender | Privacy and schema |
| `OQ-009` PNR format | 6–8 Crockford Base32 characters | Booking reference |
| `OQ-010` email verification/reset | Defer until provider approved | Auth scope |
| `OQ-011` payment sandbox | Internal mock | Payment implementation |
| `OQ-012` ticket format | Printable HTML; PDF later | Ticket implementation |
| `OQ-013` password policy | Minimum 12 characters | Auth configuration |
| `OQ-014` MFA/OAuth | Deferred | Auth scope |
| `OQ-015` gender quotas | None | Seat allocation |
| `OQ-016` operator scope | Global in MVP | Authorization |
| `OQ-017` admin passenger booking | Separate passenger account | Role separation |
| `OQ-018` data retention | Define before production-like use | Privacy |
| `OQ-019` audit retention | Demo lifecycle | Audit storage |
| `OQ-020` test database | Local disposable PostgreSQL | Testing |
| `OQ-021` documentation numbering | Adopt renumbered set | Documentation consistency |
| `OQ-022` milestone numbering | Reconcile with `AGENTS.md` roadmap | Planning consistency |

---

## 9. Approval Record

| Item | State |
| --- | --- |
| Five-document requirements set | Approved for implementation |
| Documentation renumbering | Pending final confirmation (`OQ-021`) |
| MVP Must/Should split | Approved baseline |
| Business defaults in `OQ-001`–`OQ-020` | Pending approval |
| Implementation start | Not started; requires a separate implementation milestone |
