# RailConnect Documentation

This directory is the source of truth for RailConnect's requirements,
architecture, business rules, security, testing, and delivery plan.

- **Project:** RailConnect (working title)
- **Status:** Requirements baseline approved; pending decisions are marked `OQ-###`
- **Last updated:** 2026-12-06
- **Current milestone:** M02 — Requirements documentation baseline
- **Repository state:** Documentation only; no application code, dependencies, or database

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
| Superseded | Replaced by a newer document or ADR |

Only **Approved** documents are authoritative. Draft and in-review content may
change. Requirements marked `OQ-###` are pending decisions, not approved policy.

---

## 3. Current documentation set

| Document | Purpose | Status |
| --- | --- | --- |
| [`01-project-overview.md`](01-project-overview.md) | Background, vision, objectives, scope, stakeholders, users, personas, success metrics, glossary | Approved |
| [`02-software-requirements-specification.md`](02-software-requirements-specification.md) | Functional and non-functional requirements, business rules, domain requirements, acceptance criteria, traceability, risks, open questions | Approved baseline |
| [`03-user-roles-and-permissions.md`](03-user-roles-and-permissions.md) | Roles, permission matrix, ownership, privileged provisioning, audit, authorization criteria | Approved |
| [`04-use-cases-and-user-stories.md`](04-use-cases-and-user-stories.md) | Actors, use cases, user stories, acceptance criteria, traceability | Approved |
| [`05-mvp-scope.md`](05-mvp-scope.md) | MVP definition, MoSCoW, release slices, exclusions, exit criteria, future opportunities, pending decisions | Approved baseline |
| [`PROGRESS.md`](PROGRESS.md) | Milestone record: completed scope, requirement counts, files, actual test results, limitations, pending issues, next milestone | Approved |
| [`README.md`](README.md) | Documentation index and conventions | Approved |

### 3.1 Requirement counts in the current baseline

| Type | Count |
| --- | --- |
| Functional requirements (`FR-*`) | 38 |
| Non-functional requirements (`NFR-*`) | 55 |
| Business rules (`BR-*`) | 65 |
| Use cases (`UC-*`) | 14 |
| User stories (`US-*`) | 15 |
| Authorization acceptance criteria (`AC-AUTHZ-*`) | 15 |
| Release acceptance criteria (`AC-MVP-*`) | 15 |

Requirement-level acceptance criteria are attached to each functional
requirement. The counts above are the baseline counts and should be updated when
requirements are added or retired.

---

## 4. Planned documentation structure

```text
docs/
├─ README.md                                  # This index
├─ 01-project-overview.md                     # Created
├─ 02-software-requirements-specification.md  # Created
├─ 03-user-roles-and-permissions.md           # Created
├─ 04-use-cases-and-user-stories.md           # Created
├─ 05-mvp-scope.md                            # Created
├─ 06-business-rules.md                       # Planned; initial rules in SRS §5
├─ 07-architecture.md                         # Planned
├─ 08-database-design.md                      # Planned
├─ 09-api-specification.md                    # Planned
├─ 10-user-flows.md                           # Planned
├─ 11-design-system.md                        # Planned
├─ 12-security-plan.md                        # Planned
├─ 13-testing-plan.md                         # Planned
├─ 14-roadmap.md                              # Planned
├─ 15-deployment-plan.md                      # Planned
├─ PROGRESS.md                                # Created; milestone records
├─ adr/
│  ├─ README.md                               # Planned
│  └─ NNNN-short-title.md                     # Numbered, immutable decision records
└─ diagrams/                                  # Optional Mermaid sources or exports
```

### 4.1 Numbering decision

The original index used `02-srs.md` and `03-business-rules.md`. The approved
requirements set uses the filenames above. The remaining planned documents have
been renumbered to avoid collisions. The business rules currently live in
[`02-software-requirements-specification.md`](02-software-requirements-specification.md#5-business-rules);
a dedicated `06-business-rules.md` may be split out later without changing rule
IDs. See `OQ-021`.

### 4.2 Document responsibilities

| Document | Answers | Primary consumers |
| --- | --- | --- |
| Project overview | What are we building, for whom, and why? | Everyone |
| SRS | What must the system do, and how well? | Product, engineering, testing |
| Roles and permissions | Who may do what, and under which ownership rules? | Backend, frontend, testing, security |
| Use cases and user stories | How do users achieve their goals? | Product, frontend, testing |
| MVP scope | What is in the first release, and in what order? | Everyone |
| Business rules (future) | What is always true in the domain? | Engineering, testing |
| Architecture (future) | How is the system structured and why? | Engineering, reviewers |
| Database design (future) | What data exists, with which constraints? | Backend, database, testing |
| API specification (future) | What is the contract between web and API? | Frontend, backend, testing |
| Design system (future) | What are the visual and interaction standards? | Frontend, design |
| Security plan (future) | What are the threats and controls? | Engineering, reviewers |
| Testing plan (future) | How is correctness verified? | Engineering, testing |
| Roadmap (future) | In what order is work delivered? | Everyone |
| Deployment plan (future) | How does it run in each environment? | Engineering, operations |
| Progress (future) | What is done, blocked, or decided? | Everyone |
| ADRs | Why was a significant decision made? | Engineering, future maintainers |

---

## 5. Current state

Milestone 02 created the requirements baseline:

| Item | State |
| --- | --- |
| Project overview | Created |
| Software requirements specification | Created |
| Roles and permissions | Created |
| Use cases and user stories | Created |
| MVP scope | Created |
| Documentation index | Updated |
| Application code | None |
| Dependencies | None installed |
| Database | None created |
| Next.js / Express / Prisma | Not initialized |

### 5.1 Milestone 01 completion

- Project instructions established.
- Documentation structure established.
- Secret and artifact exclusions established.
- No features implemented.

### 5.2 Milestone 02 completion

- Requirements baseline documented.
- Functional and non-functional requirements assigned stable identifiers.
- Role-based permission matrix and ownership rules documented.
- Use cases, user stories, and acceptance criteria documented.
- MVP scope, exclusions, and pending decisions documented.
- No application code, dependencies, or database created.

---

## 6. Documentation conventions

### 6.1 File naming

- Use lowercase `kebab-case`.
- Prefix top-level documents with a two-digit number to preserve reading order.
- ADRs use `NNNN-short-title.md`, for example `0003-seat-overlap-constraint.md`.
- Do not rename a published document without updating every link.

### 6.2 Required header

Every substantive document should start with:

```markdown
# Title

- **Status:** Draft | In review | Approved | Superseded
- **Last updated:** YYYY-MM-DD
- **Owner:** role or person
- **Related:** links to rules, ADRs, or documents
```

### 6.3 Stable identifiers

- Functional requirements: `FR-<AREA>-###`.
- Non-functional requirements: `NFR-<AREA>-###`.
- Business rules: `BR-<AREA>-###`.
- Use cases: `UC-###`.
- User stories: `US-<AREA>-###`.
- Acceptance criteria: `AC-<AREA>-###a` (for example `AC-BOOKING-001a`).
- Pending decisions: `OQ-###`.
- Assumptions: `ASM-###`.
- Dependencies: `DEP-###`.
- Risks: `RISK-###`.
- Architecture decisions: `ADR-####`.

Identifiers are never reused. If a requirement is removed, mark it retired and
explain why.

### 6.4 Single source of truth

- Functional and non-functional requirements are defined in
  `02-software-requirements-specification.md`.
- Role permissions and ownership are defined in
  `03-user-roles-and-permissions.md`.
- Use cases and user stories are defined in `04-use-cases-and-user-stories.md`.
- MVP prioritisation is defined in `05-mvp-scope.md`.
- Business rules currently live in SRS §5; a future `06-business-rules.md` may
  become their dedicated home without changing IDs.
- Architectural decisions will be recorded in ADRs.
- Other documents link to these sources instead of copying them.

### 6.5 Diagrams

- Prefer Mermaid in Markdown so diagrams are reviewable in pull requests.
- Keep diagrams small and focused.
- Name diagrams and describe their assumptions.
- Update diagrams when behaviour changes.

### 6.6 ADR process

Each ADR contains:

1. Title and status.
2. Date.
3. Context.
4. Decision.
5. Consequences (positive, negative, risks).
6. Alternatives considered.
7. Links to related rules and documents.

ADRs are immutable once accepted. To change a decision, create a new ADR that
supersedes the old one. Never rewrite an accepted ADR's decision.

### 6.7 Accuracy

- Do not describe planned behaviour as implemented.
- Do not include real secrets, credentials, or passenger data.
- Do not include unverified package versions.
- Mark assumptions and pending decisions explicitly.
- Update the last-updated date when content changes materially.

---

## 7. Documentation workflow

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

## 8. Known documentation conflicts

| Conflict | Current handling | Decision |
| --- | --- | --- |
| `AGENTS.md` roadmap calls M02 a scaffold milestone; this requirements baseline is also called M02 | Recorded as `OQ-022`; no silent roadmap rewrite | Reconcile the roadmap in the next planning update |
| `AGENTS.md` and the original index planned `03-business-rules.md`; the approved set uses `03-user-roles-and-permissions.md` | Business rules are in SRS §5; `06-business-rules.md` is planned | Confirm numbering in `OQ-021` |
| The original index used `02-srs.md`; the approved set uses `02-software-requirements-specification.md` | New filename adopted and linked | Confirm in `OQ-021` |

These conflicts do not block implementation of the documentation baseline, but
they must be resolved before the roadmap and documentation index are treated as
final.

---

## 9. Open documentation decisions

- Final product name and visual identity.
- Whether documentation uses a static site generator or plain Markdown.
- OpenAPI source of truth: hand-written YAML versus generated from code.
- English-only versus English and Bengali localisation.
- Diagram export policy.
- Documentation ownership and review cadence.
- Data retention and account deletion policy.
- Whether to split business rules into `06-business-rules.md`.
- How to reconcile milestone numbering with `AGENTS.md`.

See `OQ-001`–`OQ-022` in
[`02-software-requirements-specification.md`](02-software-requirements-specification.md#114-open-questions-and-recommended-defaults)
for product and implementation decisions.

---

## 10. Related files

- [`../AGENTS.md`](../AGENTS.md) — engineering rules and agent workflow
- [`../.gitignore`](../.gitignore) — ignored secrets, dependencies, and artifacts
- [`../.env.example`](../.env.example) — empty environment variable template
- [`01-project-overview.md`](01-project-overview.md)
- [`02-software-requirements-specification.md`](02-software-requirements-specification.md)
- [`03-user-roles-and-permissions.md`](03-user-roles-and-permissions.md)
- [`04-use-cases-and-user-stories.md`](04-use-cases-and-user-stories.md)
- [`05-mvp-scope.md`](05-mvp-scope.md)
