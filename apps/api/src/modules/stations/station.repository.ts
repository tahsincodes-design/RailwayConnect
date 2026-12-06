/**
 * station.repository.ts — Stations module — REPOSITORY (PLACEHOLDER)
 *
 * Layer:    repository
 * Module:   stations
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Prisma access to the `stations` table only: bounded list with cursor
 *   pagination, create, update, and reference counts used before deactivation
 *   or delete. `UNIQUE(code)` is the final arbiter for duplicate codes and
 *   `ON DELETE RESTRICT` protects referenced rows.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   GET   /stations            | public          | API-CAT-01
 *   POST  /admin/stations      | OPERATOR, ADMIN | API-CAT-03
 *   PATCH /admin/stations/{id} | OPERATOR, ADMIN | API-CAT-04
 *
 * Depends on
 *   src/db/prisma.client.ts
 *
 * Must not
 *   - hold business rules
 *   - write another module's tables
 *   - use raw SQL unless a constraint Prisma cannot express requires it, with
 *     review and tests
 *
 * Rules: SEC-016
 * Contract: docs/09-database/data-dictionary.md §2.1, docs/10-api/README.md §4
 * Registry: docs/10-api/endpoint-registry.md
 */
