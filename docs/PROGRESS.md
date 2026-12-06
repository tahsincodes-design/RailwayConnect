# RailConnect Development Progress

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Owner:** Project owner
- **Latest milestone:** API structure scaffold (placeholders only) — see §11
- **Related:** [`README.md`](README.md), [`01-project-overview.md`](01-project-overview.md), [`02-software-requirements-specification.md`](02-software-requirements-specification.md), [`03-user-roles-and-permissions.md`](03-user-roles-and-permissions.md), [`04-use-cases-and-user-stories.md`](04-use-cases-and-user-stories.md), [`05-mvp-scope.md`](05-mvp-scope.md), [`17-pre-code-review/readiness-report.md`](17-pre-code-review/readiness-report.md)

> RailConnect is a simulated railway booking product. No real tickets, payments,
> passenger data, or railway integrations are involved. This document records
> what actually exists, not what is planned.

---

## 1. Milestone record — requirements documentation baseline (earlier, preserved)

| Field | Value |
| --- | --- |
| **Milestone** | M02 — Requirements documentation baseline (as labelled in [`README.md`](README.md)) |
| **Scope** | Documentation only |
| **Status** | Requirements baseline complete; **milestone not complete** against `AGENTS.md` §15 (see §5) |
| **Started** | 2026-12-06 |
| **Completed (this scope)** | 2026-12-06 |
| **Application code** | None |
| **Dependencies installed** | None |
| **Database** | None |

### 1.1 Milestone label conflict

`AGENTS.md` §18 defines **M02 as "Monorepo scaffold, tooling, strict TypeScript,
lint/format, CI baseline"**. The work delivered here is requirements
documentation, which `AGENTS.md` places in **M03**.

This conflict is recorded as `OQ-022` and is **not resolved**. The label above
follows the current `docs/README.md`; it must be reconciled with the `AGENTS.md`
roadmap before either document is treated as final.

---

## 2. Implemented requirements

**No `FR-*`, `NFR-*`, or `BR-*` requirement is implemented.** This milestone
*defines* requirements; it does not satisfy them. Nothing in this section should
be read as working software.

### 2.1 Requirements baseline defined

| Document | Content delivered |
| --- | --- |
| [`01-project-overview.md`](01-project-overview.md) | Background, problem statement, vision, 9 objectives, scope, in/out-of-scope, stakeholders, target users, 5 personas, 8 success metrics, glossary |
| [`02-software-requirements-specification.md`](02-software-requirements-specification.md) | 38 functional requirements, 55 non-functional requirements, 65 business rules, 153 requirement-level acceptance criteria, 9 domain sections, 15 release criteria, traceability matrix, 15 assumptions, 10 dependencies, 15 risks, 22 open questions |
| [`03-user-roles-and-permissions.md`](03-user-roles-and-permissions.md) | 6-actor role model, permission matrix, 12 authorization rules, object-ownership matrix, privileged provisioning, audit requirements, 15 authorization criteria |
| [`04-use-cases-and-user-stories.md`](04-use-cases-and-user-stories.md) | 6 actors, 14 use cases, 15 user stories, story-to-requirement traceability |
| [`05-mvp-scope.md`](05-mvp-scope.md) | MVP definition, MoSCoW prioritisation, 4 release slices, explicit exclusions, 10 exit criteria, future opportunities, pending decisions |
| [`README.md`](README.md) | Documentation index, status legend, identifier conventions, numbering decision, known conflicts, open documentation decisions |

### 2.2 Baseline counts (verified, not estimated)

| Type | Count |
| --- | --- |
| Functional requirements (`FR-<AREA>-###`) | 38 |
| Non-functional requirements (`NFR-<AREA>-###`) | 55 |
| Business rules (`BR-<AREA>-###`) | 65 |
| Requirement-level acceptance criteria (`AC-<AREA>-###a`) | 153 |
| Release acceptance criteria (`AC-MVP-###`) | 15 |
| Authorization criteria (`AC-AUTHZ-###`) | 15 |
| Use cases (`UC-###`) | 14 |
| User stories (`US-<AREA>-###`) | 15 |
| Open questions / assumptions / dependencies / risks | 22 / 15 / 10 / 15 |

### 2.3 Defect corrected during this milestone

The seat-overlap specification in SRS §6.5 contradicted `AGENTS.md` §8.2. The
partial exclusion predicate and the stale-hold caveat had been lost when the
authoritative SQL was paraphrased into prose.

Corrected in this milestone:

- Restored `WHERE (status IN ('HELD', 'CONFIRMED'))` on the exclusion constraint.
- Added the required in-transaction release of stale holds for the requested stop range.
- Recorded that the periodic sweeper is a backstop, not the primary mechanism.
- Amended `BR-RESERVATION-004` to name the active-allocation restriction.
- Added `AC-INVENTORY-005e`.

Verified: the predicate and caveat now appear in both `AGENTS.md` and the SRS.

---

## 3. Created and modified files

| File | Status | Size |
| --- | --- | --- |
| `docs/01-project-overview.md` | Created | 11.7 KB |
| `docs/02-software-requirements-specification.md` | Created | 90.6 KB |
| `docs/03-user-roles-and-permissions.md` | Created | 11.0 KB |
| `docs/04-use-cases-and-user-stories.md` | Created | 18.2 KB |
| `docs/05-mvp-scope.md` | Created | 10.2 KB |
| `docs/README.md` | Modified (index rewritten) | 13.2 KB |
| `docs/PROGRESS.md` | Created (this document) | — |

Unchanged: `AGENTS.md`, `.gitignore`, `.env.example`.

No application code, configuration, dependency manifest, schema, or migration was
created. `git status` confirms the only changes are under `docs/`.

---

## 4. Test results

### 4.1 Tooling that does not exist

This repository has **no application code, no dependency manifest, and no test
harness**. The following were confirmed absent: `package.json`,
`package-lock.json`, `tsconfig.json`, `vitest.config.ts`, `playwright.config.ts`,
`eslint.config.js`, `.eslintrc.json`, `next.config.js`, `prisma/schema.prisma`.

`npm run lint` was attempted to document the actual result:

```text
npm error code ENOENT
npm error path E:\Full-Stack Web\RailwayConnect\package.json
npm error enoent Could not read package.json
exit code: -4058
```

Environment: Node.js v24.18.0, npm 11.16.0.

| Command | Executed | Result |
| --- | --- | --- |
| `npm run lint` | Yes | **Failed — ENOENT, no `package.json`** |
| `npm run typecheck` | No | Script does not exist |
| `npm run test` | No | Script does not exist |
| `npm run build` | No | Script does not exist |
| `npm run test:integration` | No | Script does not exist |
| `npm run test:e2e` | No | Script does not exist |

**Zero tests were executed because zero tests exist.** No passing result is
claimed for any test, lint, type-check, or build command.

### 4.2 Documentation verification actually performed

| Check | Result |
| --- | --- |
| FR blocks vs. FR catalogue rows | 38 / 38 — match |
| NFR rows | 55 |
| BR rules | 65 |
| Per-requirement acceptance criteria | 153 |
| `AC-MVP` / `AC-AUTHZ` | 15 / 15 |
| Use cases / user stories | 14 / 15 |
| OQ / ASM / DEP / RISK | 22 / 15 / 10 / 15 |
| Undefined identifier references | 0 |
| Broken internal Markdown links | 0 |
| Duplicate headings | 0 |
| Unbalanced code fences | 0 (all files even) |
| `AGENTS.md` ↔ SRS constraint parity | Predicate present in both |
| `AC-INVENTORY-005e` present | Yes |

These are structural and consistency checks over Markdown. They verify internal
coherence, **not** system behaviour.

---

## 5. Known limitations

### 5.1 Documentation set is incomplete against `AGENTS.md` §15

`AGENTS.md` requires 14 documents. Current state:

| Required document | State |
| --- | --- |
| Project overview | Present |
| Software Requirements Specification | Present |
| Business rules | **Partial** — embedded in SRS §5, no standalone document |
| System architecture | Missing |
| Architecture Decision Records | Missing (`docs/adr/` does not exist) |
| Database design | Missing |
| API specification | Missing |
| User flows | Missing |
| Design system | Missing |
| Security plan | Missing |
| Testing plan | Missing |
| Development roadmap | Missing |
| Deployment plan | Missing |
| Development progress | Present (this document) |

**3 present, 1 partial, 10 missing.** The milestone is therefore a *requirements*
baseline, not a completed documentation milestone.

### 5.2 Other limitations

- No application code, dependencies, database, schema, migration, or CI exists.
- No ADR has been written; `ADR-001`–`ADR-014` from `AGENTS.md` §19 are unrecorded.
- 22 open questions (`OQ-001`–`OQ-022`) are **unapproved recommendations**, not policy. Business defaults such as hold duration, refund tiers, and fare model are unconfirmed.
- Concurrency and constraint claims are unproven until a real PostgreSQL instance exists.
- `btree_gist` availability on Neon is unverified.
- Documentation numbering remains provisional (`OQ-021`).
- The milestone label conflicts with the `AGENTS.md` roadmap (`OQ-022`).

---

## 6. Pending issues

Carried forward from the milestone review. Severity reflects the review
classification.

| ID | Severity | Issue | State |
| --- | --- | --- | --- |
| C-1 | Critical | Seat-overlap constraint missing the partial predicate and stale-hold release | **Fixed** |
| C-2 | Critical | `BR-###`, `SEC-###`, `ADR-####` namespaces not carried forward; `AGENTS.md` §8 points to `docs/03-business-rules.md`, which is now the roles document | **Open** |
| H-1 | High | Hold-expiry vs. payment-confirmation TOCTOU; no isolation level, row lock, or conditional update specified | Open |
| H-2 | High | Missing database uniqueness invariants (hold→booking, payment→refund, booking→ticket) | Open |
| H-3 | High | PNR collision retry specified inside a transaction; unimplementable without a savepoint | Open |
| H-4 | High | Mandatory `AGENTS.md` security controls downgraded to "Should"; `SEC-021`, `SEC-023`, `SEC-025` absent | Open |
| H-5 | High | Idempotency contract incomplete — no `Idempotency-Key` header, fingerprint, `409` on mismatch, or retention window | Open |
| H-6 | High | `FR-AUTH-003` in MVP scope while its email dependency is recommended for deferral | Open |
| H-7 | High | Mandatory test coverage from `AGENTS.md` §13.2 not required by any requirement | Open |
| M-1 … M-12 | Medium | Status-code misuse, cancellation-authority contradiction, rule duplication, fare-rounding ambiguity, asserted-but-undecided rules, missing input bounds, missing `requestId`, missing open-redirect control, traceability error, overstated approval status, pagination strategy, test-DB isolation | Open |
| L-1 … L-8 | Low | Hand-maintained counts, near-colliding AC prefixes, unverifiable performance targets, enumeration inconsistency, no idle timeout, missing matrix row, no FK delete rule, no `createdAt`/`updatedAt` rule | Open |

**Open: 1 Critical, 7 High, 12 Medium, 8 Low. Fixed: 1 Critical.**

`C-2` requires editing `AGENTS.md`, a controlled document, and therefore needs
explicit owner approval before it can be addressed.

---

## 7. Recommended next milestone

**M03 — Decision resolution and architecture baseline.**

Recommended sequence:

1. **Resolve `C-2`** — restore `BR-###` / `SEC-###` / `ADR-####` traceability and correct the `AGENTS.md` §8 document pointer. Blocks every later document that cites rule IDs.
2. **Rule on `OQ-001`–`OQ-022`** — accept or amend the recommended defaults, and settle `OQ-021` (numbering) and `OQ-022` (milestone labels).
3. **Write ADR-001 to ADR-005** — repository strategy, Better Auth ↔ Express sessions, seat inventory and the exclusion constraint, hold expiry, payment sandbox.
4. **Write `07-architecture.md`, `08-database-design.md`, `09-api-specification.md`** — these inherit the corrected constraint text rather than re-deriving it.
5. **Resolve `H-1`, `H-2`, `H-3`** while writing the database design, since all three are the same inventory-concurrency decision viewed from different angles.

The monorepo scaffold (tooling, strict TypeScript, lint, CI) should follow once
the architecture baseline exists, so that CI encodes settled decisions rather
than provisional ones.

**Not started.** This milestone requires explicit approval.

---

## 8. Commit status

No commit, push, or deployment has been performed. All changes remain in the
working tree:

```text
 M docs/README.md
?? docs/01-project-overview.md
?? docs/02-software-requirements-specification.md
?? docs/03-user-roles-and-permissions.md
?? docs/04-use-cases-and-user-stories.md
?? docs/05-mvp-scope.md
?? docs/PROGRESS.md
```

Suggested commit message is recorded in the task report, not committed here.

---

## 9. Milestone record — pre-code engineering (documentation only)

| Field | Value |
| --- | --- |
| **Milestone** | Pre-code engineering: architecture, design, and readiness (documentation only) |
| **Scope** | Documentation. No application code, dependency, database, migration, or deployment |
| **Started** | 2026-12-06 |
| **Completed (documentation scope)** | 2026-12-06 |
| **Application code** | None |
| **Dependencies installed** | None |
| **Database** | None |
| **Tests executed** | None — no runner exists |
| **Verdict** | **CONDITIONALLY READY** ([`17-pre-code-review/readiness-report.md`](17-pre-code-review/readiness-report.md)) |

### 9.1 What this milestone added

| Area | Delivered | Document |
| --- | --- | --- |
| Discovery | Vision, `BO-001`–`BO-006`, feasibility, `CON-001`–`CON-008`, `RISK-001`–`RISK-018` | [`06-discovery/README.md`](06-discovery/README.md) |
| High-level design | 21 sections, C4 views, module boundaries, failure boundaries, `AC-001`–`AC-010` | [`07-architecture/HLD.md`](07-architecture/HLD.md) |
| Low-level design | 19 module sections plus common contract and cross-cutting concerns | [`07-architecture/LLD.md`](07-architecture/LLD.md) |
| Decisions | 12 ADRs (7 accepted, 5 proposed) | [`07-architecture/adr/`](07-architecture/adr/README.md) |
| Diagrams | 73 numbered diagrams in 87 Mermaid/PlantUML blocks | [`08-diagrams/README.md`](08-diagrams/README.md) |
| Database | ERD, constraints, indexes, segment-safe inventory, 24 application tables | [`09-database/README.md`](09-database/README.md) |
| API | 47 operations across 43 paths, OpenAPI 3.1, 15 error codes | [`10-api/README.md`](10-api/README.md) |
| Algorithms | 16 algorithms with pseudocode, complexity, and concurrency scenarios | [`11-algorithms/README.md`](11-algorithms/README.md) |
| UI/UX | 30 routes, 23 wireframe specifications, page-to-API map, WCAG 2.2 AA target | [`12-ui-ux/README.md`](12-ui-ux/README.md) |
| Security | Control map, 46 STRIDE threats, 81 verification checks | [`13-security/README.md`](13-security/README.md) |
| Testing | 178 planned test cases (21 unit / 135 integration / 22 end-to-end), RTM | [`14-testing/README.md`](14-testing/README.md) |
| Infrastructure | Environments, CI/CD, migrations, backup, rollback, runbook | [`15-infrastructure/README.md`](15-infrastructure/README.md) |
| Project management | Milestone DAG, gates, DoR/DoD, 103 backlog tasks | [`16-project-management/README.md`](16-project-management/README.md) |
| Review | Gap analysis, decision register, 97-item checklist, readiness report | [`17-pre-code-review/readiness-report.md`](17-pre-code-review/readiness-report.md) |

### 9.2 Verification actually performed

Structural checks over the Markdown and YAML only. **No renderer, schema
validator, or test runner is installed**, so nothing was executed against a
system.

| Check | Method | Result |
| --- | --- | --- |
| Internal Markdown links | Resolve every relative link to a file | 0 broken |
| Duplicate headings per file | Group and compare headings | 0 duplicates |
| Diagram ID uniqueness | Regex extraction across all documents | 73 unique IDs |
| Diagram blocks | Count fences | 86 Mermaid, 1 PlantUML |
| API catalogue vs. OpenAPI | Count operations in both | 47 / 47 |
| Test case count | Count table rows by prefix | 178 |
| Data dictionary tables | Count table sections | 24 application tables |
| Mermaid / PlantUML rendering | — | **Not performed** |
| OpenAPI schema validation | — | **Not performed** |
| Lint, typecheck, tests, build | — | **Not performed — no project exists** |

### 9.3 Still open

| Item | State |
| --- | --- |
| `C-2` / `OQ-023` rule-ID reconciliation | Open — needs an `AGENTS.md` rule change |
| `OQ-024` concurrency control, `OQ-025` hold/payment atomicity | Designed, awaiting approval |
| `OQ-001`–`OQ-022`, `OQ-026`–`OQ-031` | Recommended defaults, not approved policy |
| 5 proposed ADRs | Awaiting accept or reject |
| Visual identity, backup RPO/RTO | Awaiting approval |
| Constraint, transaction, and webhook behaviour | Designed, never executed |

### 9.4 Commit status

Nothing was committed, pushed, or deployed in this milestone. Working tree:

```text
 M AGENTS.md
 M docs/README.md
?? docs/06-discovery/
?? docs/07-architecture/
?? docs/08-diagrams/
?? docs/09-database/
?? docs/10-api/
?? docs/11-algorithms/
?? docs/12-ui-ux/
?? docs/13-security/
?? docs/14-testing/
?? docs/15-infrastructure/
?? docs/16-project-management/
?? docs/17-pre-code-review/
```

### 9.5 Next milestone

**M02 — Monorepo scaffold, tooling, and CI baseline**, after the owner clears the
gate in §9.3. It is the first milestone that can turn unverified design into
verified behaviour. Not started.

---

## 10. Milestone record — specialized multi-agent environment

| Field | Value |
| --- | --- |
| **Milestone** | Agent environment configuration (no application development) |
| **Scope** | OpenCode agent definitions, project configuration, documentation |
| **Completed** | 2026-12-06 |
| **Application code** | None |
| **Dependencies installed** | None |
| **Database** | None |
| **Tests executed** | None — no runner exists |
| **Milestone gate** | Unchanged; `OQ-023`, `OQ-024`, `OQ-025` remain open |

### 10.1 What was configured

| Area | Delivered |
| --- | --- |
| Agents | 24 definitions under `.opencode/agents/` (2 primary-capable, 22 subagents) |
| Default agent | `orchestrator` in `opencode.jsonc` |
| Permissions | Project-wide shell/directory policy plus per-agent edit scopes |
| Documentation | `docs/18-multi-agent/README.md` with 7 diagrams |
| Governance | `AGENTS.md` §22 (additive), `docs/README.md` index entry |

### 10.2 Verification performed

| Check | Result |
| --- | --- |
| Frontmatter delimiters and keys | 24 / 24 valid; 0 unsupported or deprecated keys |
| `opencode.jsonc` parse | Valid; `default_agent: orchestrator`; 34 global rules |
| Agent ID uniqueness | 24 unique, 0 duplicates |
| Agent discovery (`opencode debug agents`) | 24 custom agents plus 7 preserved built-ins |
| Read-only edit restrictions | 6 / 6 read-only agents deny all edits |
| Mermaid rendering | **Not performed** — no renderer installed |

### 10.3 Results

No application code was created, no dependency was installed, and no milestone gate
was cleared. Agent configuration does not close any item in
`docs/17-pre-code-review/pre-code-checklist.md`.

### 10.4 Next milestone

Unchanged: **M02 — Monorepo scaffold, tooling, and CI baseline**, pending owner
approval. Not started.

---

## 11. Milestone record — API structure scaffold (placeholders only)

| Field | Value |
| --- | --- |
| **Milestone** | API structure scaffold: directory layout, naming, routing map, endpoint registry |
| **Scope** | Documentation plus non-executable placeholder files. No behaviour |
| **Started** | 2026-12-06 |
| **Completed (this scope)** | 2026-12-06 |
| **Application code** | None — every placeholder contains comments only |
| **Dependencies installed** | None |
| **Database** | None |
| **Tests executed** | None — no runner exists |
| **Milestone gate** | Unchanged; `OQ-023`, `OQ-024`, `OQ-025` remain open |

### 11.1 What this milestone added

| Area | Delivered | Document |
| --- | --- | --- |
| Endpoint registry | 21 modules, 47 operations, 43 paths, admin mount rule, 12 conflict rows, 12 reserved paths | [`10-api/endpoint-registry.md`](10-api/endpoint-registry.md) |
| Directory structure | Real file tree, naming conventions, layering rule, module inventory, responsibility matrix, routing and pipeline diagrams, frontend map | [`10-api/directory-structure.md`](10-api/directory-structure.md) |
| Placeholder skeleton | 152 `apps/api/src` files (126 module + 26 platform) | `apps/api/src/` |
| Frontend placeholders | 23 files (21 `lib/api` + 2 `lib/query`) | `apps/web/src/lib/` |
| Shared placeholders | 11 files (`api`, `constants`, `domain`) | `packages/shared/src/` |
| Index | Two new rows (area 10, Proposed) and structure tree | [`README.md`](README.md) §3, §5 |

Counts were produced from the real listing, not estimated:

| Group | Count | How counted |
| --- | --- | --- |
| Module placeholders | 126 | 21 folders × 6 layer files |
| Platform files (`apps/api/src`, excluding `modules/`) | 26 | app + main + 2 config + 1 db + 2 errors + 13 middleware + 2 responses + 1 router + 3 lib |
| Frontend placeholders | 23 | 21 `lib/api` + 2 `lib/query` |
| Shared placeholders | 11 | 5 `api` + 4 `constants` + 2 `domain` |
| **Total placeholder files** | **186** | 152 API + 23 web + 11 shared |

**Two API documents were created**, `endpoint-registry.md` and
`directory-structure.md`. The index (`README.md`) and this record were edited.

### 11.2 Verification actually performed

Structural inspection over the filesystem and Markdown only. **No renderer,
schema validator, linter, type checker, test runner, or build tool is
installed**, so nothing was executed against a system.

| Check | Method | Result |
| --- | --- | --- |
| Placeholder file list | `Get-ChildItem -Recurse apps,packages -File` | 186 files, all comment-only |
| Module folder count | Count directories under `apps/api/src/modules` | 21 |
| Module layer files | Count files under `modules` | 126 (21 × 6) |
| Platform file count | Count `apps/api/src` minus `modules` | 26 |
| Frontend placeholder count | Count `apps/web` files | 23 (21 + 2) |
| Shared placeholder count | Count `packages/shared` files | 11 |
| Mermaid rendering | — | **Not performed** — no renderer installed |
| OpenAPI validation | — | **Not performed** |
| Lint, typecheck, tests, build | — | **Not performed — no project exists** |

### 11.3 Still open

| Item | State |
| --- | --- |
| `OQ-023`, `OQ-024`, `OQ-025` | Open — pre-code gate unchanged |
| 5 proposed ADRs | Awaiting accept or reject |
| `CF-02`, `CF-05`, `CF-07`, `CF-08`, `CF-11`, `CF-12` | Awaiting owner or architect decision |
| Fare-model ADR | Not written; `fares` has no approved rule set |
| Router registration, validation, services, repositories, migrations | Not started |
| Tests | None written; none executed |

### 11.4 Commit status

No commit, push, or deployment was performed. All changes remain in the working
tree, including the placeholder files and both API documents. `AGENTS.md` was
not edited.

### 11.5 Next milestone

Unchanged: **M02 — Monorepo scaffold, tooling, and CI baseline**, after the owner
clears the gate in §11.3. The scaffold established here is a layout, not a
working application. Not started.

