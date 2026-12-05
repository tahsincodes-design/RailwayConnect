# Product Backlog

- **Status:** Proposed
- **Last updated:** 2026-12-06
- **Phase:** L — Backlog
- **Related:** [`README.md`](README.md), [`../05-mvp-scope.md`](../05-mvp-scope.md), [`../14-testing/rtm.md`](../14-testing/rtm.md)

> Ordered, dependency-aware work breakdown. **No estimates.** An item without
> acceptance criteria is not ready (`Definition of Ready`).
>
> Task IDs are stable: `T-<milestone><sequence>`.

---

## 1. Epics

| Epic | Title | Milestone | Requirements |
| --- | --- | --- | --- |
| `E01` | Repository and tooling | M02 | — |
| `E02` | Documentation completion | M03 | — |
| `E03` | Authentication and access control | M04 | `FR-AUTH-001`, `FR-AUTH-002`, `FR-AUTH-005` |
| `E04` | Domain schema and seed data | M05 | `FR-CATALOG-001`…`005`, `FR-SCHEDULE-001` |
| `E05` | Journey search and schedule browsing | M06 | `FR-SEARCH-001`…`003` |
| `E06` | Segment inventory and seat holds | M07 | `FR-INVENTORY-001`…`005` |
| `E07` | Booking and PNR | M08 | `FR-BOOKING-001`…`004` |
| `E08` | Sandbox payments and reconciliation | M09 | `FR-PAYMENT-001`…`004` |
| `E09` | Tickets and cancellation | M10 | `FR-TICKET-001`…`003`, `FR-BOOKING-005`, `FR-PAYMENT-005` |
| `E10` | Operator workflows | M11 | `FR-CATALOG-001`…`005`, `FR-SCHEDULE-001`…`003`, `FR-DASH-002` |
| `E11` | Administrator workflows | M11 | `FR-AUTH-004`, `FR-DASH-003`, `FR-ADMIN-001` |
| `E12` | Hardening and release | M12, M13 | All `NFR-*` |

---

## 2. E01 — Repository and tooling (M02)

| ID | Task | Depends on | Done when |
| --- | --- | --- | --- |
| `T-0201` | Create the workspace root with npm workspaces | — | `apps/web`, `apps/api`, `packages/shared` resolve |
| `T-0202` | Strict TypeScript base config shared by packages | `T-0201` | `tsc --noEmit` passes on empty projects |
| `T-0203` | ESLint and formatting baseline | `T-0202` | `npm run lint` exits 0 |
| `T-0204` | Vitest configured for unit and integration | `T-0202` | An empty suite runs and exits 0 |
| `T-0205` | Playwright configured | `T-0204` | A placeholder spec runs |
| `T-0206` | `.env.example` with every documented variable, empty values | — | No value is non-empty |
| `T-0207` | CI workflow: lint, typecheck, tests, secret scan | `T-0203`, `T-0204` | A pull request shows the checks |
| `T-0208` | Import-boundary rule: web and api never import each other | `T-0203` | A deliberate violation fails lint |
| `T-0209` | Test database provisioning script | `T-0204` | Creates and drops a disposable database |

---

## 3. E02 — Documentation completion (M03)

| ID | Task | Depends on | Done when |
| --- | --- | --- | --- |
| `T-0301` | Reconcile `BR-###` and `SEC-###` identifiers with `AGENTS.md` | Owner approval (`OQ-023`) | One numbering scheme, links updated |
| `T-0302` | Decide the documentation numbering scheme | `OQ-021` | Index and `AGENTS.md` agree |
| `T-0303` | Resolve the M02 milestone label conflict | `OQ-022` | Roadmap has one meaning per label |
| `T-0304` | Accept or reject the six proposed ADRs | Owner review | Each ADR is Accepted or Superseded |
| `T-0305` | Update `AGENTS.md` with the pre-code approval gate | `T-0301` | Section added without rewriting existing rules |
| `T-0306` | Add `06`–`17` to `docs/README.md` | This milestone | Every document is linked |

---

## 4. E03 — Authentication and access control (M04)

| ID | Task | Depends on | Done when |
| --- | --- | --- | --- |
| `T-0401` | Install and configure Better Auth | `T-0201`, `ADR-0005` | Session creation works locally |
| `T-0402` | Generate Better Auth tables from the installed version | `T-0401` | Migration applies; no hand-written columns |
| `T-0403` | `user_profiles` with role and status | `T-0402` | Role defaults to `PASSENGER` |
| `T-0404` | `POST /auth/register` creating account and profile atomically | `T-0403` | `TC-AUTH-001`, `TC-AUTH-002` pass |
| `T-0405` | `POST /auth/login`, `/auth/logout`, `GET /auth/session` | `T-0404` | `TC-AUTH-006`…`009` pass |
| `T-0406` | Authentication middleware and principal loading | `T-0405` | `TC-AUTHZ-001` passes |
| `T-0407` | Role-based route guard, deny by default | `T-0406` | `TC-AUTHZ-002`…`004` pass |
| `T-0408` | Ownership guard applied in queries | `T-0406` | `TC-AUTHZ-005`…`008` pass |
| `T-0409` | Rate limiting on auth endpoints | `T-0406` | `TC-SEC-010` passes for auth |
| `T-0410` | CSRF origin check and CORS allowlist | `T-0406` | `TC-SEC-004`, `TC-SEC-005` pass |
| `T-0411` | Security headers | `T-0406` | `TC-SEC-006` passes |
| `T-0412` | `GET/PATCH /users/me` | `T-0404` | `TC-AUTH-012` passes |

---

## 5. E04 — Domain schema and seed (M05)

| ID | Task | Depends on | Done when |
| --- | --- | --- | --- |
| `T-0501` | Prisma schema: catalog tables | `T-0202` | Migration applies |
| `T-0502` | Prisma schema: scheduling tables | `T-0501` | Migration applies |
| `T-0503` | Prisma schema: inventory and booking tables | `T-0502` | Migration applies |
| `T-0504` | Raw migration for `btree_gist` and the exclusion constraint | `T-0503`, `ADR-0009` | `TC-INV-001`, `TC-INV-002` pass |
| `T-0505` | Check constraints for ranges, money, and stop ordering | `T-0503` | Negative and reversed values rejected |
| `T-0506` | Indexes for search, availability, and booking access paths | `T-0503` | Query plans use them |
| `T-0507` | Idempotent synthetic seed | `T-0503` | `TC-OPS-002` passes |
| `T-0508` | Admin bootstrap command | `T-0403`, `OQ-029` | Creates exactly one administrator |
| `T-0509` | Catalog write endpoints | `T-0501` | `TC-CATALOG-001`…`012` pass |
| `T-0510` | Trip creation and publication with snapshotting | `T-0502` | `TC-SCHEDULE-001`…`006` pass |
| `T-0511` | Fare calculation service | `T-0502` | `TC-SEARCH-004`, `TC-BOOK-009` pass |

---

## 6. E05 — Search (M06)

| ID | Task | Depends on | Done when |
| --- | --- | --- | --- |
| `T-0601` | `GET /stations` | `T-0509` | Pagination and search work |
| `T-0602` | `GET /search/trips` with join on `trip_stops` | `T-0510` | `TC-SEARCH-001`…`003` pass |
| `T-0603` | Availability summary per class | `T-0602`, `T-0506` | `TC-SEARCH-009` passes |
| `T-0604` | Sorting and filtering with an allowlist | `T-0602` | `TC-SEARCH-005` passes |
| `T-0605` | `GET /trips/{id}` | `T-0602` | Draft and cancelled trips return `404` |
| `T-0606` | Search results page | `T-0602` | Loading, empty, and error states exist |
| `T-0607` | Trip detail page with the stop timeline | `T-0605` | Timeline is an ordered list |

---

## 7. E06 — Inventory and holds (M07)

| ID | Task | Depends on | Done when |
| --- | --- | --- | --- |
| `T-0701` | Availability query with half-open range exclusion | `T-0504` | `TC-INV-015`, `TC-INV-016` pass |
| `T-0702` | `GET /trips/{id}/seat-map` | `T-0701` | Advisory status matches the constraint |
| `T-0703` | `POST /holds` in one transaction | `T-0701` | `TC-INV-003`…`005` pass |
| `T-0704` | Stale-hold release before insert | `T-0703` | `TC-INV-006`, `TC-INV-007` pass |
| `T-0705` | `GET/DELETE /holds/{id}` with `serverNow` | `T-0703` | `TC-INV-009` passes |
| `T-0706` | Hold limit and per-trip hold limit | `T-0703` | `TC-INV-012`, `TC-INV-013` pass |
| `T-0707` | Deadlock and serialization retry with a bounded count | `T-0703` | `TC-INV-014` passes |
| `T-0708` | Hold sweeper job | `T-0704` | `TC-INV-008`, `TC-INV-018` pass |
| `T-0709` | Seat selection page with a table alternative | `T-0702` | `TC-UI-002` passes |
| `T-0710` | Hold countdown using server time | `T-0705` | `TC-UI-007` passes |
| `T-0711` | Conflict recovery UX | `T-0703` | `TC-UI-010` passes |

---

## 8. E07 — Booking and PNR (M08)

| ID | Task | Depends on | Done when |
| --- | --- | --- | --- |
| `T-0801` | PNR generator with Crockford Base32 | — | `TC-BOOK-003` passes |
| `T-0802` | `POST /bookings` converting a hold atomically | `T-0703`, `T-0801` | `TC-BOOK-001` passes |
| `T-0803` | Idempotency key storage and replay | `T-0802` | `TC-BOOK-005`, `TC-BOOK-006` pass |
| `T-0804` | PNR collision retry outside the transaction | `T-0802` | `TC-BOOK-004` passes |
| `T-0805` | Passenger validation and count match | `T-0802` | `TC-BOOK-002`, `TC-BOOK-011` pass |
| `T-0806` | `GET /bookings` and `GET /bookings/{id}` with ownership | `T-0802` | `TC-AUTHZ-005`, `TC-DASH-001` pass |
| `T-0807` | Passenger details and summary pages | `T-0802` | `TC-UI-005` passes |

---

## 9. E08 — Payments (M09)

| ID | Task | Depends on | Done when |
| --- | --- | --- | --- |
| `T-0901` | Sandbox provider with signed events | `ADR-0010` | Events can be generated deterministically |
| `T-0902` | `POST /bookings/{id}/payment` | `T-0802` | `TC-PAY-001`, `TC-PAY-002` pass |
| `T-0903` | Signature and timestamp verification | `T-0901` | `TC-PAY-003`…`005` pass |
| `T-0904` | Amount, currency, and reference checks | `T-0903` | `TC-PAY-006`…`008` pass |
| `T-0905` | `payment_events` unique constraint and idempotent processing | `T-0904` | `TC-PAY-009`, `TC-PAY-010` pass |
| `T-0906` | Confirmation path creating the ticket | `T-0905` | `TC-PAY-011`, `TC-TICKET-001` pass |
| `T-0907` | Late-payment reconciliation to `PAYMENT_REVIEW` | `T-0905` | `TC-PAY-012` passes |
| `T-0908` | One succeeded payment per booking | `T-0905` | `TC-PAY-014` passes |
| `T-0909` | Payment page with explicit sandbox messaging | `T-0902` | Disclaimer visible |

---

## 10. E09 — Tickets and cancellation (M10)

| ID | Task | Depends on | Done when |
| --- | --- | --- | --- |
| `T-1001` | Ticket token signing with key id | `T-0906` | `TC-TICKET-003`, `TC-TICKET-004` pass |
| `T-1002` | `GET /bookings/{id}/ticket` with ownership | `T-1001` | `TC-TICKET-002`, `TC-AUTHZ-007` pass |
| `T-1003` | Ticket rendering with print styles | `T-1002` | Print output hides navigation |
| `T-1004` | `POST /tickets/verify` | `T-1001` | `TC-TICKET-005`, `TC-TICKET-008` pass |
| `T-1005` | `POST /bookings/{id}/cancel` with refund tier | `T-0906` | `TC-BOOK-012`, `TC-BOOK-013` pass |
| `T-1006` | Ticket voiding on cancellation | `T-1005` | `TC-TICKET-006`, `TC-TICKET-007` pass |
| `T-1007` | Refund record creation and duplicate prevention | `T-1005` | `TC-PAY-015`, `TC-PAY-016` pass |
| `T-1008` | Booking history and detail pages | `T-0806` | `TC-DASH-001` passes |

---

## 11. E10 — Operator workflows (M11)

| ID | Task | Depends on | Done when |
| --- | --- | --- | --- |
| `T-1101` | Operator dashboard | `T-0602` | No passenger-level data |
| `T-1102` | Station, train, coach, and seat management UI | `T-0509` | All catalog tests pass through the UI |
| `T-1103` | Route editor with versioning warning | `T-0509` | `TC-CATALOG-010` passes |
| `T-1104` | Trip scheduling and publication UI | `T-0510` | Publication checklist shown |
| `T-1105` | Passenger manifest | `T-0510` | No contact details |
| `T-1106` | Ticket verification screen | `T-1004` | Reason codes shown safely |

---

## 12. E11 — Administrator workflows (M11)

| ID | Task | Depends on | Done when |
| --- | --- | --- | --- |
| `T-1201` | User list with filters | `T-0403` | Pagination works |
| `T-1202` | Role change with audit | `T-1201` | `TC-ADMIN-001` passes |
| `T-1203` | Status change with a required reason | `T-1201` | `TC-ADMIN-002` passes |
| `T-1204` | Last-administrator guard | `T-1202` | `TC-AUTHZ-010`, `TC-AUTHZ-011` pass |
| `T-1205` | Audit log viewer | `T-1202` | Read-only; filters work |
| `T-1206` | Configuration editor with versioning | `T-0502` | `TC-ADMIN-003`…`005` pass |
| `T-1207` | Refund queue and manual refund | `T-1007` | `TC-PAY-015` passes |
| `T-1208` | Analytics summary | `T-0602` | Aggregates only |

---

## 13. E12 — Hardening and release (M12, M13)

| ID | Task | Depends on | Done when |
| --- | --- | --- | --- |
| `T-1301` | Run the full security checklist | All epics | Every item PASS or recorded |
| `T-1302` | Accessibility audit with a screen reader | `T-0709` | Findings fixed or recorded |
| `T-1303` | Performance baseline at demo scale | `T-0602` | Numbers recorded, not estimated |
| `T-1304` | Full E2E suite green | `T-1106`, `T-1208` | `TC-E2E-001`…`010` pass |
| `T-1305` | Dependency audit | `T-0201` | No high or critical findings |
| `T-1306` | Provision Vercel, Render, Neon | `T-1301` | Environments exist |
| `T-1307` | Deploy pipeline with migration step | `T-1306` | A deploy runs end to end |
| `T-1308` | Backup and restore drill | `OQ-028` | A restore is performed and recorded |
| `T-1309` | Operational runbook exercised | `T-1307` | Each scenario walked through |

---

## 14. Backlog hygiene

| Rule | Detail |
| --- | --- |
| No item without an ID | Every task is traceable |
| No item without acceptance | Fails Definition of Ready |
| No silent scope growth | A new item needs an owner decision |
| Blocked items are visible | The blocking `OQ`/`ADR` is named |
| Completed items keep their ID | Never renumber |
| Retired items are marked | With a reason, not deleted |
