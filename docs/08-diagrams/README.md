# Diagram Gallery

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** D — Diagrams and workflows
- **Related:** [`../07-architecture/HLD.md`](../07-architecture/HLD.md), [`../07-architecture/LLD.md`](../07-architecture/LLD.md)

> Every diagram in the repository, its purpose, its location, and the
> requirements it traces to. All diagrams are Mermaid or PlantUML source inside
> Markdown; there are no binary images and no placeholder diagrams.
>
> **Notation policy.** Mermaid by default for GitHub compatibility. PlantUML only
> where Mermaid cannot express the notation adequately (the use case diagram).

---

## 1. Directory map

| Directory | Contents | Diagram IDs |
| --- | --- | --- |
| [`architecture/`](architecture/README.md) | System context, tiers, backend components, infrastructure, integrations | `D-ARCH-01`…`09` |
| [`uml/`](uml/README.md) | Use case, class, activity, component, deployment | `D-UML-01`…`05` |
| [`data-flow/`](data-flow/README.md) | DFD levels 0, 1, and four level-2 views | `D-DFD-00`…`05` |
| [`flowcharts/`](flowcharts/README.md) | 30 business process flowcharts | `D-FLOW-01`…`30` |
| [`sequence/`](sequence/README.md) | 14 interaction sequences | `D-SEQ-01`…`14` |
| [`state-machines/`](state-machines/README.md) | 7 independent state machines | `D-STATE-01`…`07` |
| [`deployment/`](deployment/README.md) | C4 deployment and deployment workflow | `D-DEPLOY-01`…`02` |

---

## 2. Architecture diagrams

| ID | Title | Purpose | Traces |
| --- | --- | --- | --- |
| `D-ARCH-01` | System context (logical) | Actors and system boundary | `NFR-LEGAL-001`, `BR-PAYMENT-001` |
| `D-ARCH-02` | C4 Level 1 context | Formal context view | `AGENTS.md` §6 |
| `D-ARCH-03` | C4 Level 2 containers | Deployable containers | `AGENTS.md` §6.5 |
| `D-ARCH-04` | C4 Level 3 components | API internals | `AGENTS.md` §6.3 |
| `D-ARCH-05` | Three-tier architecture | Tier boundaries | `NFR-MAINTAINABILITY-002` |
| `D-ARCH-06` | Backend component | Request pipeline | `SEC-005`–`SEC-007` |
| `D-ARCH-07` | Frontend architecture | Rendering and data flow | `NFR-USABILITY-004` |
| `D-ARCH-08` | Infrastructure | Network topology | `ADR-0012` |
| `D-ARCH-09` | External integrations | Outbound dependencies | `OQ-010`, `OQ-026` |

`D-ARCH-02`…`04` and `D-ARCH-07` are rendered in
[`../07-architecture/HLD.md`](../07-architecture/HLD.md) and are not duplicated
here.

---

## 3. UML diagrams

| ID | Title | Purpose | Traces |
| --- | --- | --- | --- |
| `D-UML-01` | Use case diagram | Actor-to-use-case permissions | `UC-001`…`UC-014` |
| `D-UML-02` | Domain class diagram | Entities and cardinalities | `BR-*` domain rules |
| `D-UML-03` | Activity diagram | End-to-end booking activity | `FR-BOOKING-001` |
| `D-UML-04` | Component diagram | Components and interfaces | `AGENTS.md` §6.2 |
| `D-UML-05` | Deployment diagram (UML) | Nodes and artifacts | `ADR-0012` |

---

## 4. Data flow diagrams

| ID | Title | Purpose | Traces |
| --- | --- | --- | --- |
| `D-DFD-00` | Context (level 0) | System as one process | `NFR-LEGAL-001` |
| `D-DFD-01` | Level 1 processes | Eight major processes | `SEC-006` |
| `D-DFD-02` | Level 2 booking | Booking data movement | `FR-BOOKING-001` |
| `D-DFD-03` | Level 2 payment | Webhook ingress and verification | `BR-PAYMENT-004` |
| `D-DFD-04` | Level 2 reservation | Allocation and constraint | `BR-RESERVATION-004` |
| `D-DFD-05` | Level 2 cancellation | Cancellation and refund | `FR-CANCEL-001` |

---

## 5. Business process flowcharts

| ID | Flow | Traces |
| --- | --- | --- |
| `D-FLOW-01` | Passenger registration | `FR-AUTH-001` |
| `D-FLOW-02` | Passenger login | `FR-AUTH-002` |
| `D-FLOW-03` | Authentication and authorization | `SEC-006`–`SEC-008` |
| `D-FLOW-04` | Role-based dashboard access | `AC-AUTHZ-002` |
| `D-FLOW-05` | Train search | `FR-SEARCH-001` |
| `D-FLOW-06` | Route and trip matching | `BR-RESERVATION-002` |
| `D-FLOW-07` | Seat availability checking | `FR-INVENTORY-004` |
| `D-FLOW-08` | Seat selection | `FR-INVENTORY-003` |
| `D-FLOW-09` | Temporary seat reservation | `FR-INVENTORY-005` |
| `D-FLOW-10` | Reservation expiration | `FR-INVENTORY-006` |
| `D-FLOW-11` | Passenger information submission | `FR-BOOKING-002` |
| `D-FLOW-12` | Booking creation | `FR-BOOKING-001` |
| `D-FLOW-13` | Fare calculation | `FR-BOOKING-004` |
| `D-FLOW-14` | Payment initiation | `FR-PAYMENT-001` |
| `D-FLOW-15` | Payment verification | `FR-PAYMENT-002` |
| `D-FLOW-16` | Successful ticket confirmation | `BR-BOOKING-009` |
| `D-FLOW-17` | Failed payment handling | `FR-PAYMENT-003` |
| `D-FLOW-18` | Delayed payment handling | `BR-PAYMENT-007` |
| `D-FLOW-19` | Duplicate payment webhook | `BR-PAYMENT-006` |
| `D-FLOW-20` | Ticket generation | `FR-TICKET-001` |
| `D-FLOW-21` | PNR generation | `BR-BOOKING-012` |
| `D-FLOW-22` | QR code verification | `FR-TICKET-003` |
| `D-FLOW-23` | Booking cancellation | `FR-CANCEL-001` |
| `D-FLOW-24` | Refund processing | `FR-REFUND-001` |
| `D-FLOW-25` | Train creation | `FR-CATALOG-002` |
| `D-FLOW-26` | Route management | `FR-CATALOG-003` |
| `D-FLOW-27` | Trip scheduling | `FR-SCHEDULE-001` |
| `D-FLOW-28` | Operator workflow | `FR-ADMIN-001` |
| `D-FLOW-29` | Administrator workflow | `FR-ADMIN-002` |
| `D-FLOW-30` | End-to-end passenger journey | `UC-001`–`UC-011` |

---

## 6. Sequence diagrams

| ID | Scenario | Traces |
| --- | --- | --- |
| `D-SEQ-01` | User registration | `FR-AUTH-001` |
| `D-SEQ-02` | User login | `FR-AUTH-002` |
| `D-SEQ-03` | Train search | `FR-SEARCH-001` |
| `D-SEQ-04` | Seat availability | `FR-INVENTORY-004` |
| `D-SEQ-05` | Atomic seat reservation | `BR-RESERVATION-005` |
| `D-SEQ-06` | Concurrent reservation requests | `BR-RESERVATION-004` |
| `D-SEQ-07` | Booking creation | `FR-BOOKING-001` |
| `D-SEQ-08` | Payment checkout | `FR-PAYMENT-001` |
| `D-SEQ-09` | Successful payment webhook | `FR-PAYMENT-002` |
| `D-SEQ-10` | Duplicate payment webhook | `BR-PAYMENT-006` |
| `D-SEQ-11` | Payment after reservation expiration | `BR-PAYMENT-007` |
| `D-SEQ-12` | Ticket generation | `FR-TICKET-001` |
| `D-SEQ-13` | Booking cancellation | `FR-CANCEL-001` |
| `D-SEQ-14` | Refund processing | `FR-REFUND-001` |

---

## 7. State machines

| ID | Entity | States | Traces |
| --- | --- | --- | --- |
| `D-STATE-01` | Seat allocation | `HELD`, `CONFIRMED`, `RELEASED`, `COMPLETED` | `BR-RESERVATION-004` |
| `D-STATE-02` | Reservation (hold) | `ACTIVE`, `CONVERTED`, `EXPIRED`, `RELEASED` | `BR-RESERVATION-007` |
| `D-STATE-03` | Booking | `PENDING_PAYMENT`, `CONFIRMED`, `EXPIRED`, `CANCELLED`, `COMPLETED`, `PAYMENT_REVIEW`, `REFUNDED` | `BR-BOOKING-017` |
| `D-STATE-04` | Payment | `PENDING`, `SUCCEEDED`, `FAILED`, `EXPIRED`, `REFUNDED` | `BR-PAYMENT-004` |
| `D-STATE-05` | Ticket | `ISSUED`, `VOID`, `USED`, `EXPIRED` | `BR-TICKET-001` |
| `D-STATE-06` | Refund | `PENDING`, `PROCESSING`, `REFUNDED`, `FAILED` | `BR-PAYMENT-009` |
| `D-STATE-07` | Scheduled trip | `DRAFT`, `PUBLISHED`, `DEPARTED`, `COMPLETED`, `CANCELLED` | `BR-SCHEDULE-004` |

---

## 8. Deployment diagrams

| ID | Title | Purpose | Traces |
| --- | --- | --- | --- |
| `D-DEPLOY-01` | C4 deployment view | Nodes and containers | `ADR-0012` |
| `D-DEPLOY-02` | Deployment workflow | Build, migrate, health, rollback | `15-infrastructure` §7 |

---

## 9. Supporting diagrams inside architecture documents

These are not part of the required D1–D6 sets but are referenced by them and are
counted separately:

| Location | Diagram | Purpose |
| --- | --- | --- |
| `HLD.md` §11 | Login and session sequence | Shows session resolution on a protected request |
| `HLD.md` §12 | Payment state flow | Shows verification, idempotency, reconciliation |
| `HLD.md` §13 | Notification flow | Shows the deferred outbound channel |
| `HLD.md` §14 | Ticket generation flow | Shows snapshot and token creation |
| `HLD.md` §9.2 | Module dependency graph | Shows allowed call directions |

---

## 10. Validation status

Syntax validation is recorded in
[`../17-pre-code-review/readiness-report.md`](../17-pre-code-review/readiness-report.md)
§6. No Mermaid or PlantUML renderer is installed in this environment, and
installing one requires approval (`AGENTS.md` §3.2), so validation is structural
plus manual review. That limitation is stated explicitly rather than hidden.
