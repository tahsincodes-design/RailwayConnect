# RailConnect Documentation

This directory is the source of truth for RailConnect's requirements,
architecture, business rules, security, testing, and delivery plan.

- **Project:** RailConnect (working title)
- **Status:** Pre-code engineering complete; awaiting owner decisions
- **Last updated:** 2026-12-06
- **Current milestone:** Pre-code engineering (documentation only)
- **Next milestone:** M02 — Monorepo scaffold, tooling, and CI baseline (not started)
- **Repository state:** Documentation plus non-executable API placeholder files (comments only); no dependencies, no database, no executable code

> RailConnect is an independent educational and portfolio project. It is not
> affiliated with Bangladesh Railway and does not sell official railway
> tickets. Payments are simulated or sandboxed.

---

## 1. Reading order

New contributors and AI agents should read:

1. [`../AGENTS.md`](../AGENTS.md) — mandatory engineering rules and workflow.
2. This index.
3. [`01-project-overview.md`](01-project-overview.md) — context and scope.
4. [`02-software-requirements-specification.md`](02-software-requirements-specification.md) — canonical requirements.
5. [`03-user-roles-and-permissions.md`](03-user-roles-and-permissions.md) — authorization model.
6. [`04-use-cases-and-user-stories.md`](04-use-cases-and-user-stories.md) — behaviour and stories.
7. [`05-mvp-scope.md`](05-mvp-scope.md) — delivery scope and priorities.
8. [`17-pre-code-review/readiness-report.md`](17-pre-code-review/readiness-report.md) — what is ready and what is not.

Then read the design area relevant to the task.

When documents conflict, follow the precedence rules in `AGENTS.md` and raise
the conflict instead of guessing.

---

## 2. Status legend

| Status | Meaning |
| --- | --- |
| Planned | Approved to exist, not yet written |
| Draft | Being written; not authoritative |
| In review | Ready for review; changes expected |
| Approved | Authoritative for its scope |
| Proposed | Recommended, awaiting an owner decision |
| Superseded | Replaced by a newer document or ADR |

Only **Approved** documents are authoritative. Draft and in-review content may
change. Requirements marked `OQ-###` are pending decisions, not approved policy.

---

## 3. Documentation set

| # | Document | Purpose | Status |
| --- | --- | --- | --- |
| 01 | [`01-project-overview.md`](01-project-overview.md) | Background, vision, objectives, scope, stakeholders, personas, success metrics, glossary | Approved |
| 02 | [`02-software-requirements-specification.md`](02-software-requirements-specification.md) | Functional and non-functional requirements, business rules, acceptance criteria, traceability, risks, open questions | Approved baseline |
| 03 | [`03-user-roles-and-permissions.md`](03-user-roles-and-permissions.md) | Roles, permission matrix, ownership, privileged provisioning, audit | Approved |
| 04 | [`04-use-cases-and-user-stories.md`](04-use-cases-and-user-stories.md) | Actors, use cases, user stories, acceptance criteria | Approved |
| 05 | [`05-mvp-scope.md`](05-mvp-scope.md) | MVP definition, MoSCoW, release slices, exclusions, exit criteria | Approved baseline |
| 06 | [`06-discovery/README.md`](06-discovery/README.md) | Vision, feasibility, constraints, risk register, limited competitor analysis | Approved |
| 07 | [`07-architecture/HLD.md`](07-architecture/HLD.md) | High-level architecture, C4 views, module boundaries, failure boundaries | Approved |
| 07 | [`07-architecture/LLD.md`](07-architecture/LLD.md) | Per-module design: responsibilities, interfaces, services, errors, edge cases | Approved |
| 07 | [`07-architecture/adr/README.md`](07-architecture/adr/README.md) | ADR index and process | Approved |
| 08 | [`08-diagrams/README.md`](08-diagrams/README.md) | Diagram gallery, ID scheme, and traceability | Approved |
| 09 | [`09-database/README.md`](09-database/README.md) | ERD, constraints, indexes, transaction boundaries, migrations | Approved |
| 09 | [`09-database/seat-inventory.md`](09-database/seat-inventory.md) | Segment-safe allocation design with worked examples | Approved |
| 09 | [`09-database/data-dictionary.md`](09-database/data-dictionary.md) | Every table, column, type, default, key, and rule | Approved |
| 09 | [`09-database/trains-schema.md`](09-database/trains-schema.md) | Trains entity, plus where origin, destination, arrival, departure, duration, and status actually live; open gaps | Proposed |
| 10 | [`10-api/README.md`](10-api/README.md) | Endpoint catalogue, error contract, idempotency, rate limits | Approved |
| 10 | [`10-api/openapi.yaml`](10-api/openapi.yaml) | Machine-readable OpenAPI 3.1 contract | Approved (unvalidated) |
| 10 | [`10-api/endpoint-registry.md`](10-api/endpoint-registry.md) | Module ownership, route file, and mount point for all 47 operations | Proposed |
| 10 | [`10-api/directory-structure.md`](10-api/directory-structure.md) | Planned repository tree, naming conventions, layering, routing hierarchy, frontend mapping | Proposed |
| 11 | [`11-algorithms/README.md`](11-algorithms/README.md) | Sixteen algorithms with pseudocode, complexity, and failure modes | Approved |
| 12 | [`12-ui-ux/README.md`](12-ui-ux/README.md) | Design system, IA, sitemap, components, states, accessibility | Approved (structure) / Proposed (visual) |
| 12 | [`12-ui-ux/wireframes.md`](12-ui-ux/wireframes.md) | Low-fidelity layout specification for 23 screens | Approved |
| 12 | [`12-ui-ux/page-api-map.md`](12-ui-ux/page-api-map.md) | Page → API call map with triggers and error behaviour | Approved |
| 13 | [`13-security/README.md`](13-security/README.md) | Security architecture and controls | Approved |
| 13 | [`13-security/threat-model.md`](13-security/threat-model.md) | STRIDE threat model and attack trees | Approved |
| 13 | [`13-security/checklist.md`](13-security/checklist.md) | Security verification checklist | Approved (not executed) |
| 14 | [`14-testing/README.md`](14-testing/README.md) | Test strategy, levels, environments, CI gates | Approved |
| 14 | [`14-testing/test-cases.md`](14-testing/test-cases.md) | 178 test cases | Approved (not executed) |
| 14 | [`14-testing/rtm.md`](14-testing/rtm.md) | Requirements traceability matrix | Approved |
| 15 | [`15-infrastructure/README.md`](15-infrastructure/README.md) | Environments, topology, CI/CD, backup, rollback, runbook | Approved (design) |
| 16 | [`16-project-management/README.md`](16-project-management/README.md) | Milestones, gates, Definition of Ready/Done | Approved (process) |
| 16 | [`16-project-management/backlog.md`](16-project-management/backlog.md) | Epics and tasks, dependency ordered | Proposed |
| 17 | [`17-pre-code-review/gap-analysis.md`](17-pre-code-review/gap-analysis.md) | Audit of the documentation baseline and defects found | Approved |
| 17 | [`17-pre-code-review/decision-register.md`](17-pre-code-review/decision-register.md) | `OQ-001`–`OQ-031` with recommendations and blocking milestones | Approved |
| 17 | [`17-pre-code-review/pre-code-checklist.md`](17-pre-code-review/pre-code-checklist.md) | 97-item readiness gate | Approved |
| 17 | [`17-pre-code-review/readiness-report.md`](17-pre-code-review/readiness-report.md) | Readiness assessment and verdict | Final |
| 18 | [`18-multi-agent/README.md`](18-multi-agent/README.md) | Specialized agent inventory, permissions, delegation rules, and workflows | Approved (configuration) |
| — | [`PROGRESS.md`](PROGRESS.md) | Milestone record | Approved |
| — | [`README.md`](README.md) | This index | Approved |

---

## 4. Baseline counts

### 4.1 Requirements

| Type | Count |
| --- | --- |
| Functional requirements (`FR-*`) | 38 |
| Non-functional requirements (`NFR-*`) | 55 |
| Business rules (`BR-*`) | 65 |
| Use cases (`UC-*`) | 14 |
| User stories (`US-*`) | 15 |
| Authorization acceptance criteria (`AC-AUTHZ-*`) | 15 |
| Release acceptance criteria (`AC-MVP-*`) | 15 |
| Open questions (`OQ-*`) | 31 |
| Assumptions (`ASM-*`) | 15 |
| Dependencies (`DEP-*`) | 10 |
| Risks (`RISK-*`) | 18 |

### 4.2 Design artifacts

| Artifact | Count |
| --- | --- |
| Architecture Decision Records | 12 |
| Numbered diagrams (`D-*`) | 73 |
| Diagram blocks in the product documentation (Mermaid + PlantUML) | 87 |
| Multi-agent diagrams (`MA-*`) | 7 |
| API operations | 47 |
| API paths | 43 |
| Application database tables | 24 |
| Algorithms specified | 16 |
| Screens with wireframe specifications | 23 |
| Frontend routes | 30 |
| Threats identified | 46 |
| Security checks | 81 |
| Test cases | 178 |
| Backlog tasks | 103 |
| Specialized agents | 24 |

Counts are structural: they were produced by counting entries in the documents,
not estimated. Update them when the documents change.

---

## 5. Actual structure

```text
docs/
├─ README.md                     # This index
├─ PROGRESS.md                   # Milestone record
├─ 01-project-overview.md
├─ 02-software-requirements-specification.md
├─ 03-user-roles-and-permissions.md
├─ 04-use-cases-and-user-stories.md
├─ 05-mvp-scope.md
├─ 06-discovery/
│  └─ README.md
├─ 07-architecture/
│  ├─ HLD.md
│  ├─ LLD.md
│  └─ adr/
│     ├─ README.md
│     └─ ADR-0001…ADR-0012.md
├─ 08-diagrams/
│  ├─ README.md
│  ├─ architecture/README.md
│  ├─ uml/README.md
│  ├─ data-flow/README.md
│  ├─ flowcharts/README.md
│  ├─ sequence/README.md
│  ├─ state-machines/README.md
│  └─ deployment/README.md
├─ 09-database/
│  ├─ README.md
│  ├─ seat-inventory.md
│  └─ data-dictionary.md
├─ 10-api/
│  ├─ README.md
│  ├─ openapi.yaml
│  ├─ endpoint-registry.md
│  └─ directory-structure.md
├─ 11-algorithms/
│  └─ README.md
├─ 12-ui-ux/
│  ├─ README.md
│  ├─ wireframes.md
│  └─ page-api-map.md
├─ 13-security/
│  ├─ README.md
│  ├─ threat-model.md
│  └─ checklist.md
├─ 14-testing/
│  ├─ README.md
│  ├─ test-cases.md
│  └─ rtm.md
├─ 15-infrastructure/
│  └─ README.md
├─ 16-project-management/
│  ├─ README.md
│  └─ backlog.md
└─ 17-pre-code-review/
   ├─ gap-analysis.md
   ├─ decision-register.md
   ├─ pre-code-checklist.md
   └─ readiness-report.md
```

Placeholder application directories (comment-only files, not executable):

```text
apps/
├─ api/src/       # 21 modules × 6 layer files + platform files (152 placeholders)
└─ web/src/lib/   # api/ service placeholders + query/ placeholders (23 placeholders)
packages/
└─ shared/src/    # api/, constants/, domain/ placeholders (11 placeholders)
```

The full tree, naming conventions, and layering rule are in
[`10-api/directory-structure.md`](10-api/directory-structure.md).

Agent configuration lives outside `docs/`:

```text
.opencode/agents/     # 24 agent definitions (2 primary-capable, 22 subagents)
opencode.jsonc        # default agent and project-wide permission rules
```

### 5.1 Numbering decision

The original index planned flat files `06-business-rules.md` through
`15-deployment-plan.md`. The delivered structure uses numbered **directories**
for the larger areas, because several areas need more than one document and a
flat file would have forced unrelated content together.

- Existing files `01`–`05` keep their names and are not moved.
- `PROGRESS.md` and `README.md` stay at the root of `docs/`.
- Business rules remain in SRS §5; a dedicated `06-business-rules/` is proposed
  but not created (`OQ-021`, `C-2`).

This is recorded as `OQ-021` rather than decided unilaterally.

---

## 6. Documentation conventions

### 6.1 File naming

- Use lowercase `kebab-case`.
- Prefix top-level areas with a two-digit number to preserve reading order.
- ADRs use `ADR-NNNN-short-title.md`.
- Do not rename a published document without updating every link.

### 6.2 Required header

```markdown
# Title

- **Status:** Draft | In review | Approved | Proposed | Superseded
- **Last updated:** YYYY-MM-DD
- **Phase:** the producing phase, when applicable
- **Related:** links to rules, ADRs, or documents
```

### 6.3 Stable identifiers

| Kind | Pattern | Example |
| --- | --- | --- |
| Functional requirement | `FR-<AREA>-###` | `FR-BOOKING-001` |
| Non-functional requirement | `NFR-<AREA>-###` | `NFR-SECURITY-004` |
| Business rule | `BR-<AREA>-###` | `BR-RESERVATION-004` |
| Use case | `UC-###` | `UC-003` |
| User story | `US-<AREA>-###` | `US-BOOKING-001` |
| Acceptance criterion | `AC-<AREA>-###a` | `AC-BOOKING-001a` |
| Open question | `OQ-###` | `OQ-024` |
| Assumption | `ASM-###` | `ASM-004` |
| Dependency | `DEP-###` | `DEP-002` |
| Risk | `RISK-###` | `RISK-015` |
| Architecture decision | `ADR-####` | `ADR-0009` |
| Architecture constraint | `AC-###` | `AC-004` |
| Diagram | `D-<GROUP>-##` | `D-SEQ-06` |
| Test case | `TC-<AREA>-###` | `TC-INV-003` |
| Backlog task | `T-<milestone><seq>` | `T-0703` |

Identifiers are never reused. A removed requirement is marked retired with a
reason.

### 6.4 Single source of truth

| Content | Canonical home |
| --- | --- |
| Functional and non-functional requirements | `02-software-requirements-specification.md` |
| Business rules | SRS §5 (a dedicated document is pending) |
| Role permissions and ownership | `03-user-roles-and-permissions.md` |
| Use cases and user stories | `04-use-cases-and-user-stories.md` |
| MVP prioritisation | `05-mvp-scope.md` |
| Architecture | `07-architecture/` |
| Diagrams | `08-diagrams/` (with C4 views in `HLD.md`) |
| Data model | `09-database/` |
| API contract | `10-api/openapi.yaml` (prose in `10-api/README.md`) |
| Algorithms | `11-algorithms/README.md` |
| UI structure | `12-ui-ux/` |
| Security | `13-security/` |
| Tests and traceability | `14-testing/` |
| Infrastructure | `15-infrastructure/README.md` |
| Roadmap and backlog | `16-project-management/` |
| Decisions | `17-pre-code-review/decision-register.md` and the ADRs |

Other documents link to these sources instead of copying them.

### 6.5 Diagrams

- Prefer Mermaid in Markdown so diagrams are reviewable in a pull request.
- PlantUML only where Mermaid has no equivalent type.
- Every diagram has an ID, a title, a purpose, an explanation, requirement
  traces, and failure paths where relevant.
- Update a diagram when the behaviour it shows changes.

### 6.6 ADR process

Each ADR contains status, date, context, decision, alternatives, consequences,
and trade-offs. ADRs are immutable once accepted; supersede rather than rewrite.

### 6.7 Accuracy

- Do not describe planned behaviour as implemented.
- Do not include real secrets, credentials, or passenger data.
- Do not include unverified package versions.
- Do not claim a test, render, or validation that was not actually run.
- Mark assumptions and pending decisions explicitly.

---

## 7. Known conflicts and how they are handled

| Conflict | Handling | Reference |
| --- | --- | --- |
| `AGENTS.md` defines `BR-001`–`BR-022` and `SEC-001`–`SEC-026`; the SRS uses `BR-<AREA>-###` and `NFR-SECURITY-###` | Both namespaces are documented; no silent rewrite. A mapping is recommended | `C-2`, `OQ-023` |
| `AGENTS.md` §18 calls M02 the scaffold milestone; the requirements baseline is also labelled M02 | Recorded, not rewritten | `OQ-022` |
| `AGENTS.md` §8 points to `docs/03-business-rules.md`, which does not exist | The SRS is the current home; the pointer needs correcting | `C-2`, `OQ-023` |
| The original index planned flat `06`–`15` files; numbered directories are used | Documented in §5.1 | `OQ-021` |

These are owner decisions, not engineering choices. They are listed in
[`17-pre-code-review/decision-register.md`](17-pre-code-review/decision-register.md).

---

## 8. Open decisions

`OQ-001`–`OQ-031` are catalogued with importance, recommendation, alternatives,
and blocking milestone. The three critical entries are `OQ-023`, `OQ-024`, and
`OQ-025`.

Readiness status and the exact blocking items:
[`17-pre-code-review/readiness-report.md`](17-pre-code-review/readiness-report.md).

---

## 9. Documentation workflow

For each milestone:

1. Read `AGENTS.md` and the relevant documents.
2. Update requirements and rules before or alongside implementation.
3. Record significant decisions as ADRs before implementation.
4. Update the API and database documents with the actual contract.
5. Update `PROGRESS.md` at the end of the milestone.
6. Report documentation changes in the task summary.

Documentation is part of the definition of done. A milestone is not complete
while its documents contradict the code.

---

## 10. Related files

- [`../AGENTS.md`](../AGENTS.md) — engineering rules and agent workflow
- [`../.gitignore`](../.gitignore) — ignored secrets, dependencies, and artifacts
- [`../apps/api/.env.example`](../apps/api/.env.example) — empty API environment template
- [`../apps/web/.env.example`](../apps/web/.env.example) — empty web environment template
- [`PROGRESS.md`](PROGRESS.md) — milestone record
- [`17-pre-code-review/readiness-report.md`](17-pre-code-review/readiness-report.md) — current readiness
