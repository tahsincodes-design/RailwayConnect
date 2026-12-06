/**
 * coach.repository.ts — Coaches module — REPOSITORY (PLACEHOLDER)
 *
 * Layer:    repository
 * Module:   coaches
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Prisma access to the `coaches` table only: create, read by train, and the
 *   seat-count comparison used to validate capacity. `UNIQUE(train_id, code)`
 *   and `CHECK(capacity > 0)` are the final arbiters.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST /admin/trains/{id}/coaches | OPERATOR, ADMIN | API-CAT-07
 *
 * Depends on
 *   src/db/prisma.client.ts
 *
 * Must not
 *   - hold business rules
 *   - write seats, trains, or any other module's tables
 *   - use raw SQL unless a constraint Prisma cannot express requires it, with
 *     review and tests
 *
 * Rules: SEC-016
 * Contract: docs/09-database/data-dictionary.md §2.3, docs/10-api/README.md §8
 * Registry: docs/10-api/endpoint-registry.md
 */
