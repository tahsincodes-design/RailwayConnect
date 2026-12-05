# ADR-0008 — Seat inventory representation

- **Status:** Proposed
- **Date:** 2026-12-06
- **Deciders:** Project owner
- **Source:** `AGENTS.md` §7.2, §8.2; `BR-RESERVATION-001`
- **Related:** [`ADR-0007`](ADR-0007-transaction-strategy.md), [`ADR-0009`](ADR-0009-segment-reservation.md), [`../../09-database/seat-inventory.md`](../../09-database/seat-inventory.md)

## Context

Availability is per seat **and** per stop range, not one counter per trip. The
design must answer "is seat 12A free from stop 2 to stop 5?" cheaply, and must
make overlapping allocation impossible.

Two broad representations exist:

- **Materialised occupancy rows** — one row per held or confirmed allocation,
  with a stop range. Availability is derived by testing overlap.
- **Materialised availability matrix** — one row per `(trip, seat, segment)`
  pair, flipped between free and taken.

## Alternatives considered

| Alternative | Assessment |
| --- | --- |
| One `available_seats` integer per trip | **Rejected.** Cannot express segment reuse; contradicts §7.2 |
| Availability matrix (`trip, seat, from_stop, to_stop, is_free`) | Explicit and easy to query, but row count is `seats × segments²`; every multi-segment booking must update many rows atomically, and partial writes create inconsistency |
| Occupancy rows with `int4range` + exclusion constraint | Compact, directly constrained by PostgreSQL, naturally handles arbitrary stop ranges |
| Occupancy rows with `start`/`end` integers and application checks | **Rejected.** No database-level guarantee |
| **Occupancy rows with `int4range` + `GiST` exclusion constraint** | Proposed |

## Decision

Store **allocation rows** (`seat_allocations`) with
`origin_stop_sequence`, `destination_stop_sequence`, and a status of
`HELD`, `CONFIRMED`, or `RELEASED`. Derive availability by range-overlap query.

Add a generated/derived `int4range(origin_stop_sequence, destination_stop_sequence, '[)')`
column (or expression index) used by the exclusion constraint.

**Do not** store a separate per-seat availability counter. A denormalised count
would drift and cannot express partial reuse.

## Rationale

- One row per real business fact (a hold or a sale), not one row per hypothetical
  combination.
- The exclusion constraint applies directly to the stored representation.
- Range queries with a GiST index are efficient at the expected data volume.
- Releasing a seat is a status change on an existing row, preserving history.

## Consequences

**Positive**

- The invariant is expressed in the same place the data lives.
- Arbitrary boarding/destination pairs work without schema change.
- History is preserved (`RELEASED` rows are retained, never deleted).

**Negative**

- Availability is a query, not a column; it must be indexed and tested.
- The exclusion predicate must exclude `RELEASED`, or released seats become
  permanently unbookable (`AC-INVENTORY-005e`).
- Stale `HELD` rows must be expired inside the claiming transaction, because a
  partial predicate on status alone does not exclude expired rows.

## Trade-offs

We accept a more complex availability query in exchange for a representation
that the database can constrain. The alternative — a counter — is simpler to
read and impossible to make correct.

## Worked example

Stops `A=1, B=2, C=3, D=4`, half-open ranges:

| Booking | Range | Seat 12A |
| --- | --- | --- |
| P1: A→C | `[1,3)` | `HELD` |
| P2: C→D | `[3,4)` | allowed — does not overlap `[1,3)` |
| P3: B→D | `[2,4)` | rejected — overlaps `[1,3)` |
| P4: A→B | `[1,2)` | rejected while P1 is active; allowed if P1 is `RELEASED` |

**Not approved.** Requires owner decision (`OQ-024`).
