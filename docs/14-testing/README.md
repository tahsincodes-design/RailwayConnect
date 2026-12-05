# Testing Strategy

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** J — Test strategy
- **Related:** [`test-cases.md`](test-cases.md), [`rtm.md`](rtm.md), [`../13-security/checklist.md`](../13-security/checklist.md), [`AGENTS.md`](../../AGENTS.md) §13

> **No test has been executed.** There is no `package.json`, no test runner, and no
> database. Every count in this document describes the **planned** suite. The
> commands listed here do not exist yet and must not be reported as run.

---

## 1. Objectives

1. Prove the invariants that cannot be repaired after the fact: no overlapping
   seat allocation, no unverified confirmation, no duplicate payment effect.
2. Prove authorization and ownership on every protected route, not just the
   happy path.
3. Prove that the API is the source of truth for fare, availability, role, and
   payment status.
4. Catch regressions in state machines and money handling.
5. Keep the suite fast enough to run on every push.

---

## 2. Test levels

| Level | Tool | Scope | Database | Speed target |
| --- | --- | --- | --- | --- |
| Unit | Vitest | Pure functions: overlap, fare, PNR, state transitions, Zod schemas | None | < 2 s total |
| Integration | Vitest + Supertest | Express routes through services against a real disposable PostgreSQL | Real PostgreSQL | < 60 s total |
| End-to-end | Playwright | Critical passenger and operator journeys in a running app | Real PostgreSQL | < 5 min total |

**Rationale.** Unit tests are cheap but cannot prove a constraint. Integration
tests are the only place where `23P01`, transactions, and row locks are real.
Playwright covers what only a browser can show: the hold countdown, focus order,
and the seat map.

**No mocked database for invariants.** `AGENTS.md` §13.3 forbids simulating
overlap prevention with mocks. A mocked test proves the mock, not the product.

---

## 3. Environments

| Environment | Database | Data | Purpose |
| --- | --- | --- | --- |
| Unit | none | in-memory fixtures | Pure logic |
| Integration | disposable PostgreSQL database per run | seeded synthetic | Route and constraint behaviour |
| E2E | disposable PostgreSQL database | seeded synthetic | Browser journeys |
| CI | containerised PostgreSQL service | seeded synthetic | Automated gate |

**Rules**

- A test run creates its own database or schema and drops it afterwards.
- Tests never point at the demo or any shared database (`SEC-025`).
- `DATABASE_URL` for tests is a separate value from development.
- Migrations are applied from the committed migration history, not `db push`.
- Test database strategy is pending formal approval in `ADR-0008`.

---

## 4. Test data

| Rule | Detail |
| --- | --- |
| Synthetic only | No real passenger data (`BR-DATA-003`) |
| Deterministic | Fixed seed script, fixed station codes, fixed train numbers |
| Idempotent | Re-running the seed produces the same state |
| Scoped | Each test creates or cleans the rows it needs |
| Independent | No test depends on execution order |
| Minimal | Only the rows the assertion needs |

**Baseline fixture** (proposed):

| Entity | Value |
| --- | --- |
| Stations | `DHKA` Dhaka, `CUMI` Cumilla, `FENI` Feni, `CTG` Chattogram, `SYLT` Sylhet |
| Train | `701` Subarna Express, 2 coaches |
| Route | Dhaka → Cumilla → Feni → Chattogram, sequence 1–4 |
| Trip | One published trip per service date used by a test |
| Accounts | `passenger.a@example.test`, `passenger.b@example.test`, `operator@example.test`, `admin@example.test` |

Passwords in fixtures are synthetic and clearly non-production. They are still
never logged.

---

## 5. Time control

| Concern | Approach |
| --- | --- |
| Hold expiry | Fake timers in unit tests; explicit `expires_at` values in integration tests |
| Sales cutoff | Injectable clock in the service; never `Date.now()` inside domain code |
| Service date boundaries | Fixed `Asia/Dhaka` reference date |
| Overnight journeys | A fixture trip whose arrival is the next local day |
| Webhook timestamp tolerance | Explicit timestamps inside and outside the 300 s window |

**Rule.** Domain code receives the current time as a parameter. If a test has to
mock a global clock, that is a design smell to fix, not to work around.

---

## 6. Concurrency testing

Concurrency is tested against real PostgreSQL with genuinely parallel
connections, not by interleaving calls in one process.

| Technique | Use |
| --- | --- |
| Two `Promise.all` requests with separate connections | Seat race, duplicate webhook |
| `pg_sleep` inside a transaction (test-only helper) | Force a lock window deterministically |
| Direct SQL insert with an overlapping range | Prove the constraint fires without the service |
| Parallel sweeper and booking | Prove `SKIP LOCKED` does not double-process |
| Repeated runs (10×) of the race test | Detect intermittent passes |

**Assertion style.** Assert the *set* of outcomes, not which request wins. A test
that asserts "request A always wins" is flaky by construction.

---

## 7. Coverage policy

Risk-based, not percentage-based (`AGENTS.md` §13.3).

| Area | Required |
| --- | --- |
| Segment overlap and adjacency | Exhaustive boundary matrix |
| Hold expiry and release | Every release path |
| Payment verification | Every rejection branch |
| Idempotency | Replay and mismatch |
| Authorization | Full role × route matrix |
| Ownership | Two-user test on every owner-scoped route |
| Money | Integer-only, rounding boundaries |
| State machines | Every allowed and every forbidden transition |

A coverage percentage may be reported for information. It is never a gate.

---

## 8. Planned commands

These do not exist yet. They will be defined during the scaffold milestone.

```text
npm run test              # unit
npm run test:integration  # Supertest against disposable PostgreSQL
npm run test:e2e          # Playwright
npm run test:all          # unit + integration
npm run lint
npm run typecheck
```

**Honest status.** Running any of these today fails with a missing
`package.json`. That is expected at this milestone and is reported as such, not
hidden.

---

## 9. CI gates (planned)

| Gate | Runs on | Blocks merge |
| --- | --- | --- |
| Lint | every push | yes |
| Typecheck (`tsc --noEmit`) | every push | yes |
| Unit tests | every push | yes |
| Integration tests | every push | yes |
| Migration apply on empty database | every push | yes |
| Constraint existence check | every push | yes |
| Secret scan | every push | yes |
| E2E (critical paths) | pull request | yes |
| `npm audit` (high/critical) | daily | advisory, then blocking |

---

## 10. Test identifiers

| Prefix | Area |
| --- | --- |
| `TC-AUTH-###` | Registration, login, session, profile |
| `TC-AUTHZ-###` | Roles, permissions, ownership |
| `TC-CATALOG-###` | Stations, trains, coaches, seats, routes, fares |
| `TC-SCHEDULE-###` | Trips, publication, lifecycle |
| `TC-SEARCH-###` | Journey search, filtering, sorting |
| `TC-INV-###` | Availability, holds, overlap, expiry |
| `TC-BOOK-###` | Booking creation, PNR, cancellation |
| `TC-PAY-###` | Payment initiation, webhook, idempotency, refunds |
| `TC-TICKET-###` | Ticket generation, download, verification |
| `TC-DASH-###` | Dashboards, notifications, pagination |
| `TC-ADMIN-###` | User administration, audit, configuration |
| `TC-SEC-###` | Cross-cutting security controls |
| `TC-UI-###` | Accessibility and interaction |
| `TC-OPS-###` | Migrations, seed, time, money, health |

IDs are stable and never reused. A retired test keeps its ID with a `RETIRED`
marker and a reason.

---

## 11. Flaky test policy

1. A flaky test is a defect, not an inconvenience.
2. First response: make it deterministic (inject time, remove ordering
   assumptions, assert a set of outcomes).
3. If it cannot be fixed immediately, quarantine it behind an explicit skip with
   a tracked issue reference.
4. Never delete an assertion to make a test pass.
5. Never increase a timeout as the only fix.
6. A quarantined test is listed in the milestone report.

---

## 12. What cannot be verified before code exists

| Item | Why | Status |
| --- | --- | --- |
| Any test result | No runner, no database | Not run |
| Constraint behaviour | No schema | Design reviewed only |
| Performance and load | No server | Not measured |
| Accessibility in a real browser | No UI | Specified, not verified |
| Webhook signature handling | No implementation | Designed, not proven |
| Migration safety | No migrations | Planned |

These are recorded so the readiness report does not claim tested behaviour.

---

## 13. Suite size

| Level | Planned cases | Share |
| --- | --- | --- |
| Unit | 21 | 12 % |
| Integration | 135 | 76 % |
| End-to-end | 22 | 12 % |
| **Total** | **178** | **100 %** |

The distribution is deliberate: the risks live in transactions and constraints,
which only integration tests reach. Counts were taken from
[`test-cases.md`](test-cases.md) by counting table rows, not estimated.

---

## 14. Definition of done for testing

- Every `Must` requirement has at least one test in the RTM.
- Every `BR-*` invariant that the database can enforce has a test that proves
  the database enforces it.
- Every protected route has an authorization and an ownership test.
- Concurrency tests run against real PostgreSQL and pass repeatedly.
- The suite is deterministic across three consecutive runs.
- No test contains a real credential or real personal data.
- Commands and actual results are reported, including failures.
