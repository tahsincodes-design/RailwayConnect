# Multi-Agent Development Environment

- **Status:** Approved (configuration), Proposed (usage conventions)
- **Last updated:** 2026-12-06
- **Phase:** Post pre-code review — agent environment setup
- **Related:** [`../README.md`](../README.md), [`../../AGENTS.md`](../../AGENTS.md), [`../../opencode.jsonc`](../../opencode.jsonc), [`../17-pre-code-review/readiness-report.md`](../17-pre-code-review/readiness-report.md)

> RailConnect is developed by a set of specialized OpenCode agents instead of one
> general-purpose assistant. This document defines who they are, what they may
> touch, how they are coordinated, and how to invoke them.
>
> Agent configuration is additive. It does not change the stack, the requirements,
> or any approved decision in `AGENTS.md` and `docs/`.

---

## 1. Purpose

A single general-purpose agent tends to mix concerns: it designs, implements,
reviews its own work, and declares it correct. RailConnect has three properties
that make that risky:

1. **A hard inventory invariant.** A seat must never be allocated to overlapping
   segments of the same trip, and the database is the final arbiter (`BR-004`,
   `BR-005`).
2. **Money and identity.** Payment idempotency and authorization errors are not
   recoverable with a follow-up commit.
3. **Documentation-first governance.** Approved requirements and ADRs must not be
   silently rewritten to match whatever was built.

Specialization gives each concern an owner, a permission boundary, and a stopping
condition. The Orchestrator coordinates; specialists execute; reviewers are
read-only.

### 1.1 What this environment is not

- It is not a runtime for the application. No application code exists.
- It does not grant approval for any milestone. The pre-code gate in
  [`../17-pre-code-review/readiness-report.md`](../17-pre-code-review/readiness-report.md) §18
  is unchanged.
- It does not replace the precedence rules in `AGENTS.md` §1.2.

---

## 2. Directory structure

```text
RailwayConnect/
├── .opencode/
│   └── agents/
│       ├── orchestrator.md              # primary
│       ├── planner.md                   # primary, read-only
│       ├── architecture/
│       │   ├── system-architect.md
│       │   ├── requirements-analyst.md
│       │   └── api-architect.md
│       ├── development/
│       │   ├── frontend-engineer.md
│       │   ├── backend-engineer.md
│       │   ├── database-engineer.md
│       │   ├── authentication-engineer.md
│       │   ├── railway-domain-engineer.md
│       │   ├── reservation-engineer.md
│       │   ├── payment-engineer.md
│       │   └── integration-engineer.md
│       ├── design/
│       │   ├── ui-ux-designer.md
│       │   ├── design-system-engineer.md
│       │   └── accessibility-specialist.md
│       ├── quality/
│       │   ├── security-engineer.md
│       │   ├── test-engineer.md
│       │   ├── code-reviewer.md
│       │   ├── debugging-engineer.md
│       │   └── performance-engineer.md
│       └── operations/
│           ├── devops-engineer.md
│           ├── documentation-engineer.md
│           └── project-manager.md
├── opencode.jsonc
├── AGENTS.md
└── docs/
```

OpenCode derives an agent ID from the file path, so
`.opencode/agents/development/reservation-engineer.md` becomes
`development/reservation-engineer`. No `name` override is used, which keeps the
ID and the file location in sync.

---

## 3. Agent inventory

**24 agents: 2 primary, 22 subagents.**

### 3.1 Primary agents

| ID | Mode | Purpose |
| --- | --- | --- |
| `orchestrator` | `primary` | Default agent. Plans, delegates, enforces gates, reports. |
| `planner` | `all` | Read-only planning. Selectable directly and launchable by the Orchestrator. |

`planner` uses `mode: all` rather than `primary` keyed only, because the documented
workflow requires the Orchestrator to delegate planning. In OpenCode V2 a
`primary`-only agent cannot be launched through the `subagent` tool; `all` keeps it
usable as a primary agent and as a delegated planner. Its permissions still deny
every edit.

### 3.2 Architecture

| ID | Purpose |
| --- | --- |
| `architecture/system-architect` | HLD, LLD, module boundaries, ADRs, diagrams |
| `architecture/requirements-analyst` | SRS, rules, stories, acceptance criteria, traceability (read-only) |
| `architecture/api-architect` | REST contract, OpenAPI, errors, idempotency |

### 3.3 Development

| ID | Purpose |
| --- | --- |
| `development/frontend-engineer` | Next.js App Router, React, Tailwind, shadcn/ui, TanStack Query |
| `development/backend-engineer` | Express, services, validation, error handling |
| `development/database-engineer` | Prisma, PostgreSQL, constraints, migrations, seed |
| `development/authentication-engineer` | Better Auth, sessions, RBAC, ownership |
| `development/railway-domain-engineer` | Stations, routes, trips, fares, segments |
| `development/reservation-engineer` | Availability, holds, expiry, booking lifecycle, locking |
| `development/payment-engineer` | Sandbox payments, webhooks, idempotency, refunds |
| `development/integration-engineer` | Contract compatibility, auth wiring, error propagation |

### 3.4 Design

| ID | Purpose |
| --- | --- |
| `design/ui-ux-designer` | Journeys, wireframes, layout, interaction patterns |
| `design/design-system-engineer` | Tokens, primitives, shadcn/ui variants |
| `design/accessibility-specialist` | WCAG 2.2 AA review (read-only) |

### 3.5 Quality

| ID | Purpose |
| --- | --- |
| `quality/security-engineer` | Threat model, authz, injection, secrets, payment abuse (read-only) |
| `quality/test-engineer` | Unit, integration, API, concurrency, E2E |
| `quality/code-reviewer` | Quality and compliance review (read-only) |
| `quality/debugging-engineer` | Root-cause analysis and minimal fixes |
| `quality/performance-engineer` | Query plans, rendering, bundle, load (read-only) |

### 3.6 Operations

| ID | Purpose |
| --- | --- |
| `operations/devops-engineer` | Environments, CI/CD, deploy configuration, backups |
| `operations/documentation-engineer` | Docs, ADRs, diagrams, progress records |
| `operations/project-manager` | Milestones, backlog, risks, readiness |

---

## 4. Responsibility matrix

`P` = primary owner, `S` = supporting, `R` = reviewer only, `–` = not involved.

| Concern | Orchestrator | Planner | System Architect | Requirements Analyst | API Architect |
| --- | --- | --- | --- | --- | --- |
| Scope and sequencing | P | S | – | S | – |
| Requirements | – | S | – | P | – |
| Architecture and ADRs | S | – | P | S | S |
| API contract | S | – | S | S | P |
| Data model | S | – | S | – | S |
| Reservation correctness | S | – | S | – | S |
| Payment integrity | S | – | S | – | S |
| Security posture | S | S | S | – | S |
| Verification | S | – | – | – | – |
| Documentation | S | – | S | S | S |

| Concern | Frontend | Backend | Database | Auth | Railway | Reservation | Payment | Integration |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| UI implementation | P | – | – | S | – | – | – | S |
| API implementation | – | P | S | S | S | S | S | S |
| Schema and constraints | – | S | P | S | S | S | S | – |
| Sessions and roles | S | S | S | P | – | – | – | S |
| Catalog, trips, fares | S | S | S | – | P | S | – | – |
| Availability and holds | S | S | S | – | S | P | S | – |
| Payments and refunds | S | S | S | – | – | S | P | – |
| Cross-module wiring | S | S | – | S | – | – | – | P |

| Concern | UI/UX | Design System | Accessibility | Security | Test | Reviewer | Debug | Performance | DevOps | Docs | PM |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Screens and flows | P | S | R | – | S | – | – | – | – | S | – |
| Tokens and primitives | S | P | R | – | – | – | – | – | – | S | – |
| Accessibility | S | S | P | – | S | – | – | – | – | – | – |
| Threats and controls | – | – | – | P | S | S | – | – | S | S | – |
| Test coverage | – | – | – | S | P | S | S | – | – | – | S |
| Code quality | – | – | – | – | S | P | – | – | – | – | – |
| Failure diagnosis | – | – | – | – | S | – | P | – | S | – | – |
| Performance | – | – | – | – | – | – | – | P | S | – | – |
| Environments and CI | – | – | – | S | S | – | S | – | P | – | S |
| Documentation | S | S | – | S | S | – | – | – | S | P | S |
| Milestones and backlog | S | – | – | – | – | – | – | – | – | S | P |

---

## 5. Permission matrix

OpenCode V2 evaluates `permissions` as ordered rules where the **last match wins**.
Every agent inherits the base policy (allow everything, ask for `*.env`). The
project-level rules in `opencode.jsonc` apply first, then the agent's own rules.

Project-wide rules, identical for every agent:

| Action | Rule | Reason |
| --- | --- | --- |
| `shell` | `*` → `ask` | Every command is a decision |
| `shell` | read-only git, lint, typecheck, test, build, `prisma validate` → `allow` | Routine verification |
| `shell` | `git push`, `git commit`, `git reset --hard`, `git clean`, `git rebase`, `gh pr create`, `npm publish` → `deny` | Never automatic |
| `shell` | `vercel`, `render`, `prisma migrate deploy`, `prisma migrate reset`, `prisma db push` → `deny` | No deployment, no destructive DB |
| `external_directory` | `*` → `ask` | No silent access outside the project |

Per-agent overrides:

| Agent | Edit | Shell | Subagents |
| --- | --- | --- | --- |
| `orchestrator` | allow (coordination only) | project rules | allow `architecture/*`, `development/*`, `design/*`, `quality/*`, `operations/*`, `planner`, `explore`; deny everything else |
| `planner` | **deny** | project rules | deny |
| `architecture/system-architect` | `docs/07-architecture/**`, `docs/08-diagrams/**` | project rules | deny |
| `architecture/requirements-analyst` | **deny** | project rules | deny |
| `architecture/api-architect` | `docs/10-api/**` | project rules | deny |
| `design/accessibility-specialist` | **deny** | project rules | deny |
| `design/ui-ux-designer` | `docs/12-ui-ux/**` | project rules | deny |
| `design/design-system-engineer` | `apps/web/**`, `docs/12-ui-ux/**` | project rules | deny |
| `development/frontend-engineer` | `apps/web/**`, `packages/shared/**` | project rules | deny |
| `development/backend-engineer` | `apps/api/**`, `packages/shared/**` | project rules | deny |
| `development/database-engineer` | `prisma/**`, `docs/09-database/**`, `packages/shared/**` | project rules | deny |
| `development/authentication-engineer` | `apps/api/**`, `apps/web/**`, `packages/shared/**` | project rules | deny |
| `development/railway-domain-engineer` | `apps/api/**`, `packages/shared/**` | project rules | deny |
| `development/reservation-engineer` | `apps/api/**`, `prisma/**`, `packages/shared/**` | project rules | deny |
| `development/payment-engineer` | `apps/api/**`, `prisma/**`, `packages/shared/**` | project rules | deny |
| `development/integration-engineer` | `apps/**`, `packages/shared/**` | project rules | deny |
| `quality/security-engineer` | **deny** | project rules | deny |
| `quality/code-reviewer` | **deny** | project rules | deny |
| `quality/performance-engineer` | **deny** | project rules | deny |
| `quality/test-engineer` | `tests/**`, `e2e/**`, `apps/**/__tests__/**`, `**/*.test.ts`, `**/*.spec.ts`, `docs/14-testing/**`, test configs | project rules | deny |
| `quality/debugging-engineer` | `apps/**`, `packages/**` | project rules | deny |
| `operations/devops-engineer` | `.github/**`, `scripts/**`, `docs/15-infrastructure/**`, root build configs, `.env.example` files, `.gitignore` | project rules | deny |
| `operations/documentation-engineer` | `docs/**`, `README.md`, `AGENTS.md` | project rules | deny |
| `operations/project-manager` | `docs/16-project-management/**`, `docs/PROGRESS.md` | project rules | deny |

Every editing agent first receives `edit * → deny` and then explicit allows, so an
unlisted path stays read-only. Read-only agents have no allow rule at all.

### 5.1 Temperature and model

`AGENTS.md` and the task brief ask for lower temperature on architecture, security,
database, and review work. **OpenCode V2 does not apply per-agent `temperature`:**
V1's `temperature`, `tools`, and `permission` fields are deprecated, and the V2
`request.body` overlay is preserved but not yet sent with model requests.

Configuration therefore does not claim a temperature it cannot enforce. Two
substitutes are used instead:

1. **`steps` limits** bound how long an agent can drift (`8`–`24`).
2. **Deterministic prompts** define fixed workflows, required sections, and explicit
   stopping conditions.

No `model` is hardcoded. Every agent inherits the session model. When per-model
variants are confirmed for the configured provider, a model can be assigned per
agent without editing prompts.

---

## 6. Why the delegation graph cannot loop

```mermaid
flowchart LR
    subgraph Coord["Coordination"]
        ORC["orchestrator"]
        PLN["planner"]
    end
    subgraph Spec["Specialists"]
        ARCH["architecture/*"]
        DEV["development/*"]
        DES["design/*"]
        QUA["quality/*"]
        OPS["operations/*"]
    end
    ORC --> PLN
    ORC --> ARCH
    ORC --> DEV
    ORC --> DES
    ORC --> QUA
    ORC --> OPS
    PLN -. "report only" .-> ORC
    ARCH -. "report only" .-> ORC
    DEV -. "report only" .-> ORC
    DES -. "report only" .-> ORC
    QUA -. "report only" .-> ORC
    OPS -. "report only" .-> ORC
```

- Only `orchestrator` holds `subagent` allow rules.
- Every specialist and `planner` has `subagent * → deny`.
- `experimental.subagent_depth` is `1`, so a subagent cannot start another subagent
  even if a rule were added by mistake.

The dashed edges are reports, not tool calls. A specialist returns text to its
parent; it never launches a peer.

---

## 7. Collaboration workflow

### 7.1 Multi-agent architecture

**Diagram `MA-01` — Multi-agent architecture**

```mermaid
flowchart TB
    PO["Project Owner"]

    subgraph Primary["Primary agents"]
        ORC["orchestrator<br/>coordination and gates"]
        PLN["planner<br/>read-only planning"]
    end

    subgraph Architecture["architecture/"]
        SA["system-architect"]
        RA["requirements-analyst"]
        AA["api-architect"]
    end

    subgraph Development["development/"]
        FE["frontend-engineer"]
        BE["backend-engineer"]
        DB["database-engineer"]
        AU["authentication-engineer"]
        RW["railway-domain-engineer"]
        RS["reservation-engineer"]
        PY["payment-engineer"]
        IN["integration-engineer"]
    end

    subgraph Design["design/"]
        UX["ui-ux-designer"]
        DS["design-system-engineer"]
        AX["accessibility-specialist"]
    end

    subgraph Quality["quality/"]
        SE["security-engineer"]
        TE["test-engineer"]
        CR["code-reviewer"]
        DG["debugging-engineer"]
        PF["performance-engineer"]
    end

    subgraph Operations["operations/"]
        DO["devops-engineer"]
        DE["documentation-engineer"]
        PM["project-manager"]
    end

    PO -->|"request and approval"| ORC
    PO -.->|"direct planning"| PLN
    ORC --> SA
    ORC --> RA
    ORC --> AA
    ORC --> FE
    ORC --> BE
    ORC --> DB
    ORC --> AU
    ORC --> RW
    ORC --> RS
    ORC --> PY
    ORC --> IN
    ORC --> UX
    ORC --> DS
    ORC --> AX
    ORC --> SE
    ORC --> TE
    ORC --> CR
    ORC --> DG
    ORC --> PF
    ORC --> DO
    ORC --> DE
    ORC --> PM
```

### 7.2 Agent hierarchy

**Diagram `MA-02` — Agent hierarchy and file location**

```mermaid
flowchart TD
    ROOT[".opencode/agents/"]
    ROOT --> O["orchestrator.md<br/>primary"]
    ROOT --> P["planner.md<br/>all, read-only"]
    ROOT --> A["architecture/"]
    ROOT --> D["development/"]
    ROOT --> G["design/"]
    ROOT --> Q["quality/"]
    ROOT --> OP["operations/"]

    A --> A1["system-architect"]
    A --> A2["requirements-analyst"]
    A --> A3["api-architect"]

    D --> D1["frontend-engineer"]
    D --> D2["backend-engineer"]
    D --> D3["database-engineer"]
    D --> D4["authentication-engineer"]
    D --> D5["railway-domain-engineer"]
    D --> D6["reservation-engineer"]
    D --> D7["payment-engineer"]
    D --> D8["integration-engineer"]

    G --> G1["ui-ux-designer"]
    G --> G2["design-system-engineer"]
    G --> G3["accessibility-specialist"]

    Q --> Q1["security-engineer"]
    Q --> Q2["test-engineer"]
    Q --> Q3["code-reviewer"]
    Q --> Q4["debugging-engineer"]
    Q --> Q5["performance-engineer"]

    OP --> O1["devops-engineer"]
    OP --> O2["documentation-engineer"]
    OP --> O3["project-manager"]
```

### 7.3 Task delegation workflow

**Diagram `MA-03` — Delegation from request to consolidated report**

```mermaid
sequenceDiagram
    actor Owner as Project Owner
    participant O as orchestrator
    participant P as planner
    participant S as specialist
    participant R as reviewer

    Owner->>O: request with acceptance criteria
    O->>O: check milestone gate and scope
    O->>P: plan this work
    P-->>O: tasks, dependencies, risks
    O->>S: delegated brief with file boundary
    S-->>O: implementation report
    O->>R: review this change
    R-->>O: findings and verdict
    alt blocking finding
        O->>S: rework within the same boundary
        S-->>O: updated report
    end
    O-->>Owner: consolidated result, verified and unverified
```

Delegation rules:

1. The brief names the goal, the inputs, the allowed files, and the acceptance check.
2. One file has one writer per round.
3. Parallel delegation is allowed only for disjoint file sets.
4. A specialist never reports to the owner directly.
5. A review finding returns to the owning specialist, not to the reviewer.

### 7.4 Feature implementation workflow

**Diagram `MA-04` — Feature implementation with review gates**

```mermaid
flowchart TD
    START["Owner request"] --> GATE{"Milestone approved?"}
    GATE -->|"no"| STOP["Stop and report the gate"]
    GATE -->|"yes"| PLAN["planner: decompose and sequence"]
    PLAN --> DESIGN{"Architecture or contract affected?"}
    DESIGN -->|"yes"| ARCH["system-architect / api-architect"]
    DESIGN -->|"no"| IMPL
    ARCH --> IMPL["owning engineer implements"]
    IMPL --> TEST["test-engineer proves behaviour"]
    TEST --> SEC["security-engineer reviews"]
    SEC --> REV["code-reviewer reviews"]
    REV --> FIND{"Blocking finding?"}
    FIND -->|"yes"| IMPL
    FIND -->|"no"| DOC["documentation-engineer updates docs"]
    DOC --> PM["project-manager records progress"]
    PM --> REPORT["orchestrator reports to owner"]
```

### 7.5 Code review and testing workflow

**Diagram `MA-05` — Review and verification sequence**

```mermaid
sequenceDiagram
    participant O as orchestrator
    participant T as test-engineer
    participant S as security-engineer
    participant C as code-reviewer
    participant D as documentation-engineer

    O->>T: run the assigned cases
    T-->>O: commands, output, pass/fail/blocked
    O->>S: review trust boundaries
    S-->>O: findings by severity
    O->>C: review the diff
    C-->>O: verdict and findings
    alt any critical or high finding
        O->>O: send back to the owning engineer
    else clean
        O->>D: update the affected documents
        D-->>O: files changed and counts verified
    end
```

Rules: no test result is accepted without an executed command; a reviewer cannot
approve its own implementation; security review is mandatory for auth, payment,
and personal-data changes.

### 7.6 Bug investigation workflow

**Diagram `MA-06` — Root-cause path**

```mermaid
flowchart TD
    BUG["Failure reported"] --> REPRO{"Reproducible?"}
    REPRO -->|"no"| INFO["Collect logs, input, environment"]
    INFO --> REPRO
    REPRO -->|"yes"| BISECT["debugging-engineer narrows the cause"]
    BISECT --> LAYER{"Which layer?"}
    LAYER -->|"database"| DB["database-engineer"]
    LAYER -->|"auth or session"| AU["authentication-engineer"]
    LAYER -->|"environment or pipeline"| DO["devops-engineer"]
    LAYER -->|"application logic"| OWN["owning engineer"]
    DB --> FIX["smallest reliable fix"]
    AU --> FIX
    DO --> FIX
    OWN --> FIX
    FIX --> REG["regression test via test-engineer"]
    REG --> VERIFY{"Failure gone and suite green?"}
    VERIFY -->|"no"| BISECT
    VERIFY -->|"yes"| NOTE["document the failure mode"]
```

### 7.7 Railway reservation development workflow

**Diagram `MA-07` — Seat reservation change, end to end**

```mermaid
sequenceDiagram
    participant O as orchestrator
    participant P as planner
    participant SA as system-architect
    participant RW as railway-domain-engineer
    participant DB as database-engineer
    participant RS as reservation-engineer
    participant BE as backend-engineer
    participant FE as frontend-engineer
    participant SE as security-engineer
    participant TE as test-engineer

    O->>P: plan the reservation change
    P-->>O: tasks, invariants, risky cases
    O->>SA: confirm the design still holds
    SA-->>O: constraints and ADR impact
    O->>RW: validate segment and stop rules
    RW-->>O: domain verdict
    O->>DB: constraint, index, transaction shape
    DB-->>O: SQL and isolation decision
    O->>RS: implement hold, expiry, confirmation
    RS-->>O: transactional services
    O->>BE: expose the endpoints
    BE-->>O: routes and validation
    O->>FE: seat selection against the contract
    FE-->>O: UI states including conflict recovery
    O->>SE: review abuse and ownership
    SE-->>O: findings
    O->>TE: run overlap and concurrency cases
    TE-->>O: executed results
```

This is the reference workflow for the riskiest feature in the product. It exists
because a UI that filters seats is not a correctness mechanism; only the database
constraint and the transaction are.

---

## 8. Agent selection guidelines

| Task | Start with | Then |
| --- | --- | --- |
| Unclear request, large change | `planner` | `orchestrator` routes the result |
| Requirement ambiguity | `architecture/requirements-analyst` | owner decision |
| Module or integration design | `architecture/system-architect` | `api-architect` if a contract changes |
| New endpoint | `architecture/api-architect` | `backend-engineer` |
| UI screen | `design/ui-ux-designer` | `frontend-engineer`, then `accessibility-specialist` |
| Styling or primitive | `design/design-system-engineer` | `accessibility-specialist` |
| Schema, index, migration | `development/database-engineer` | `reservation-engineer` or `payment-engineer` |
| Availability, holds, booking | `development/reservation-engineer` | `test-engineer` |
| Auth or permission | `development/authentication-engineer` | `security-engineer` |
| Payment or refund | `development/payment-engineer` | `security-engineer` |
| Catalog, trip, fare | `development/railway-domain-engineer` | `backend-engineer` |
| Frontend and backend disagree | `development/integration-engineer` | owning engineer |
| Failing build or runtime error | `quality/debugging-engineer` | owning engineer |
| Before merge | `quality/code-reviewer` | `security-engineer` when sensitive |
| Slow query or slow page | `quality/performance-engineer` | owning engineer |
| CI, environment, deploy | `operations/devops-engineer` | owner approval |
| Doc drift | `operations/documentation-engineer` | – |
| Milestone status | `operations/project-manager` | – |

Do not launch every agent for a small change. A single-file fix needs one
implementer and one reviewer, not a full pipeline.

### 8.1 Milestone gate

Before any implementation delegation, confirm:

| Gate | Source | Current state |
| --- | --- | --- |
| `OQ-023` rule-ID reconciliation | `docs/17-pre-code-review/decision-register.md` | Open |
| `OQ-024` concurrency control | same | Open |
| `OQ-025` hold/payment atomicity | same | Open |
| Proposed ADRs accepted or rejected | `docs/07-architecture/adr/README.md` | 5 proposed |
| Milestone numbering confirmed (`OQ-022`) | decision register | Open |

While any gate item is open, implementation agents may be launched only for
approved preparatory work, not for application development.

---

## 9. Execution boundaries

| Boundary | Rule |
| --- | --- |
| Repository | Work only inside the project. External paths require approval. |
| Files | One writer per file per round. Unlisted paths are read-only for that agent. |
| Shell | Ask by default; verification commands allowed; release, VCS write, and destructive DB commands denied. |
| Secrets | Never read `.env`, never print values, never commit credentials. |
| Database | No destructive statement, no shared database, no `db push`. |
| Git | No commit, push, rebase, or history rewrite. |
| Deployment | No deploy, provision, or paid service. |
| Scope | No new milestone, no unapproved dependency, no stack change. |
| Requirements | No silent rewrite of an approved requirement or ADR. |
| Evidence | No claimed test, render, or measurement that did not run. |

---

## 10. Example workflows

### 10.1 Adding a passenger-facing feature

```text
Orchestrator: "Add seat-selection conflict recovery to the booking flow."
1. planner            -> task list and contract dependencies
2. api-architect       -> confirm 409 SEAT_UNAVAILABLE handling
3. ui-ux-designer      -> conflict recovery state specification
4. frontend-engineer   -> implement the state
5. accessibility-specialist -> announce the conflict, verify keyboard path
6. code-reviewer       -> review
7. test-engineer       -> UI test for the recovery path
8. documentation-engineer -> update the page-API map
```

### 10.2 Changing a database constraint

```text
Orchestrator: "Tighten the active-allocation predicate."
1. system-architect    -> confirm ADR-0009 still holds
2. database-engineer   -> migration, predicate, index impact
3. reservation-engineer-> confirm hold and confirmation paths
4. test-engineer       -> overlap and concurrency suite on real PostgreSQL
5. security-engineer   -> confirm no bypass path
6. code-reviewer       -> review
```

### 10.3 Investigating a production-like defect

```text
Orchestrator: "Confirmation returns 500 after a slow payment."
1. debugging-engineer  -> reproduce, inspect logs and SQLSTATE
2. database-engineer   -> confirm transaction and lock behaviour
3. payment-engineer    -> confirm event handling and idempotency
4. reservation-engineer-> confirm hold state at confirmation time
5. test-engineer       -> regression case
6. documentation-engineer -> record the failure mode
```

---

## 11. Usage instructions

### 11.1 Selecting an agent

- The project default is `orchestrator` (`opencode.jsonc` → `default_agent`).
- Switch primary agent in the client agent picker, or start a session with the
  Orchestrator and let it delegate.
- Use `planner` directly for a read-only investigation or an implementation plan.
- Mention a specialist by ID: `use architecture/api-architect to review this
  endpoint`. The Orchestrator resolves it against its allowlist.

### 11.2 Writing a good request

Include: the goal, the affected area, the acceptance check, and any file that must
not change. The Orchestrator restates these before delegating.

### 11.3 What to expect in a report

Every specialist returns: scope, files changed, what it verified and how, what it
did not verify, and any decision it needs. A report without verification commands
is treated as incomplete.

### 11.4 After changing an agent file

Configuration reloads live. Use `/reload` if a new agent does not appear
immediately. No restart is required.

---

## 12. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Agent not listed | File not under `.opencode/agents/`, or frontmatter not closed with `---` | Check path and frontmatter delimiters |
| Agent listed but cannot be launched | `mode: primary` and it was requested as a subagent | Use `mode: all`, or select it as the primary agent |
| Delegation refused | Agent lacks a `subagent` allow rule | Add an allow rule in the Orchestrator frontmatter |
| Permission denied on a correct edit | Path not in the agent's allow list | Widen the specific rule, not `edit *` |
| Every shell command prompts | Project policy asks by default | Add a narrow allow rule, or approve once |
| Command fails with a scanner error | A `shell` deny rule applies to a compound command | Run the allowed part separately |
| Agent ignores its scope | Prompt lacks a stopping condition, or `steps` is too high | Tighten the prompt and lower `steps` |
| Two agents overwrote each other | Parallel work on the same file | Serialize and re-assign one owner |
| `.env` read prompts | Base policy asks for environment files | Expected; do not add an allow rule |

---

## 13. Validation record

Performed on 2026-12-06 with OpenCode `v2.3.0`.

| Check | Method | Result |
| --- | --- | --- |
| Frontmatter present and closed | Script over all 24 files | 24 / 24 |
| Frontmatter keys supported by V2 | Compare against the documented field set | 0 unsupported, 0 deprecated |
| Permission rule shape | Script: action/resource/effect present, effect valid | 0 malformed |
| JSONC parses | Strip full-line comments, then JSON parse | Valid |
| Agent IDs unique and path-derived | Directory walk | 24 unique, 0 duplicates |
| Primary and subagent counts | File inspection | 1 `primary`, 1 `all`, 22 `subagent` |
| Prompt sections present | 14 required headings per agent | 24 / 24 |
| Read-only agents have no edit allow | Rule inspection | 6 / 6 correct |
| Delegation permissions | Rule inspection | Orchestrator only |
| Agent discovery | `opencode debug agents` | 24 custom + 7 built-in |
| Config resolution | `opencode debug config` | `opencode.jsonc` loaded, `default_agent: orchestrator` |
| Documentation links | Relative link resolution | 0 broken |
| Mermaid rendering | – | **Not performed** (no renderer) |

`AGENTS.md` records the engineering rules this environment enforces; it was
extended, not rewritten.

### 13.1 Results

Verified on 2026-12-06 with OpenCode `v2.3.0`:

| Metric | Value |
| --- | --- |
| Agent files discovered | 24 |
| Custom IDs matching the directory structure | 24 |
| Primary-capable agents | 2 (`orchestrator` mode `primary`, `planner` mode `all`) |
| Subagents | 22 |
| Built-in agents preserved | 7 (`build`, `plan`, `general`, `explore`, `compaction`, `title`, `summary`) |
| Duplicate agent IDs | 0 |
| Unsupported or deprecated frontmatter keys | 0 |
| Global permission rules | 34 |
| `subagent_depth` | 1 |
| Broken internal links | 0 |

Not verifiable in this environment: rendered Mermaid output, and the runtime
behaviour of `default_agent` in a freshly created session (no model call was made).
