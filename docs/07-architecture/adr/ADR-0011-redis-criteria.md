# ADR-0011 — Redis adoption criteria

- **Status:** Accepted
- **Date:** 2026-12-06
- **Deciders:** Project owner
- **Source:** `AGENTS.md` §2.2, §3, §19 ADR-013
- **Related:** [`ADR-0007`](ADR-0007-transaction-strategy.md), [`../../15-infrastructure/README.md`](../../15-infrastructure/README.md)

## Context

Redis is a common default for caching, rate limiting, sessions, and job queues.
`AGENTS.md` §3 lists it as "only when justified and approved" and §2.2 excludes
it from the baseline. The project needs a written rule so that no contributor —
human or AI — introduces it because a tutorial did.

## Alternatives considered

| Alternative | Assessment |
| --- | --- |
| Adopt Redis now "for scale" | **Rejected.** No measured need; adds an operational dependency and a second consistency domain |
| Never use Redis | Defensible, but forecloses a legitimate future need |
| **Written adoption criteria with a required ADR** | Adopted |

## Decision

Redis is **not** part of the MVP. It may be introduced only when **all** of the
following hold:

1. A **measured** problem exists (latency, throughput, or cost) with numbers
   recorded in `docs/PROGRESS.md` or a benchmark note.
2. The problem cannot be solved acceptably with PostgreSQL (indexes, query
   changes, connection pooling, materialised views) or in-process state.
3. The proposed use does not become the **authority** for any invariant. Seat
   allocation, payment status, and ownership remain database-enforced.
4. A new ADR (`ADR-NNNN`) is accepted that states the use, the key design, the
   eviction policy, the failure behaviour, and the fallback when Redis is down.
5. The deployment plan accounts for the added dependency, including what happens
   on cold start and on connection loss.

Permitted uses if approved later: response caching, distributed rate-limit
counters, short-lived idempotency cache.

**Forbidden uses, permanently:**

- Seat availability or allocation authority.
- Session authority that the API cannot verify without Redis.
- Job queue where job loss would corrupt booking or payment state.

## Rationale

- The invariant that matters is enforced by PostgreSQL; adding Redis cannot
  improve its correctness.
- A single developer should not operate a second stateful service without a
  measured reason.
- Writing the criteria now prevents an unexamined dependency later.

## Consequences

**Positive**

- No extra service in the MVP.
- Any future adoption is deliberate and documented.
- Rate limiting can start in-process and move later if measured.

**Negative**

- In-process rate limiting is per-instance; with multiple API instances the
  effective limit multiplies. Acceptable at MVP scale; documented as a
  limitation.
- Some future scaling work will require a migration.

## Trade-offs

We accept weaker cross-instance rate limiting in exchange for one fewer
stateful dependency and a simpler correctness story.
