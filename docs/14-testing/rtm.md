# Requirements Traceability Matrix

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** J — Traceability
- **Related:** [`README.md`](README.md), [`test-cases.md`](test-cases.md), [`../02-software-requirements-specification.md`](../02-software-requirements-specification.md), [`../10-api/README.md`](../10-api/README.md)

> Requirement → module → API → test → milestone. Every link is by identifier, so
> a change in one place is detectable in the others.
>
> **No test in this matrix has been executed.** The matrix proves that a
> verification *exists in the plan*, not that the behaviour works.

---

## 1. Functional requirements

Module names match [`../07-architecture/LLD.md`](../07-architecture/LLD.md). API
IDs match [`../10-api/README.md`](../10-api/README.md).

| FR | Module | API | Tests | Milestone |
| --- | --- | --- | --- | --- |
| `FR-AUTH-001` | auth | `API-AUTH-01` | `TC-AUTH-001`…`005`, `TC-SEC-001` | M04 |
| `FR-AUTH-002` | auth | `API-AUTH-02`…`04` | `TC-AUTH-006`…`011` | M04 |
| `FR-AUTH-003` | auth | — (deferred) | **None — blocked by `OQ-010`** | M04 (deferred) |
| `FR-AUTH-004` | admin | `API-ADM-02`…`04` | `TC-AUTHZ-009`…`011`, `TC-ADMIN-001`, `TC-ADMIN-002` | M11 |
| `FR-AUTH-005` | users | `API-USR-01`, `API-USR-02` | `TC-AUTH-012`, `TC-AUTH-013` | M04 |
| `FR-CATALOG-001` | catalog | `API-CAT-01`, `API-CAT-03`, `API-CAT-04` | `TC-CATALOG-001`…`003` | M05 |
| `FR-CATALOG-002` | catalog | `API-CAT-05`, `API-CAT-06` | `TC-CATALOG-004` | M05 |
| `FR-CATALOG-003` | catalog | `API-CAT-09`, `API-CAT-10` | `TC-CATALOG-007`…`010`, `TC-SCHEDULE-006` | M05 |
| `FR-CATALOG-004` | catalog | `API-CAT-07`, `API-CAT-08` | `TC-CATALOG-005`, `TC-CATALOG-006` | M05 |
| `FR-CATALOG-005` | catalog | `API-ADM-06`, `API-ADM-07` | `TC-CATALOG-011`, `TC-CATALOG-012`, `TC-ADMIN-003`…`005` | M05 |
| `FR-SCHEDULE-001` | scheduling | `API-SCH-01`, `API-SCH-02` | `TC-SCHEDULE-001`…`004`, `TC-SCHEDULE-010` | M05 |
| `FR-SCHEDULE-002` | scheduling | `API-SCH-03` | `TC-SCHEDULE-005`, `TC-SCHEDULE-007`, `TC-ADMIN-008` | M05 |
| `FR-SCHEDULE-003` | scheduling | `API-SCH-03` | `TC-SCHEDULE-007` (partial) | M11 |
| `FR-SEARCH-001` | catalog | `API-SRC-01` | `TC-SEARCH-001`…`003`, `TC-SEARCH-008` | M06 |
| `FR-SEARCH-002` | catalog | `API-SRC-01` | `TC-SEARCH-005`, `TC-SEARCH-006` | M06 |
| `FR-SEARCH-003` | catalog | `API-CAT-02`, `API-INV-01` | `TC-SEARCH-004`, `TC-SEARCH-009`, `TC-INV-015` | M06 |
| `FR-INVENTORY-001` | inventory | `API-INV-01` | `TC-INV-015`, `TC-INV-016` | M07 |
| `FR-INVENTORY-002` | inventory | `API-INV-01` | `TC-INV-015`, `TC-UI-002` | M07 |
| `FR-INVENTORY-003` | inventory | `API-INV-02` | `TC-INV-003`…`005`, `TC-INV-009`…`014`, `TC-INV-019`, `TC-INV-020` | M07 |
| `FR-INVENTORY-004` | inventory | `API-INV-03`, `API-INV-04`, sweeper | `TC-INV-006`…`008`, `TC-INV-017`, `TC-INV-018` | M07 |
| `FR-INVENTORY-005` | inventory | `API-INV-02` | `TC-INV-001`…`005`, `TC-INV-014`, `TC-INV-019` | M07 |
| `FR-BOOKING-001` | bookings | `API-BKG-01` | `TC-BOOK-001`, `TC-BOOK-002`, `TC-BOOK-007`…`009` | M08 |
| `FR-BOOKING-002` | bookings | `API-BKG-01` | `TC-BOOK-002`, `TC-BOOK-011` | M08 |
| `FR-BOOKING-003` | bookings | `API-BKG-01` | `TC-BOOK-003`, `TC-BOOK-004` | M08 |
| `FR-BOOKING-004` | bookings | `API-BKG-02`, `API-BKG-03` | `TC-BOOK-010`, `TC-AUTHZ-005`, `TC-DASH-001` | M08 |
| `FR-BOOKING-005` | bookings | `API-BKG-04` | `TC-BOOK-012`, `TC-BOOK-013`, `TC-PAY-015`, `TC-PAY-016` | M10 |
| `FR-PAYMENT-001` | payments | `API-PAY-01` | `TC-PAY-001`, `TC-PAY-002`, `TC-PAY-017` | M09 |
| `FR-PAYMENT-002` | payments | `API-PAY-03` | `TC-PAY-003`…`008`, `TC-PAY-011`, `TC-PAY-013`, `TC-PAY-014`, `TC-PAY-018` | M09 |
| `FR-PAYMENT-003` | payments | `API-PAY-03` | `TC-PAY-009`, `TC-PAY-010`, `TC-PAY-019` | M09 |
| `FR-PAYMENT-004` | payments | `API-PAY-03` | `TC-PAY-012` | M09 |
| `FR-PAYMENT-005` | payments | `API-PAY-04` | `TC-PAY-015`, `TC-PAY-016` | M10 |
| `FR-TICKET-001` | tickets | `API-TKT-01` | `TC-TICKET-001`, `TC-TICKET-010` | M10 |
| `FR-TICKET-002` | tickets | `API-TKT-01` | `TC-TICKET-002`, `TC-TICKET-006`, `TC-TICKET-007`, `TC-TICKET-009` | M10 |
| `FR-TICKET-003` | tickets | `API-TKT-02` | `TC-TICKET-003`…`005`, `TC-TICKET-008` | M10 |
| `FR-DASH-001` | bookings, users | `API-BKG-02`, `API-USR-03` | `TC-DASH-001`, `TC-DASH-004`…`006` | M10 |
| `FR-DASH-002` | admin | `API-ADM-01` | `TC-DASH-002` | M11 |
| `FR-DASH-003` | admin | `API-ADM-10` | `TC-DASH-003` | M11 |
| `FR-ADMIN-001` | admin, audit | `API-ADM-05`…`07` | `TC-ADMIN-001`…`007` | M11 |

**FR coverage: 37 of 38 tested; 1 deferred (`FR-AUTH-003`).**

---

## 2. Business rules

| BR | Verification |
| --- | --- |
| `BR-RESERVATION-001` | `TC-SCHEDULE-003`, `TC-SCHEDULE-006` |
| `BR-RESERVATION-002` | `TC-SEARCH-001`, `TC-INV-016`, `TC-INV-020` |
| `BR-RESERVATION-003` | `TC-INV-016` |
| `BR-RESERVATION-004` | `TC-INV-001`, `TC-INV-002`, `TC-INV-019` |
| `BR-RESERVATION-005` | `TC-INV-005`, `TC-SCHEDULE-004` |
| `BR-RESERVATION-006` | `TC-INV-003` |
| `BR-RESERVATION-007` | `TC-INV-017`, `TC-ADMIN-005` |
| `BR-RESERVATION-008` | `TC-INV-006`, `TC-INV-007`, `TC-BOOK-008` |
| `BR-RESERVATION-009` | `TC-INV-012` |
| `BR-RESERVATION-010` | State-machine review (`D-STATE-01`) |
| `BR-RESERVATION-011` | `TC-INV-004` |
| `BR-RESERVATION-012` | `TC-INV-015`, `TC-SEARCH-009` |
| `BR-BOOKING-001` | `TC-BOOK-001`, `TC-BOOK-009` |
| `BR-BOOKING-002` | `TC-BOOK-003`, `TC-BOOK-004` |
| `BR-BOOKING-003` | `TC-SCHEDULE-007`, state-machine review |
| `BR-BOOKING-004` | `TC-AUTHZ-001`, `TC-BOOK-007` |
| `BR-BOOKING-005` | `TC-BOOK-009`, `TC-BOOK-014` |
| `BR-BOOKING-006` | `TC-AUTHZ-005`…`008` |
| `BR-BOOKING-007` | `TC-BOOK-010`, `TC-OPS-005` |
| `BR-BOOKING-008` | `TC-BOOK-005`, `TC-BOOK-006`, `TC-BOOK-007` |
| `BR-BOOKING-009` | `TC-BOOK-011` |
| `BR-BOOKING-010` | `TC-SEARCH-007`, `TC-BOOK-013` |
| `BR-BOOKING-011` | Scope review — no test, feature excluded |
| `BR-PAYMENT-001` | `TC-PAY-011`, schema review (no card columns) |
| `BR-PAYMENT-002` | `TC-PAY-001`, `TC-PAY-002`, `TC-SEARCH-004` |
| `BR-PAYMENT-003` | `TC-PAY-011`, `TC-PAY-017` |
| `BR-PAYMENT-004` | `TC-PAY-003`…`008` |
| `BR-PAYMENT-005` | `TC-PAY-009`, `TC-PAY-010` |
| `BR-PAYMENT-006` | `TC-PAY-009` |
| `BR-PAYMENT-007` | `TC-PAY-012` |
| `BR-PAYMENT-008` | `TC-PAY-015`, `TC-PAY-016` |
| `BR-PAYMENT-009` | `TC-PAY-002`, `TC-PAY-017` |
| `BR-PAYMENT-010` | `TC-PAY-019` |
| `BR-AUTH-001` | `TC-AUTH-001`, `TC-AUTH-002` |
| `BR-AUTH-002` | `TC-AUTH-012`, `TC-AUTHZ-009` |
| `BR-AUTH-003` | `TC-AUTHZ-010`, `TC-AUTHZ-011` |
| `BR-AUTH-004` | `TC-AUTHZ-001`…`004`, `TC-AUTHZ-015` |
| `BR-AUTH-005` | `TC-AUTHZ-005`…`008` |
| `BR-AUTH-006` | `TC-ADMIN-001`, `TC-AUTHZ-009` |
| `BR-AUTH-007` | Policy review — documented in `03-user-roles-and-permissions.md` |
| `BR-AUTH-008` | `TC-AUTH-006`, `TC-AUTH-009`, `TC-AUTH-010` |
| `BR-SCHEDULE-001` | `TC-SCHEDULE-008`, `TC-OPS-003` |
| `BR-SCHEDULE-002` | `TC-CATALOG-009`, `TC-SCHEDULE-008` |
| `BR-SCHEDULE-003` | `TC-SCHEDULE-002` |
| `BR-SCHEDULE-004` | `TC-SCHEDULE-003`, `TC-SCHEDULE-006` |
| `BR-SCHEDULE-005` | `TC-SCHEDULE-005`, `TC-SEARCH-007` |
| `BR-SCHEDULE-006` | `TC-ADMIN-008` |
| `BR-SCHEDULE-007` | `TC-SCHEDULE-007` (partial — change notification is `OQ-026`) |
| `BR-SCHEDULE-008` | `TC-SEARCH-002`, `TC-SEARCH-007` |
| `BR-TICKET-001` | `TC-TICKET-001`, `TC-PAY-011` |
| `BR-TICKET-002` | `TC-TICKET-003`, `TC-TICKET-010` |
| `BR-TICKET-003` | `TC-TICKET-006`, `TC-TICKET-007` |
| `BR-TICKET-004` | `TC-TICKET-008`, `TC-AUTHZ-007` |
| `BR-TICKET-005` | `TC-TICKET-005` |
| `BR-CATALOG-001` | `TC-CATALOG-001`, `TC-CATALOG-002` |
| `BR-CATALOG-002` | `TC-CATALOG-004` |
| `BR-CATALOG-003` | `TC-CATALOG-007`, `TC-CATALOG-008` |
| `BR-CATALOG-004` | `TC-CATALOG-006` |
| `BR-CATALOG-005` | `TC-CATALOG-003` |
| `BR-CATALOG-006` | `TC-CATALOG-010`, `TC-CATALOG-011`, `TC-ADMIN-003` |
| `BR-DATA-001` | `TC-OPS-003`, `TC-SCHEDULE-008` |
| `BR-DATA-002` | `TC-OPS-004`, `TC-OPS-007` |
| `BR-DATA-003` | `TC-OPS-002` |
| `BR-DATA-004` | `TC-SEC-008` |
| `BR-DATA-005` | `TC-ADMIN-006` |

**BR coverage: 62 of 65 tested; 2 by review; 1 partial.**
(`BR-BOOKING-011` is a scope exclusion, `BR-AUTH-007` is a policy rule,
`BR-SCHEDULE-007` is partially covered because notification is `OQ-026`.)

---

## 3. Non-functional requirements

| NFR | Verification | Milestone |
| --- | --- | --- |
| `NFR-PERFORMANCE-001` | Load test on search | M12 |
| `NFR-PERFORMANCE-002` | Load test on availability | M12 |
| `NFR-PERFORMANCE-003` | Load test on hold and booking | M12 |
| `NFR-PERFORMANCE-004` | Lighthouse on core pages | M12 |
| `NFR-PERFORMANCE-005` | Query plan review; no N+1 | M12 |
| `NFR-SCALABILITY-001` | Seed at demo scale; measure | M12 |
| `NFR-SCALABILITY-002` | Two API instances; no shared memory state | M12 |
| `NFR-AVAILABILITY-001` | Uptime observation on the demo | M13 |
| `NFR-RELIABILITY-001` | `TC-INV-003`, `TC-INV-005` | M07 |
| `NFR-RELIABILITY-002` | `TC-PAY-009`, `TC-PAY-010` | M09 |
| `NFR-RELIABILITY-003` | `TC-SEC-007`, dependency-failure tests | M12 |
| `NFR-RECOVERY-001` | Restore drill — blocked by `OQ-028` | M13 |
| `NFR-SECURITY-001` | `13-security/threat-model.md` review | M12 |
| `NFR-SECURITY-002` | `TC-AUTHZ-001`…`004`, `TC-AUTHZ-015` | M04 |
| `NFR-SECURITY-003` | `TC-SEC-009`, secret scan | M02 |
| `NFR-SECURITY-004` | `TC-SEC-001`…`003`, `TC-SEC-013` | M04 |
| `NFR-SECURITY-005` | `TC-AUTH-006`, `TC-SEC-005` | M04 |
| `NFR-SECURITY-006` | `TC-SEC-010` | M12 |
| `NFR-SECURITY-007` | `TC-PAY-003`…`010` | M09 |
| `NFR-SECURITY-008` | Schema review — no card columns | M05 |
| `NFR-SECURITY-009` | `TC-SEC-008`, `TC-PAY-018` | M12 |
| `NFR-SECURITY-010` | `npm audit` in CI | M02 |
| `NFR-SECURITY-011` | `TC-SEC-006` | M12 |
| `NFR-SECURITY-012` | `TC-AUTHZ-005`…`008` | M08 |
| `NFR-SECURITY-013` | `TC-SEC-007` | M04 |
| `NFR-PRIVACY-001` | `TC-BOOK-011` | M08 |
| `NFR-PRIVACY-002` | Policy review — `OQ-018` open | M12 |
| `NFR-PRIVACY-003` | `TC-OPS-002` | M05 |
| `NFR-PRIVACY-004` | `TC-SEC-008`, `TC-DASH-002` | M12 |
| `NFR-ACCESSIBILITY-001` | `TC-UI-001`, `TC-UI-003`, `TC-UI-009` | M12 |
| `NFR-ACCESSIBILITY-002` | `TC-UI-001` | M12 |
| `NFR-ACCESSIBILITY-003` | `TC-UI-002` | M12 |
| `NFR-ACCESSIBILITY-004` | `TC-UI-003`, `TC-UI-004` | M12 |
| `NFR-ACCESSIBILITY-005` | `TC-UI-006` | M12 |
| `NFR-ACCESSIBILITY-006` | `TC-UI-005` | M12 |
| `NFR-USABILITY-001` | `TC-UI-009` | M12 |
| `NFR-USABILITY-002` | `TC-UI-007` | M12 |
| `NFR-USABILITY-003` | `TC-DASH-005`, `TC-UI-010` | M12 |
| `NFR-USABILITY-004` | Design review against `12-ui-ux/README.md` | M12 |
| `NFR-COMPATIBILITY-001` | Manual browser matrix | M12 |
| `NFR-COMPATIBILITY-002` | Playwright viewport projects | M12 |
| `NFR-MAINTAINABILITY-001` | `npm run lint`, `npm run typecheck` | M02 |
| `NFR-MAINTAINABILITY-002` | `TC-OPS-001`, import-boundary review | M02 |
| `NFR-MAINTAINABILITY-003` | Documentation review | M12 |
| `NFR-MAINTAINABILITY-004` | `TC-OPS-001` | M05 |
| `NFR-TESTABILITY-001` | This suite exists and runs | M02 |
| `NFR-TESTABILITY-002` | `TC-INV-003`, `TC-PAY-010` | M07 |
| `NFR-TESTABILITY-003` | Three consecutive deterministic runs | M12 |
| `NFR-OBSERVABILITY-001` | `TC-OPS-006`, log shape review | M12 |
| `NFR-OBSERVABILITY-002` | `TC-ADMIN-001`, `TC-ADMIN-006` | M11 |
| `NFR-OBSERVABILITY-003` | `TC-OPS-006` | M12 |
| `NFR-LOCALIZATION-001` | Structure review — English only (`OQ-011`) | M06 |
| `NFR-LOCALIZATION-002` | `TC-OPS-003`, `TC-OPS-004` | M05 |
| `NFR-LEGAL-001` | `TC-UI-008` | M12 |
| `NFR-LEGAL-002` | Branding review | M12 |

**NFR coverage: 55 of 55 mapped to a verification method; 3 depend on an open
decision (`OQ-011`, `OQ-018`, `OQ-028`).**

---

## 4. Use case coverage

| UC | Journey test |
| --- | --- |
| `UC-001` Search journeys | `TC-E2E-001`, `TC-E2E-002` |
| `UC-002` View trip details | `TC-E2E-001` |
| `UC-003` Select seats and hold | `TC-E2E-001`, `TC-E2E-009` |
| `UC-004` Create booking | `TC-E2E-001`, `TC-E2E-002` |
| `UC-005` Pay (sandbox) | `TC-E2E-001`, `TC-E2E-010` |
| `UC-006` Download ticket | `TC-E2E-001`, `TC-E2E-002` |
| `UC-007` Manage bookings | `TC-E2E-004` |
| `UC-008` Cancel booking | `TC-E2E-004` |
| `UC-009` Register and sign in | `TC-E2E-002` |
| `UC-010` Operator manages catalog | `TC-E2E-005` |
| `UC-011` Operator publishes trips | `TC-E2E-005` |
| `UC-012` Operator verifies tickets | `TC-E2E-007` |
| `UC-013` Administrator manages users | `TC-E2E-006` |
| `UC-014` Administrator reviews audit | `TC-E2E-006` |

**UC coverage: 14 of 14.**

---

## 5. Coverage summary

| Dimension | Total | Covered | Partial / deferred | Coverage |
| --- | --- | --- | --- | --- |
| Functional requirements | 38 | 37 | 1 deferred | 97 % |
| Business rules | 65 | 62 | 1 partial, 2 by review | 95 % |
| Non-functional requirements | 55 | 55 mapped | 3 depend on open decisions | 100 % mapped |
| Use cases | 14 | 14 | 0 | 100 % |
| API endpoints | 47 | 47 referenced by at least one test or page | 0 | 100 % |
| Database tables | 24 application | 24 referenced by at least one test | 0 | 100 % |

"Covered" means a test case exists in the plan. It does **not** mean the test has
run. That distinction is repeated in the readiness report.

---

## 6. Known traceability gaps

| Gap | Reason | Action |
| --- | --- | --- |
| `FR-AUTH-003` password reset | Deferred by `OQ-010` | Test when the feature is unblocked |
| `BR-BOOKING-011` modification | Explicitly out of MVP scope | Re-open if scope changes |
| `BR-AUTH-007` admin policy | Procedural, not testable in code | Documented policy review |
| `BR-SCHEDULE-007` change notification | Depends on `OQ-026` | Extend when notifications are decided |
| `NFR-RECOVERY-001` | No backup policy yet (`OQ-028`) | Add a restore drill to M13 |
| `NFR-PRIVACY-002` | Retention policy open (`OQ-018`) | Resolve before any public use |
| Rule-ID mismatch (`C-2`) | `AGENTS.md` §8 uses `BR-001`-style IDs; the SRS uses `BR-AREA-###` | Owner must approve the reconciliation (`OQ-023`) |

The last row is the only gap that affects traceability itself rather than a
feature. It is recorded as blocking in the readiness report.
