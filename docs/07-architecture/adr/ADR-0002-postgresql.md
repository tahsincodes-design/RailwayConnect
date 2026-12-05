# ADR-0002 — PostgreSQL as the only datastore

- **Status:** Accepted
- **Date:** 2026-12-06
- **Deciders:** Project owner
- **Source:** `AGENTS.md` §3, §11
- **Related:** [`ADR-0008`](ADR-0008-seat-inventory.md), [`ADR-0009`](ADR-0009-segment-reservation.md)

## Context

The domain requires range-based exclusion ("no two active allocations may
overlap for the same seat and stop range"), strong referential integrity, and
transactional multi-row writes.

## Alternatives considered

| Alternative | Assessment |
| --- | --- |
| MongoDB | Rejected. No exclusion constraints, no multi-document ACID by default, and range overlap must be enforced in application code — precisely what `AGENTS.md` §8.2 forbids |
| MySQL / MariaDB | Rejected. No equivalent of `EXCLUDE USING gist` with range types |
| SQLite | Rejected. Not suitable for concurrent multi-client writes; no exclusion constraints |
| **PostgreSQL** | Adopted |

## Decision

PostgreSQL is the only primary datastore. No secondary database, document store,
or search engine is introduced.

## Rationale

- `EXCLUDE USING gist` with `btree_gist` and `int4range` expresses the seat-overlap
  invariant directly and atomically.
- Serializable isolation and row locking are available when needed.
- Rich constraint support: `CHECK`, partial unique indexes, foreign keys.
- Neon provides managed PostgreSQL on a free tier.

## Consequences

**Positive**

- The central invariant is enforced by the database, not by application code.
- Strong integrity for financial and booking records.
- One technology to operate.

**Negative**

- Requires the `btree_gist` extension; availability on Neon must be confirmed
  before implementation.
- Prisma cannot express exclusion constraints in `schema.prisma`; a reviewed raw
  SQL migration is required.

## Trade-offs

We accept a Prisma limitation and an extension dependency in exchange for
database-enforced correctness. No alternative offers the same guarantee.
