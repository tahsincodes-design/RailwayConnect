/**
 * seat.repository.ts — Seats module — REPOSITORY (PLACEHOLDER)
 *
 * Layer:    repository
 * Module:   seats
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Prisma access to the `seats` table only: batch insert, read by coach, and
 *   the allocation count used to block deletion. `UNIQUE(coach_id, label)` is
 *   the final arbiter for duplicate labels.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST /admin/coaches/{id}/seats | OPERATOR, ADMIN | API-CAT-08
 *
 * Depends on
 *   src/db/prisma.client.ts
 *
 * Must not
 *   - hold business rules
 *   - write coaches, allocations, or any other module's tables
 *   - use raw SQL unless a constraint Prisma cannot express requires it, with
 *     review and tests
 *
 * Rules: SEC-016
 * Contract: docs/09-database/data-dictionary.md §2.4, docs/10-api/README.md §8
 * Registry: docs/10-api/endpoint-registry.md
 */
