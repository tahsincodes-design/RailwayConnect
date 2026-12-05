# Pre-Code Gap Analysis

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Owner:** Project owner
- **Scope:** Audit of the repository as it existed at the start of the pre-code engineering milestone
- **Related:** [`decision-register.md`](decision-register.md), [`pre-code-checklist.md`](pre-code-checklist.md), [`readiness-report.md`](readiness-report.md), [`../README.md`](../README.md)

> This document records what existed, what was missing, and what contradicted
> what. It is the baseline against which the readiness report is calculated.
> Nothing here is aspirational.

---

## 1. Audit method

| Step | Action |
| --- | --- |
| 1 | Listed every file in the repository and confirmed no application code, dependency manifest, schema, or tooling exists |
| 2 | Read `AGENTS.md` in full and extracted the required documentation set (§15), business rules (§8), security requirements (§9), API conventions (§10), database conventions (§11), and open decisions (§19) |
| 3 | Read all six existing documents and counted requirement identifiers programmatically |
| 4 | Compared the actual set against the `AGENTS.md` §15 required set |
| 5 | Compared the actual set against the Phase A–N deliverables of the pre-code milestone |
| 6 | Recorded every contradiction, duplication, and unresolved decision |

**Verified repository state at audit time:**

```text
AGENTS.md
.env.example
.gitignore
docs/README.md
docs/01-project-overview.md
docs/02-software-requirements-specification.md
docs/03-user-roles-and-permissions.md
docs/04-use-cases-and-user-stories.md
docs/05-mvp-scope.md
docs/PROGRESS.md
```

No `package.json`, `tsconfig.json`, `src/`, `apps/`, `packages/`, `prisma/`, or
`node_modules/`. No CI configuration. No database.

---

## 2. Verified requirement baseline

Counted by parsing the documents, not estimated.

| Type | Count | Home |
| --- | --- | --- |
| Functional requirements (`FR-<AREA>-###`) | 38 | SRS §3 |
| Non-functional requirements (`NFR-<AREA>-###`) | 55 | SRS §4 |
| Business rules (`BR-<AREA>-###`) | 65 | SRS §5 |
| Requirement-level acceptance criteria | 153 | SRS §3 |
| Release criteria (`AC-MVP-###`) | 15 | SRS §9 |
| Authorization criteria (`AC-AUTHZ-###`) | 15 | Roles §7 |
| Use cases (`UC-###`) | 14 | Use cases §3 |
| User stories (`US-<AREA>-###`) | 15 | Use cases §4 |
| Open questions (`OQ-###`) | 22 | SRS §11.4 |
| Assumptions (`ASM-###`) | 15 | SRS §11.1 |
| Dependencies (`DEP-###`) | 10 | SRS §11.2 |
| Risks (`RISK-###`) | 15 | SRS §11.3 |

The requirements layer is **substantially complete and internally consistent**:
38/38 FRs have detail blocks and four acceptance criteria each, all internal
links resolve, and there are no dangling identifier references.

---

## 3. `AGENTS.md` §15 required documentation set

| # | Required document | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Project overview | **COMPLETE** | `01-project-overview.md` |
| 2 | Software Requirements Specification | **COMPLETE** | `02-software-requirements-specification.md` |
| 3 | Business rules | **PARTIAL** | Rules live in SRS §5; no standalone document |
| 4 | System architecture | **MISSING** | — |
| 5 | Architecture Decision Records | **MISSING** | — |
| 6 | Database design | **MISSING** | — |
| 7 | API specification | **MISSING** | — |
| 8 | User flows | **MISSING** | Use cases exist; no flow diagrams |
| 9 | Design system | **MISSING** | — |
| 10 | Security plan | **MISSING** | Security scattered across SRS §8 and roles §3 |
| 11 | Testing plan | **MISSING** | — |
| 12 | Development roadmap | **MISSING** | Roadmap exists only in `AGENTS.md` §18 |
| 13 | Deployment plan | **MISSING** | — |
| 14 | Development progress | **COMPLETE** | `PROGRESS.md` |

**Result: 3 complete, 1 partial, 10 missing.**

---

## 4. Pre-code phase deliverable matrix

| Phase | Deliverable | Status before milestone |
| --- | --- | --- |
| A | Discovery and feasibility | **PARTIAL** — vision, problem, stakeholders, personas, objectives exist in `01`; feasibility, competitor analysis, and a full risk register do not |
| B | Requirements engineering | **COMPLETE** — 38 FR, 55 NFR, 65 BR, 14 UC, 15 US, 153 AC |
| C1 | High-Level Design | **MISSING** |
| C2 | Low-Level Design | **MISSING** |
| C3 | Architecture Decision Records | **MISSING** |
| D1 | Architecture diagrams | **MISSING** |
| D2 | UML diagrams | **MISSING** |
| D3 | Data flow diagrams | **MISSING** |
| D4 | Business process flowcharts | **MISSING** |
| D5 | Sequence diagrams | **MISSING** |
| D6 | State machine diagrams | **PARTIAL** — one booking state machine in SRS §6.6; no inventory, payment, ticket, refund, or trip machines |
| E | Database design | **MISSING** |
| F | API architecture and contracts | **MISSING** |
| G | Algorithms and critical logic | **PARTIAL** — overlap rule and hold lifecycle described in prose; no pseudocode, no complexity, no full algorithm set |
| H | UI/UX architecture | **MISSING** |
| I | Security architecture | **PARTIAL** — threat table in SRS §8.1; no STRIDE model, no trust boundaries, no security test checklist |
| J | Testing and QA | **PARTIAL** — `NFR-TESTABILITY-*` and `AGENTS.md` §13 exist; no strategy, no test catalogue, no RTM |
| K | DevOps and infrastructure | **MISSING** |
| L | Project management | **PARTIAL** — milestone list in `AGENTS.md` §18; no epics, backlog, task IDs, or dependencies |
| M | Documentation organisation | **PARTIAL** — flat `docs/` with no subdirectories |
| N | Final pre-code audit | **MISSING** — this document is the first artefact |

---

## 5. Contradictions and defects found

Carried forward from the milestone review, re-verified during this audit.

### 5.1 Open — blocking

| ID | Defect | Location |
| --- | --- | --- |
| `C-2` | The canonical `BR-###`, `SEC-###`, and `ADR-####` namespaces from `AGENTS.md` are not used anywhere. A parallel `BR-<AREA>-###` registry of 65 rules exists with no mapping to the 22 canonical rules or 26 mandatory security requirements. `AGENTS.md` §8 also points to `docs/03-business-rules.md`, which is now the roles document. | `AGENTS.md` §8, §15; all docs |

### 5.2 Open — high

| ID | Defect | Location |
| --- | --- | --- |
| `H-1` | Hold expiry vs. payment confirmation has no isolation level, row lock, or conditional-update requirement. Under `READ COMMITTED` a seat can be double-allocated. | SRS `FR-BOOKING-001`, `FR-PAYMENT-002` |
| `H-2` | No database uniqueness invariants for hold→booking, payment→refund, booking→ticket | SRS `AC-BOOKING-001a`, `FR-TICKET-001` |
| `H-3` | PNR collision retry specified inside a transaction; PostgreSQL aborts the transaction on a unique violation | SRS `FR-BOOKING-003` |
| `H-4` | Mandatory `AGENTS.md` security controls marked "Should"; `SEC-021`, `SEC-023`, `SEC-025` absent | SRS `NFR-SECURITY-010/011` |
| `H-5` | Idempotency contract incomplete: no header, fingerprint, `409`-on-mismatch, or retention window | SRS `FR-BOOKING-001`, `FR-PAYMENT-001` |
| `H-6` | Password reset in MVP scope while its email dependency is recommended for deferral | SRS `FR-AUTH-003`, `05` |
| `H-7` | Mandatory test coverage from `AGENTS.md` §13.2 not required by any requirement | SRS `NFR-TESTABILITY-001` |

### 5.3 Fixed before this milestone

| ID | Defect | Resolution |
| --- | --- | --- |
| `C-1` | Seat-overlap constraint omitted the partial predicate and the stale-hold release, contradicting `AGENTS.md` §8.2 | Corrected in SRS §6.5; `AC-INVENTORY-005e` added |

### 5.4 Medium and low

Recorded in full in the milestone review. Summary: status-code misuse (`409`
where `422` is correct), trip-cancellation authority stated three ways, rule
duplication across five locations, fare rounding undefined, `BR-AUTH-007`
asserted while `OQ-017` lists it as undecided, missing input bounds, missing
`requestId` in responses, no open-redirect control, one traceability error in
`US-PASSENGER-007`, overstated "Approved" status, no pagination strategy, no
test-database isolation requirement.

### 5.5 Documentation numbering conflict

`AGENTS.md` §18 labels M02 as the monorepo scaffold. The existing documents
label the requirements baseline as M02. Recorded as `OQ-022`; unresolved.

---

## 6. Duplication and single-source-of-truth risks

| Duplicated value | Occurrences |
| --- | --- |
| 30-minute sales cutoff | SRS `BR-BOOKING-010`, `BR-SCHEDULE-008`, §6.3, `OQ-003`, MVP §8 |
| 10-minute hold duration | SRS `BR-RESERVATION-007`, §6.5, `OQ-001`, MVP §8 |
| 6-seat limit | SRS `BR-RESERVATION-009`, §6.5, `OQ-002`, MVP §8 |
| Business rules | SRS §5 and `AGENTS.md` §8 (parallel namespaces) |

`AGENTS.md` §15 forbids duplicating rules across documents. The pre-code set
adopts a link-don't-copy policy; existing duplication is recorded as a known
limitation rather than silently rewritten.

---

## 7. Technology stack verification

The stack named in the milestone brief matches `AGENTS.md` §3 exactly:

Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Lucide React, Node.js,
Express.js, PostgreSQL, Prisma, Better Auth, Zod, TanStack Query, React Hook
Form, Redis only when justified, Vitest, Supertest, Playwright.

Roles named in the brief — Passenger, Railway Operator, Administrator — match
`AGENTS.md` §4 and `03-user-roles-and-permissions.md`.

**No stack conflict found.** Redis remains outside the baseline, as required.

---

## 8. Summary

| Dimension | Before milestone |
| --- | --- |
| Required documents complete | 3 of 14 |
| Required documents partial | 1 of 14 |
| Required documents missing | 10 of 14 |
| Pre-code phases complete | 1 of 14 (B) |
| Pre-code phases partial | 5 of 14 (A, D6, G, I, J, K, L, M — counted as 8 partial) |
| Pre-code phases missing | 8 of 14 |
| Open blocking defects | 1 Critical (`C-2`), 7 High |
| Architecture | Not documented |
| Database | Not designed |
| API | Not specified |
| Diagrams | 1 (booking state machine) |
| Test catalogue | None |
| Traceability matrix | Partial (story → requirement only) |

The requirements layer was strong. Everything downstream of requirements —
architecture, data, contracts, diagrams, security, testing, operations — was
absent. That is the gap this milestone exists to close.
