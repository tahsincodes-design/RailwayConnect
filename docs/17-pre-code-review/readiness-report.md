# Pre-Code Readiness Report

- **Status:** Final for this milestone
- **Last updated:** 2026-12-06
- **Phase:** N — Readiness assessment
- **Milestone:** Pre-code engineering (documentation only)
- **Verdict:** **CONDITIONALLY READY**
- **Related:** [`pre-code-checklist.md`](pre-code-checklist.md), [`gap-analysis.md`](gap-analysis.md), [`decision-register.md`](decision-register.md)

> This report describes documentation. **No application code, dependency,
> database, migration, test run, or deployment exists.** Every statement about
> behaviour is a design statement, not an observation.

---

## 1. Purpose and method

The milestone had one goal: decide whether RailConnect can safely begin
implementation, and leave behind the artifacts that make that decision checkable.

Method:

1. Read the repository and every pre-existing document.
2. Audit what existed against `AGENTS.md` §15 and the stated milestone scope.
3. Record gaps and unresolved decisions **without silently resolving them**.
4. Produce the missing engineering documents in dependency order.
5. Validate structure mechanically where a tool was available.
6. Assess readiness against an explicit checklist.

Step 5 is limited: no Mermaid renderer, no PlantUML renderer, and no OpenAPI
validator are installed. Installing one requires owner approval, so validation is
structural and manual. That limitation is repeated wherever it matters.

---

## 2. Executive summary

The repository entered this milestone with a strong requirements baseline and
almost no engineering design. It now has a complete pre-code design set: high- and
low-level architecture, twelve ADRs, 87 diagram blocks, a full relational design
with a segment-safe inventory model, a 47-endpoint API contract with OpenAPI 3.1,
sixteen specified algorithms, a UI specification covering 23 screens, a STRIDE
threat model with 46 threats, 178 planned test cases, a traceability matrix, an
infrastructure plan, and a dependency-ordered backlog.

Three things prevent a clean "ready" verdict:

1. **`C-2` — rule identifier reconciliation.** `AGENTS.md` defines canonical
   `BR-001`–`BR-022` and `SEC-001`–`SEC-026` namespaces. The requirements
   baseline uses a parallel `BR-<AREA>-###` registry of 65 rules and an
   `NFR-SECURITY-###` set. Both are internally consistent but not linked. Fixing
   this requires editing `AGENTS.md`, a controlled document.
2. **Three critical decisions are still pending:** `OQ-023` (the reconciliation
   above), `OQ-024` (concurrency control), and `OQ-025` (hold/payment
   atomicity). The last two are designed and documented but not approved.
3. **No verification by execution.** Constraints, transactions, and webhooks are
   designed and reviewed, never run.

The design itself is coherent: the same inventory rule appears identically in the
SRS, the ADR, the database document, the algorithm, the API contract, the state
machine, and the test matrix. That consistency is the strongest signal in this
report.

---

## 3. Repository state before this milestone

| Item | State |
| --- | --- |
| Documents | 7 (`01`–`05`, `README.md`, `PROGRESS.md`) |
| Application code | None |
| `package.json` | Absent |
| `tsconfig.json` | Absent |
| `apps/`, `packages/`, `src/` | Absent |
| `prisma/` | Absent |
| `node_modules/` | Absent |
| Database | None |
| Git | Documentation committed; no application history |
| Toolchain | Node v24.18.0, npm 11.16.0 present; no project installed |

`npm run lint` fails with `ENOENT: no such file or directory, open 'package.json'`
(exit code `-4058`). That is the expected state, not a defect.

---

## 4. Initial gap analysis

Against the 14 documents required by `AGENTS.md` §15:

| Status at start | Count | Documents |
| --- | --- | --- |
| Complete | 3 | Project overview, SRS, roles and permissions |
| Partial | 1 | Business rules (inside the SRS, no dedicated document) |
| Missing | 10 | Architecture, ADRs, database, API, user flows, design system, security, testing, roadmap, deployment |

Full detail: [`gap-analysis.md`](gap-analysis.md).

### 4.1 Defects found

| ID | Defect | Severity | Resolution now |
| --- | --- | --- | --- |
| `C-1` | The overlap constraint omitted the partial predicate and stale-hold release, contradicting `AGENTS.md` §8.2 | Critical | Fixed in SRS §6.5 and `ADR-0009` |
| `C-2` | `BR-###`, `SEC-###`, and `ADR-####` namespaces from `AGENTS.md` are unused; a parallel registry exists | Critical | **Open** — `OQ-023` |
| `H-1` | Hold expiry vs payment confirmation had no isolation or locking rule | High | Designed in `ADR-0007`, `OQ-024`, `OQ-025` |
| `H-2` | No uniqueness invariants for hold→booking, payment→refund, booking→ticket | High | Designed in the data dictionary |
| `H-3` | PNR retry specified inside a transaction, which PostgreSQL aborts | High | Corrected in algorithm 10 |
| `H-4` | Mandatory controls marked "Should"; `SEC-021`, `SEC-023`, `SEC-025` unused | High | Addressed in the security plan and RTM |
| `H-5` | Idempotency contract incomplete | High | Specified in API §1.6 and `idempotency_keys` |
| `H-6` | Password reset in scope while its email dependency is deferred | High | **Open** — `OQ-010` |
| `H-7` | Mandatory test coverage not required by any requirement | High | Covered by the RTM and test strategy |

---

## 5. Work completed by phase

| Phase | Scope | Output | Status |
| --- | --- | --- | --- |
| A | Discovery, feasibility, risks | `06-discovery/README.md` | Complete |
| B | High-level architecture | `07-architecture/HLD.md` | Complete |
| C | Low-level architecture | `07-architecture/LLD.md` | Complete |
| D1 | Architecture diagrams | `08-diagrams/architecture/` | Complete |
| D2 | UML diagrams | `08-diagrams/uml/` | Complete |
| D3 | Data-flow diagrams | `08-diagrams/data-flow/` | Complete |
| D4 | Flowcharts | `08-diagrams/flowcharts/` | Complete |
| D5 | Sequence diagrams | `08-diagrams/sequence/` | Complete |
| D6 | State machines | `08-diagrams/state-machines/` | Complete |
| D7 | Deployment diagrams | `08-diagrams/deployment/` | Complete |
| D8 | ADRs | `07-architecture/adr/` | Complete, 6 pending approval |
| E | Database design | `09-database/` | Complete |
| F | API contract | `10-api/` | Complete |
| G | Algorithms | `11-algorithms/README.md` | Complete |
| H | UI/UX | `12-ui-ux/` | Complete (visual identity pending) |
| I | Security | `13-security/` | Complete |
| J | Testing | `14-testing/` | Complete |
| K | Infrastructure | `15-infrastructure/README.md` | Complete |
| L | Project management | `16-project-management/` | Complete |
| M | Review artifacts | `17-pre-code-review/` | Complete |
| N | Readiness assessment | This report | Complete |

---

## 6. Documents created and modified

**Created: 46 files** (45 Markdown, 1 YAML).

| Area | Files |
| --- | --- |
| Discovery | `06-discovery/README.md` |
| Architecture | `07-architecture/HLD.md`, `LLD.md`, `adr/README.md`, `adr/ADR-0001`…`ADR-0012` |
| Diagrams | `08-diagrams/README.md` + 7 subdirectory READMEs |
| Database | `09-database/README.md`, `seat-inventory.md`, `data-dictionary.md` |
| API | `10-api/README.md`, `openapi.yaml` |
| Algorithms | `11-algorithms/README.md` |
| UI/UX | `12-ui-ux/README.md`, `wireframes.md`, `page-api-map.md` |
| Security | `13-security/README.md`, `threat-model.md`, `checklist.md` |
| Testing | `14-testing/README.md`, `test-cases.md`, `rtm.md` |
| Infrastructure | `15-infrastructure/README.md` |
| Project management | `16-project-management/README.md`, `backlog.md` |
| Pre-code review | `17-pre-code-review/gap-analysis.md`, `decision-register.md`, `pre-code-checklist.md`, `readiness-report.md` |

**Modified: 3 files.**

| File | Change |
| --- | --- |
| `docs/README.md` | Index extended to `06`–`17`; counts and structure corrected |
| `AGENTS.md` | Documentation structure and pre-code approval gate added; no existing rule removed |
| `docs/PROGRESS.md` | Milestone record appended |

No existing document was deleted, renamed, or rewritten.

---

## 7. Architecture summary

| Aspect | Design |
| --- | --- |
| Style | Modular monolith, one API, one frontend |
| Frontend | Next.js App Router, Server Components by default |
| Backend | Express, thin routes, service layer, Prisma data access |
| Modules | 19 module sections: auth, users, stations, trains, coaches, seats, routes, scheduling, search, inventory, reservation, bookings, payments, tickets, cancellation, refund, notification, admin, audit — plus a common contract and cross-cutting section |
| Boundaries | Frontend never touches PostgreSQL; modules never write each other's tables |
| Background work | Sweeper job, with lazy expiry on every write path so correctness does not depend on it |
| Failure posture | Dependency failure returns `503`; no partial writes |

`AC-001`–`AC-010` record the architectural constraints. `ADR-0001`–`ADR-0012`
record the decisions and their trade-offs.

---

## 8. Diagrams

### 8.1 Inventory

| Group | ID range | Count |
| --- | --- | --- |
| Architecture | `D-ARCH-01`…`09` | 9 |
| UML | `D-UML-01`…`05` | 5 |
| Data flow | `D-DFD-00`…`05` | 6 |
| Flowcharts | `D-FLOW-01`…`30` | 30 |
| Sequence | `D-SEQ-01`…`14` | 14 |
| State machines | `D-STATE-01`…`07` | 7 |
| Deployment | `D-DEPLOY-01`…`02` | 2 |
| **Numbered diagrams** | | **73** |

Plus the C4 deployment view counted under `D-DEPLOY-01`, giving **10 D1 views**
(9 `D-ARCH` + 1 deployment), matching the required set.

Diagram blocks in the repository: **87** — 86 Mermaid fences and 1 PlantUML
fence. The difference from 73 is unnumbered supporting diagrams (ERDs, trust
boundaries, pipelines, the milestone graph).

### 8.2 Validation results

| Check | Method | Result |
| --- | --- | --- |
| Fence count | Regex over all Markdown | 86 Mermaid, 1 PlantUML |
| Diagram ID uniqueness | Regex extraction | 73 unique IDs, no duplicates |
| ID referenced from the gallery | Manual | Every numbered diagram appears in `08-diagrams/README.md` |
| Mermaid syntax | **Not validated** | No renderer installed |
| PlantUML syntax | **Not validated** | No renderer installed |
| Visual layout | **Not validated** | No renderer installed |

**Honest statement.** The diagrams are syntactically plausible Mermaid and
PlantUML written against documented syntax, but none has been rendered. A
rendering check is a required step in the scaffold milestone, before the diagrams
are treated as final.

---

## 9. Database design

| Aspect | Design |
| --- | --- |
| Tables | 24 application tables + 4 Better Auth tables (not remodelled) |
| Primary keys | UUID |
| Money | Integer poisha + `BDT`; no floating point |
| Time | `timestamptz` UTC; service date in `Asia/Dhaka` |
| Core invariant | Exclusion constraint on `(trip_id, seat_id, int4range(origin, destination, '[)'))` for `HELD` and `CONFIRMED` |
| Stale holds | Released in the same transaction as the next hold; a sweeper is a backstop |
| Snapshots | `bookings.total_minor`, `booking_seats.fare_minor`, `trip_stops` times, `tickets.token`, `bookings.pnr` |
| Uniqueness | `bookings.pnr`, `bookings.reservation_id`, `tickets.booking_id`, `payment_events(provider, event_id)`, partial unique on succeeded payment and refunded refund |
| Prisma vs raw SQL | Prisma for everything except the extension, the exclusion constraint, and partial indexes |

Two documents carry the detail: [`09-database/README.md`](../09-database/README.md)
for the model and [`09-database/seat-inventory.md`](../09-database/seat-inventory.md)
for the overlap design with eight worked examples.

**Unverified:** `btree_gist` availability on Neon and the constraint's runtime
behaviour. Both are recorded as blocked items.

---

## 10. API contract

| Aspect | Design |
| --- | --- |
| Base path | `/api/v1` |
| Endpoints | 47 operations across 43 paths |
| Specification | OpenAPI 3.1 in `10-api/openapi.yaml` |
| Envelope | `{ data }`, `{ data, meta }`, `{ error }` |
| Errors | 15 stable machine-readable codes |
| Idempotency | Required on booking creation and payment initiation |
| Rate limits | Per group, keyed by IP, user, or provider |
| Auth | Session cookie; webhook authenticated by HMAC signature only |

Validation: `$ref` targets were checked manually; no OpenAPI validator ran. The
`openapi.yaml` path and operation counts (43 / 47) match the endpoint catalogue.

---

## 11. Algorithms

Sixteen algorithms are specified with inputs, outputs, preconditions,
pseudocode, edge cases, failure behaviour, transaction boundaries, and complexity
with its assumption. Eight carry an inline flowchart; eight reference the
equivalent numbered business flowchart rather than duplicating it.

The four that matter most:

| Algorithm | Property |
| --- | --- |
| Hold creation | Single transaction; sorted insert order; `23P01` → `409`; bounded retry on `40P01` |
| Booking confirmation | Conditional `UPDATE … WHERE status='ACTIVE' AND expires_at > now()`; commit only on one row |
| Payment verification | Signature → timestamp → uniqueness → amount → currency → reference → transition |
| PNR generation | Pre-check plus unique constraint; collision retry outside the transaction |

No throughput or latency figure is claimed. None was measured, and a free-tier
deployment would invalidate a local measurement.

---

## 12. UI/UX

| Aspect | State |
| --- | --- |
| Sitemap | 30 routes |
| Wireframe specifications | 23 pages |
| Page-to-API map | Every page mapped, with triggers and error behaviour |
| Component inventory | 7 groups, all in-repo |
| Accessibility target | WCAG 2.2 AA, with a seat-map table alternative |
| Design tokens | Proposed, not approved |
| High-fidelity design | **Not started** — external task |
| Usability testing | **Not started** |

`AGENTS.md` §12.3 forbids finalising colours, typography, or branding before
design approval, so the palette and type scale are explicitly proposals.

---

## 13. Security

| Artifact | Content |
| --- | --- |
| Security architecture | Authentication, authorization, validation, injection, CSRF, CORS, headers, rate limiting, payments, secrets, logging, privacy |
| Threat model | 46 threats across STRIDE plus business-logic abuse, with mitigations and a verification for each |
| Attack trees | Free ticket via payment manipulation; double booking |
| Verification checklist | 81 checks, all `NOT RUN` |

Every control traces to a `SEC-###` requirement or a `BR-*` rule. Seven residual
risks are recorded rather than presented as solved, including in-process rate
limiting, no email verification, no account deletion, and global operator scope.

---

## 14. Testing

| Level | Cases |
| --- | --- |
| Unit | 21 |
| Integration | 135 |
| End-to-end | 22 |
| **Total** | **178** |

The integration-heavy split is deliberate: overlap, idempotency, and expiry can
only be proven against real PostgreSQL. `AGENTS.md` §13.3 forbids mocking them.

Coverage of the mandatory list in `AGENTS.md` §13.2 is complete: overlap and
adjacency, concurrency, hold expiry, late payment, duplicate webhook, amount and
currency mismatch, server-side fare, PNR uniqueness, cross-owner access, role
escalation, registration privilege, validation, and rate limiting.

**No test has run.** No runner and no database exist.

---

## 15. Infrastructure and delivery

| Aspect | Design |
| --- | --- |
| Frontend | Vercel |
| API | Render, single instance |
| Database | Neon, pooled runtime connection plus direct migration connection |
| Cache / queue | None; Redis deferred by `ADR-0011` |
| CI | Lint, typecheck, unit, integration, migration apply, constraint check, secret scan, E2E |
| Migrations | `migrate deploy` before traffic; failure stops the release |
| Backup | Provider PITR; RPO/RTO **undecided** (`OQ-028`) |
| Cost | Zero-cost tiers only (`OQ-031` proposed) |

The runbook is written but has never been exercised. No restore has been
performed.

---

## 16. Traceability coverage

| Dimension | Total | Covered | Coverage |
| --- | --- | --- | --- |
| Functional requirements | 38 | 37 (1 deferred) | 97 % |
| Business rules | 65 | 62 tested, 1 partial, 2 by review | 95 % |
| Non-functional requirements | 55 | 55 mapped to a verification | 100 % mapped |
| Use cases | 14 | 14 | 100 % |
| API endpoints | 47 | 47 referenced by a page or test | 100 % |
| Application tables | 24 | 24 referenced by a test | 100 % |
| Threats | 46 | 46 with a mitigation and a verification | 100 % |

"Covered" means a verification exists in the plan. It does not mean anything has
been verified. The distinction is the point of this report.

---

## 17. Completion metrics

Derived from [`pre-code-checklist.md`](pre-code-checklist.md), 97 items:

| Status | Count |
| --- | --- |
| `COMPLETE` | 78 |
| `PARTIALLY COMPLETE` | 4 |
| `PENDING APPROVAL` | 4 |
| `BLOCKED` | 7 |
| `NOT APPLICABLE` | 4 |

Formula: `(COMPLETE + 0.5 × PARTIALLY COMPLETE) ÷ (total − NOT APPLICABLE)`

```text
(78 + 2) ÷ (97 − 4) = 80 ÷ 93 = 86.0 %
```

**Completion: 86 %.**

What the missing 14 % is:

| Gap | Items |
| --- | --- |
| Needs owner approval | 4 (ADR acceptance, visual identity, backup policy, milestone numbering) |
| Blocked by tooling or absence of code | 7 (diagram rendering, OpenAPI validation, constraint execution, Neon verification, security execution, test execution, migration files) |
| Genuine partials | 4 (business-rules document, design system, migration plan, duplicate rule definitions) |

The number is not a quality score. It measures how much of the pre-code gate is
closed, and the largest remaining block is owner decisions rather than unfinished
work.

---

## 18. Remaining decisions, limitations, verdict, next milestone

### 18.1 Decisions that still need the owner

| ID | Decision | Importance | Blocks |
| --- | --- | --- | --- |
| `OQ-023` | Canonical rule-ID reconciliation and the `AGENTS.md` §8 pointer | **Critical** | Traceability, M03 |
| `OQ-024` | Concurrency control for seat allocation | **Critical** | M07 |
| `OQ-025` | Hold-to-booking and payment-to-confirmation atomicity | **Critical** | M07, M09 |
| `OQ-022` | Milestone numbering (`AGENTS.md` §18 vs `docs/README.md`) | High | M02 labelling |
| `OQ-021` | Documentation numbering | Medium | Index |
| `OQ-010` | Email verification and password reset | High | M04, `FR-AUTH-003` |
| `OQ-028` | Backup, RPO, RTO | Medium | M13 |
| `OQ-031` | Hosting cost ceiling | Low | M13 |
| `ADR-0005`, `0007`, `0008`, `0009`, `0010` | Auth placement, transaction strategy, inventory model, constraint design, payment verification | High | M04, M05, M07, M09 |

All 31 entries with recommendations are in
[`decision-register.md`](decision-register.md).

### 18.2 Limitations of this milestone

1. **Nothing was executed.** No test, migration, constraint, renderer, or
   validator ran.
2. **Diagrams are unrendered.** Syntax is plausible, not proven.
3. **OpenAPI is unvalidated.** `$ref` resolution was checked by hand.
4. **No performance claim.** No benchmark exists.
5. **No visual identity.** Colours and type are proposals.
6. **No usability or accessibility testing.** Both require a UI.
7. **Rule identifiers are split** across two namespaces (`C-2`).
8. **`AGENTS.md` records the documentation map and the gate**, but its rule
   identifiers are unchanged, because changing them requires approval (`C-2`).
9. **No restore drill.** Backup policy is undecided.
10. **The backlog has no estimates**, deliberately: any number would be invented.

### 18.3 Verdict

**CONDITIONALLY READY.**

The documentation set is coherent and complete enough to implement against. The
same inventory rule, state machine, and error contract appear consistently in
every document that references them, and the risky areas — segment overlap,
idempotency, expiry — are specified to the level of SQL and pseudocode.

It is **not** "ready for owner approval" in the strict sense, because three
critical decisions remain unresolved and one of them (`OQ-023`) requires editing
a controlled document. Those are owner actions, not engineering gaps, but they
block the gate.

The verdict becomes **READY FOR OWNER APPROVAL** when:

- `OQ-023` is resolved and `AGENTS.md` is updated.
- `OQ-024` and `OQ-025` are accepted.
- The six proposed ADRs are accepted or rejected.
- The owner confirms the milestone numbering in `OQ-022`.

No further documentation work is required to reach that point.

### 18.4 Recommended next milestone

**M02 — Monorepo scaffold, tooling, and CI baseline**, after the owner decisions
above. It is the smallest step that turns documents into something executable,
and it is where the unverified items in §18.2 start to become verified:

1. Render every diagram in CI.
2. Validate `openapi.yaml` with a schema validator.
3. Apply the first migration and execute the exclusion constraint.
4. Run the unit and integration suites.

Not started. Waiting for explicit approval.
