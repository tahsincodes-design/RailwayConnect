# ADR-0009 — Route segment reservation with an exclusion constraint

- **Status:** Proposed
- **Date:** 2026-12-06
- **Deciders:** Project owner
- **Source:** `AGENTS.md` §8.2 (authoritative SQL and caveats)
- **Related:** [`ADR-0007`](ADR-0007-transaction-strategy.md), [`ADR-0008`](ADR-0008-seat-inventory.md), [`../../09-database/seat-inventory.md`](../../09-database/seat-inventory.md)

> The SQL in this ADR is **copied from `AGENTS.md` §8.2**, not re-derived. If the
> two ever disagree, `AGENTS.md` wins and this ADR is corrected.

## Context

A train runs `A → B → C → D`. A passenger travelling `A → C` occupies the seat
over stops 1–3. Another passenger must be able to book the same seat `C → D`
(stops 3–4), because the ranges do not overlap. A passenger travelling `B → D`
must **not** get the seat, because `[2,4)` overlaps `[1,3)`.

This must hold under concurrency, and must survive expired holds that have not
yet been swept.

## Alternatives considered

| Alternative | Assessment |
| --- | --- |
| Application-level `SELECT` then `INSERT` | **Rejected.** Race window; `AGENTS.md` §8.2 requires database enforcement |
| `SERIALIZABLE` isolation only | Helps but is not a constraint; a bug in one query still permits overlap |
| Unique index on `(trip, seat, origin, destination)` | **Rejected.** Only catches identical ranges, not overlapping ones |
| `EXCLUDE USING gist` with `int4range` and `btree_gist` | **Adopted by `AGENTS.md` §8.2** |
| Coach-level quota model | Out of scope; mixing quota and assigned seats is forbidden (§8.2) |

## Decision

Enforce non-overlap with a PostgreSQL exclusion constraint:

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE seat_allocations
  ADD CONSTRAINT seat_allocations_no_overlap
  EXCLUDE USING gist (
    trip_id WITH =,
    seat_id WITH =,
    int4range(origin_stop_sequence, destination_stop_sequence, '[)') WITH &&
  )
  WHERE (status IN ('HELD', 'CONFIRMED'));
```

The `WHERE` predicate is **required**: without it, `RELEASED` rows continue to
satisfy the constraint and permanently block reuse of the seat for any
overlapping segment (`AC-INVENTORY-005e`).

The predicate alone is **not sufficient**, because an expired-but-unswept `HELD`
row is still `HELD` and still blocks. Therefore every hold-creating and
booking-confirming transaction must first release stale holds for the requested
stop range:

```sql
UPDATE seat_allocations
   SET status = 'RELEASED', released_at = now()
 WHERE trip_id = $1
   AND status = 'HELD'
   AND expires_at <= now()
   AND int4range(origin_stop_sequence, destination_stop_sequence, '[)')
       && int4range($2, $3, '[)');
```

The periodic sweeper is a **backstop**, not the primary mechanism. Correctness
must not depend on it running.

`RELEASED` rows are never hard-deleted; they are the audit trail of the
allocation.

## Rationale

- `int4range(..., '[)')` matches the domain rule exactly: `A→D` is `[1,4)`.
- The GiST exclusion constraint evaluates overlap atomically at insert time, so
  two concurrent inserts cannot both succeed.
- The partial predicate keeps history without blocking reuse.
- The in-transaction release closes the stale-hold window that the predicate
  alone leaves open.

## Consequences

**Positive**

- Overlapping allocation is impossible, regardless of application bugs.
- Adjacent-segment reuse works.
- History is preserved and auditable.

**Negative**

- Prisma cannot express the constraint; a reviewed raw SQL migration is required,
  and `schema.prisma` and the migration can drift (`ADR-0003`).
- `btree_gist` availability on Neon is **unverified** and must be checked before
  M05.
- Every write path must remember the stale-release step; a single forgotten path
  reintroduces the bug. This is why the release lives in the inventory service,
  not in each caller.

## Trade-offs

We accept a PostgreSQL-specific migration and an extension dependency in
exchange for an invariant that cannot be bypassed. No portable alternative
provides the same guarantee.

## Verification plan

- Integration test against **real** PostgreSQL: two concurrent inserts of
  overlapping ranges → exactly one succeeds, the other gets `23P01`
  (`exclusion_violation`), mapped to `409`.
- Adjacent ranges → both succeed.
- Released range → a new overlapping insert succeeds.
- Expired hold → a new overlapping insert succeeds after in-transaction release.
- `SELECT extname FROM pg_extension WHERE extname='btree_gist'` on Neon.

**Not approved.** Requires owner decision (`OQ-024`).
