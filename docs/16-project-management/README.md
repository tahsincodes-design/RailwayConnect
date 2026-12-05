# Project Management Plan

- **Status:** Approved (process) / **Proposed** (sequencing)
- **Last updated:** 2026-12-06
- **Phase:** L — Roadmap and delivery
- **Related:** [`backlog.md`](backlog.md), [`../05-mvp-scope.md`](../05-mvp-scope.md), [`../17-pre-code-review/readiness-report.md`](../17-pre-code-review/readiness-report.md), [`AGENTS.md`](../../AGENTS.md) §18

> **No calendar estimates are given.** Any duration or velocity figure would be
> invented: there is no team, no history, and no baseline. This plan sequences
> work by dependency and risk instead of pretending to forecast dates.

---

## 1. Sequencing principles

1. **Unblock decisions before building on them.** A milestone with an unresolved
   blocking `OQ` does not start.
2. **Prove the risky invariant first.** Segment overlap is the hardest
   correctness problem; it is tested before booking and payment are built.
3. **Vertical slices over horizontal layers.** Each milestone ends with something
   demonstrable.
4. **Security is continuous.** Authorization tests ship with the route that needs
   them, not in a hardening phase.
5. **No milestone starts automatically.** Each one needs approval
   (`AGENTS.md` §18).

---

## 2. Milestone dependency graph

```mermaid
flowchart LR
    M01["M01<br/>Instructions + docs"] --> M02["M02<br/>Monorepo scaffold"]
    M02 --> M03["M03<br/>Documentation baseline"]
    M03 --> M04["M04<br/>Auth + RBAC"]
    M04 --> M05["M05<br/>Domain schema + seed"]
    M05 --> M06["M06<br/>Search + schedules"]
    M05 --> M07["M07<br/>Segment inventory + holds"]
    M06 --> M07
    M07 --> M08["M08<br/>Bookings + PNR"]
    M08 --> M09["M09<br/>Sandbox payments"]
    M09 --> M10["M10<br/>Tickets + cancellation"]
    M10 --> M11["M11<br/>Operator + admin"]
    M11 --> M12["M12<br/>Hardening + E2E"]
    M12 --> M13["M13<br/>Deployment"]

    M03 -.->|"blocks on OQ-023"| GATE1{{"Decision gate"}}
    M05 -.->|"blocks on ADR-0008, ADR-0009"| GATE2{{"Decision gate"}}
    M09 -.->|"blocks on OQ-005, ADR-0010"| GATE3{{"Decision gate"}}
```

Diamonds are decision gates: the milestone cannot start until the referenced
decision is accepted.

---

## 3. Milestones

| ID | Scope | Entry criteria | Exit criteria | Status |
| --- | --- | --- | --- | --- |
| M01 | Instructions, `.gitignore`, documentation foundation | — | `AGENTS.md`, `.env.example`, `.gitignore` exist | Complete |
| M02 | Monorepo scaffold, strict TS, lint, format, CI baseline | M01 complete | Lint, typecheck, and an empty test suite run in CI | Not started |
| M03 | Documentation baseline: SRS, rules, architecture, ERD, API, ADRs | M02 complete | Every required document exists and is Approved | Partially complete (this milestone) |
| M04 | Authentication, sessions, RBAC, passenger registration | M03 approved | Register/login/logout work; role matrix tests pass | Not started |
| M05 | Domain schema and synthetic seed | M04 complete | Migrations apply; constraint exists; seed is idempotent | Not started |
| M06 | Journey search and schedule browsing | M05 complete | Search returns correct trips, fares, and availability | Not started |
| M07 | Segment availability and holds | M06 complete | Overlap tests pass repeatedly on real PostgreSQL | Not started |
| M08 | Booking creation, PNR, passenger details | M07 complete | A hold converts to exactly one booking, idempotently | Not started |
| M09 | Sandbox payments, webhook verification, idempotency, reconciliation | M08 complete | Every payment rejection branch tested | Not started |
| M10 | Digital ticket, booking management, cancellation | M09 complete | Ticket valid only for a confirmed booking | Not started |
| M11 | Operator and administrator workflows | M10 complete | Catalog, trips, users, audit all enforced and tested | Not started |
| M12 | Security hardening, accessibility, performance, E2E coverage | M11 complete | Security checklist sections 1–9 pass or are recorded | Not started |
| M13 | Deployment to Vercel, Render, Neon; runbook | M12 complete | Smoke test passes in the demo environment | Not started |

**M03 note.** This pre-code documentation milestone delivers the M03 scope. It is
not marked complete because `OQ-023` (rule-ID reconciliation) is unresolved and
`AGENTS.md` must be updated with owner approval.

---

## 4. Definition of Ready

A backlog item may start only when all of the following are true:

- The user story or requirement ID exists and is approved.
- Acceptance criteria are written and testable.
- Blocking decisions are resolved and recorded.
- Dependencies are merged or explicitly stubbed.
- The API contract for the endpoint exists.
- The data model is documented.
- Security and authorization requirements are stated.
- The test cases for the item exist in the RTM.

An item that fails any of these is returned to refinement, not started.

---

## 5. Definition of Done

Extends `AGENTS.md` §17.

- Scope implemented; unrelated files untouched.
- TypeScript strict passes; lint passes.
- New tests written and **executed**, with the exact command and result reported.
- Authorization and ownership tests included for every protected route.
- Error, loading, empty, and success states handled for UI work.
- Accessibility checked for UI work.
- Migration reviewed, with a forward-fix plan.
- Documentation and ADRs updated in the same change.
- No secrets, real data, or live credentials introduced.
- No commit, push, or deploy without approval.

---

## 6. Working agreement

| Rule | Detail |
| --- | --- |
| Branch naming | `feat/...`, `fix/...`, `docs/...`, `chore/...` |
| Commit style | Conventional Commits |
| Review | One human review minimum; the reviewer checks tests were actually run |
| WIP limit | One milestone in progress at a time |
| Blocked items | Escalate the blocking decision, do not work around it |
| Scope changes | Require an explicit decision and a documentation update |

---

## 7. Risk-based ordering rationale

| Order | Why this order |
| --- | --- |
| Auth before domain | Every later route needs a principal and a role |
| Schema before search | Search is a query over the schema |
| Inventory before booking | A booking without a correct hold is meaningless |
| Booking before payment | Payment confirms a booking that must already be correct |
| Payments before tickets | A ticket exists only after confirmation |
| Admin after passenger flows | Operator tooling depends on the domain being stable |
| Hardening last, but not only last | Controls ship with each milestone; M12 verifies them |

---

## 8. Decision gates

| Gate | Blocks | Decision | Owner |
| --- | --- | --- | --- |
| G1 | M02 | `ADR-0001` repository strategy | Owner |
| G2 | M04 | `ADR-0005` auth placement, `OQ-010` | Owner |
| G3 | M05 | `ADR-0008` inventory model, `ADR-0009` constraint, `OQ-006` | Owner |
| G4 | M07 | `ADR-0007` transaction strategy, `OQ-024`, `OQ-025` | Owner |
| G5 | M09 | `ADR-0010` payment verification, `OQ-005` | Owner |
| G6 | M10 | `OQ-004` cancellation policy, `OQ-012` ticket format | Owner |
| G7 | M13 | `ADR-0012` deployment, `OQ-028` backup, `OQ-031` cost | Owner |

No gate is pre-approved by this document.

---

## 9. Progress reporting

At the end of each milestone, the report must state:

1. Scope delivered and scope not delivered.
2. Commands run and their actual output.
3. Files created and modified.
4. Decisions made and decisions still open.
5. Known limitations and follow-ups.
6. The recommended next milestone — without starting it.

---

## 10. What this plan deliberately omits

| Omitted | Why |
| --- | --- |
| Calendar dates | Would be fabricated |
| Story points | No baseline to calibrate against |
| Velocity | No history |
| Team allocation | Single-owner project |
| Cost forecast beyond free tiers | `OQ-031` is open |
| Burn-down charts | Meaningless without estimates |

Stating the omission is more useful than inventing numbers that would be treated
as commitments.
