# ADR-0003 — Prisma as ORM and migration tool

- **Status:** Accepted
- **Date:** 2026-12-06
- **Deciders:** Project owner
- **Source:** `AGENTS.md` §3, §11
- **Related:** [`ADR-0009`](ADR-0009-segment-reservation.md)

## Context

The API needs type-safe database access, a migration history committed to version
control, and a way to express PostgreSQL-specific constraints that the ORM cannot
model.

## Alternatives considered

| Alternative | Assessment |
| --- | --- |
| Raw SQL with a query builder (Kysely, Knex) | Viable, but loses generated types and the migration ergonomics the project depends on |
| TypeORM | Weaker type inference and a history of migration issues |
| Drizzle | Strong alternative; not the approved stack |
| **Prisma** | Adopted by `AGENTS.md` §3 |

## Decision

Prisma is the ORM and migration tool. Migrations are committed. `prisma migrate
deploy` is used in deployed environments; `prisma db push` is forbidden against
shared databases.

## Rationale

- Generated types align with strict TypeScript (`NFR-MAINTAINABILITY-001`).
- Migration files are reviewable in pull requests.
- Parameterised queries by default reduce injection risk (`SEC-016`).
- Raw SQL is still available for the exclusion constraint.

## Consequences

**Positive**

- Type-safe data access with a reviewable migration history.
- Reduced boilerplate for CRUD.

**Negative**

- Exclusion constraints and partial indexes require hand-written migrations that
  Prisma does not track semantically.
- `schema.prisma` and the raw migration can drift; review must check both.
- Some complex queries are clearer in raw SQL.

## Trade-offs

We accept a dual source of truth (Prisma schema plus reviewed raw SQL) because
the alternative — giving up database-enforced overlap — is unacceptable.
