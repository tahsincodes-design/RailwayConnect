/**
 * train.repository.ts — Trains module — REPOSITORY (PLACEHOLDER)
 *
 * Layer:    repository
 * Module:   trains
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Prisma access to the `trains` table only: create, update, and the
 *   future-published-trip count used before deactivation. `UNIQUE(train_number)`
 *   is the final arbiter for duplicate train numbers.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST  /admin/trains      | OPERATOR, ADMIN | API-CAT-05
 *   PATCH /admin/trains/{id} | OPERATOR, ADMIN | API-CAT-06
 *
 * Depends on
 *   src/db/prisma.client.ts
 *
 * Must not
 *   - hold business rules
 *   - write trips, coaches, seats, or any other module's tables
 *   - use raw SQL unless a constraint Prisma cannot express requires it, with
 *     review and tests
 *
 * Rules: SEC-016
 * Contract: docs/09-database/data-dictionary.md §2.2, docs/10-api/README.md §8
 * Registry: docs/10-api/endpoint-registry.md
 */
