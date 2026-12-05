# ADR-0007 — Transaction and isolation strategy

- **Status:** Proposed
- **Date:** 2026-12-06
- **Deciders:** Project owner
- **Source:** `AGENTS.md` §8.2, §8.3, §12.4; `OQ-024`, `OQ-025`
- **Related:** [`ADR-0008`](ADR-0008-seat-inventory.md), [`ADR-0009`](ADR-0009-segment-reservation.md), [`../../09-database/README.md`](../../09-database/README.md)

## Context

Three state changes race each other on the same rows:

1. A hold being created for a seat and stop range.
2. A hold expiring while a payment is confirming.
3. Two passengers selecting the same seat at the same instant.

Under PostgreSQL's default `READ COMMITTED`, a naive "check then insert" is not
safe: two transactions can both observe "no overlapping allocation" and both
insert. `AGENTS.md` §8.2 requires the database to be the final arbiter.

The system also needs to survive deadlocks and serialization failures without
returning `500` or double-charging.

## Alternatives considered

| Alternative | Assessment |
| --- | --- |
| `READ COMMITTED` plus application checks | **Rejected.** Not safe; the exact design `AGENTS.md` §8.2 forbids |
| Global `SERIALIZABLE` for every request | Safe but rejects unrelated concurrent work and requires retries everywhere; heavy for read paths |
| Advisory locks keyed on `(trip_id, seat_id)` | Workable but easy to misuse; locks are not tied to row visibility and can leak if a session dies |
| Redis distributed lock | **Rejected.** `AGENTS.md` §2.2 excludes Redis; and a cache lock cannot be the final authority |
| **Per-operation isolation with the exclusion constraint as final authority** | Proposed |

## Decision

Use **operation-specific** isolation, with the exclusion constraint as the
non-negotiable backstop:

| Operation | Isolation / locking | Reason |
| --- | --- | --- |
| Search, catalog reads, ticket render | `READ COMMITTED` | Read-only; no invariant at risk |
| Hold creation | `READ COMMITTED` + explicit `SELECT … FOR UPDATE` on the trip row (or on the seat rows being claimed) inside one transaction | Serialises competing claims for the same trip without escalating the whole system |
| Hold → booking | Single conditional `UPDATE … WHERE status='HELD' AND expires_at > now()` and require `rowCount = 1` | Compare-and-set; no read-then-write window |
| Payment confirmation | Single transaction: insert event, re-check hold conditionally, transition booking | Atomic; `UNIQUE(provider, provider_event_id)` makes replay a no-op |
| Cancellation | `READ COMMITTED` + `SELECT … FOR UPDATE` on the booking row | Prevents double refund |
| Sweeper | `READ COMMITTED`, batched `UPDATE … WHERE expires_at <= now()` | Idempotent; safe to run concurrently |

Rules:

- Every multi-row state change is one transaction (`BR-RESERVATION-005`).
- Any `40001` (serialization failure) or `40P01` (deadlock detected) is retried
  a **bounded** number of times (proposed: 3) with jittered backoff, then
  returned as `409` with a retry hint — never `500`.
- A unique or exclusion violation is treated as a business outcome (`409`), not
  an unexpected error.
- Prisma interactive transactions use an explicit timeout; no transaction spans
  an outbound HTTP call to the sandbox provider.

## Rationale

- The exclusion constraint makes overlapping allocation **impossible**, so the
  isolation level is a performance and contention decision, not a correctness
  decision.
- Conditional updates give compare-and-set semantics without a second round
  trip or a lost-update window.
- Retry is bounded so a pathological conflict cannot become an infinite loop.

## Consequences

**Positive**

- Correctness does not depend on choosing the right isolation level.
- Contention is limited to the rows actually being claimed.
- Deadlocks degrade to `409`, which the UI can handle.

**Negative**

- Two mechanisms to reason about (locking and the constraint).
- Retry logic must be implemented once, centrally, and tested.
- `FOR UPDATE` on a hot trip row can serialise bookings for a popular trip.

## Trade-offs

We accept a small amount of contention on popular trips in exchange for a design
where the invariant cannot be violated even if the locking is wrong. The
constraint is the safety net; the locking is the optimisation.

## Open

- Whether to lock the trip row or only the candidate seat rows. Locking the trip
  row is simpler and safer; it also serialises all bookings for one trip.
- Exact retry count and backoff. Must be validated by a concurrency test
  (`RISK-001`).

**Not approved.** Requires owner decision (`OQ-024`, `OQ-025`).
