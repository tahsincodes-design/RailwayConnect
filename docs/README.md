# RailConnect Documentation

This directory is the source of truth for RailConnect's requirements,
architecture, business rules, security, testing, and delivery plan.

- **Project:** RailConnect (working title)
- **Status:** Documentation foundation established
- **Last updated:** 2026-12-06
- **Current milestone:** M01 - Project instructions and documentation foundation

> RailConnect is an independent educational and portfolio project. It is not
> affiliated with Bangladesh Railway and does not sell official railway
> tickets. Payments are simulated or sandboxed.

---

## 1. Reading order

New contributors and AI agents should read:

1. [`../AGENTS.md`](../AGENTS.md) - mandatory engineering rules and workflow.
2. This index.
3. The project overview.
4. The Software Requirements Specification and business rules.
5. Architecture and accepted ADRs.
6. The documents relevant to the current task.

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
change.

---

## 3. Planned documentation structure

```text
docs/
├─ README.md                     # This index
├─ 01-project-overview.md        # Vision, scope, users, disclaimer
├─ 02-srs.md                     # Software Requirements Specification
├─ 03-business-rules.md          # Canonical BR-### rules and edge cases
├─ 04-architecture.md            # System architecture, modules, boundaries
├─ 05-database-design.md         # ERD, tables, constraints, indexes
├─ 06-api-specification.md       # REST contract and error catalogue
├─ 07-user-flows.md              # Passenger, operator, and admin flows
├─ 08-design-system.md           # Tokens, components, accessibility
├─ 09-security-plan.md           # Threat model and SEC-### controls
├─ 10-testing-plan.md            # Strategy, environments, critical cases
├─ 11-roadmap.md                 # Milestones, dependencies, exit criteria
├─ 12-deployment-plan.md         # Vercel, Render, Neon, operations
├─ 13-progress.md                # Development progress and decisions log
├─ adr/
│  ├─ README.md                  # ADR process and index
│  └─ 0001-example.md            # Numbered, immutable decision records
└─ diagrams/                     # Optional Mermaid sources or exported images
```

### 3.1 Document responsibilities

| Document | Answers | Primary consumers |
| --- | --- | --- |
| Project overview | What are we building, for whom, and why? | Everyone |
| SRS | What must the system do, and how well? | Product, engineering, testing |
| Business rules | What is always true in the domain? | Engineering, testing |
| Architecture | How is the system structured and why? | Engineering, reviewers |
| Database design | What data exists, with which constraints? | Backend, database, testing |
| API specification | What is the contract between web and API? | Frontend, backend, testing |
| User flows | How do users complete their goals? | Product, frontend, testing |
| Design system | What are the visual and interaction standards? | Frontend, design |
| Security plan | What are the threats and controls? | Engineering, reviewers |
| Testing plan | How is correctness verified? | Engineering, testing |
| Roadmap | In what order is work delivered? | Everyone |
| Deployment plan | How does it run in each environment? | Engineering, operations |
| Progress | What is done, blocked, or decided? | Everyone |
| ADRs | Why was a significant decision made? | Engineering, future maintainers |

---

## 4. Current state

Milestone 01 created only the project foundation:

| Item | State |
| --- | --- |
| `AGENTS.md` | Created |
| `docs/README.md` | Created |
| `.gitignore` | Created |
| `.env.example` | Created with empty placeholders |
| Application code | None |
| Dependencies | None installed |
| Database | None created |
| Next.js / Express / Prisma | Not initialized |

All documents other than this index are **Planned** unless a file exists and
declares another status.

### 4.1 Milestone 01 completion

- Project instructions established.
- Documentation structure agreed at the index level.
- Secret and artifact exclusions established.
- No features implemented.

---

## 5. Documentation conventions

### 5.1 File naming

- Use lowercase `kebab-case`.
- Prefix top-level documents with a two-digit number to preserve reading order.
- ADRs use `NNNN-short-title.md`, for example `0003-seat-overlap-constraint.md`.
- Do not rename a published document without updating every link.

### 5.2 Required header

Every substantive document should start with:

```markdown
# Title

- **Status:** Draft | In review | Approved | Superseded
- **Last updated:** YYYY-MM-DD
- **Owner:** role or person
- **Related:** links to rules, ADRs, or documents
```

### 5.3 Stable identifiers

- Business rules: `BR-001`, `BR-002`, ...
- Security controls: `SEC-001`, `SEC-002`, ...
- Architecture decisions: `ADR-0001`, `ADR-0002`, ...
- Requirements: `FR-###` for functional and `NFR-###` for non-functional.

Identifiers are never reused. If a rule is removed, mark it as retired and
explain why.

### 5.4 Single source of truth

- Business behavior is defined once in `03-business-rules.md`.
- Security controls are defined once in `09-security-plan.md`.
- Architectural decisions are recorded in ADRs.
- Other documents link to these sources instead of copying them.
- `AGENTS.md` contains the engineering baseline; detailed specifications belong
  in `docs/`.

### 5.5 Diagrams

- Prefer Mermaid in Markdown so diagrams are reviewable in pull requests.
- Keep diagrams small and focused.
- Name diagrams and describe their assumptions.
- Update diagrams when behavior changes.

### 5.6 ADR process

Each ADR contains:

1. Title and status
2. Date
3. Context
4. Decision
5. Consequences (positive, negative, risks)
6. Alternatives considered
7. Links to related rules and documents

ADRs are immutable once accepted. To change a decision, create a new ADR that
supersedes the old one. Never rewrite an accepted ADR's decision.

### 5.7 Accuracy

- Do not describe planned behavior as implemented.
- Do not include real secrets, credentials, or passenger data.
- Do not include unverified package versions.
- Mark assumptions explicitly.
- Update the last-updated date when content changes materially.

---

## 6. Documentation workflow

For each milestone:

1. Read `AGENTS.md` and the relevant documents.
2. Update requirements and rules before or alongside implementation.
3. Record significant decisions as ADRs before implementation.
4. Update the API and database documents with the actual contract.
5. Update `13-progress.md` at the end of the milestone.
6. Report documentation changes in the task summary.

Documentation is part of the definition of done. A milestone is not complete
while its documents contradict the code.

---

## 7. Planned documents and sequencing

| Milestone | Documents expected |
| --- | --- |
| M01 | `AGENTS.md`, `docs/README.md`, `.gitignore`, `.env.example` |
| M02 | Project overview, architecture baseline, ADR for repository/tooling |
| M03 | SRS, business rules, database design, API specification, user flows, security plan, testing plan, roadmap, deployment plan, ADR index |
| M04 | Authentication and RBAC sections in security plan and API spec |
| M05 | Final database design, seed data documentation, seat inventory ADR |
| M06-M10 | User flows, API updates, booking and payment ADRs, progress log |
| M11 | Operator/admin flows and authorization matrix |
| M12 | Security review, accessibility report, test coverage summary |
| M13 | Deployment runbook and operational checklist |

This sequencing is a plan, not approval to start any milestone.

---

## 8. Open documentation decisions

The following are not yet decided and must be approved before the related
documents are finalized:

- Final product name and visual identity.
- Whether documentation uses a static site generator or plain Markdown.
- OpenAPI source of truth: hand-written YAML versus generated from code.
- English-only versus English and Bengali localization.
- Diagram export policy.
- Documentation ownership and review cadence.
- Data retention and account deletion policy.

See `AGENTS.md` section 19 for architectural decisions that block
implementation.

---

## 9. Related files

- [`../AGENTS.md`](../AGENTS.md) - engineering rules and agent workflow
- [`../.gitignore`](../.gitignore) - ignored secrets, dependencies, and artifacts
- [`../.env.example`](../.env.example) - empty environment variable template
