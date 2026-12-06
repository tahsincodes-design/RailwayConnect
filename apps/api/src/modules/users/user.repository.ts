/**
 * user.repository.ts — Users module — REPOSITORY (PLACEHOLDER)
 *
 * Layer:    repository
 * Module:   users
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Prisma access to `user_profiles` only: profile reads, profile updates, role
 *   and status writes, and the last-active-administrator count used by the
 *   guard. Identity fields owned by Better Auth (`email`, `name`) are read
 *   through the auth module's read-only projection, never written here.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   GET   /users/me            | authenticated | API-USR-01
 *   PATCH /users/me            | authenticated | API-USR-02
 *   GET   /admin/users         | ADMIN         | API-ADM-02
 *   PATCH /admin/users/{id}/role   | ADMIN     | API-ADM-03
 *   PATCH /admin/users/{id}/status | ADMIN     | API-ADM-04
 *
 * Depends on
 *   src/db/prisma.client.ts
 *
 * Must not
 *   - hold business rules
 *   - write Better Auth tables or any other module's tables
 *   - use raw SQL unless a constraint Prisma cannot express requires it, with
 *     review and tests
 *
 * Rules: SEC-016, SEC-019
 * Contract: docs/09-database/data-dictionary.md §1, docs/10-api/README.md §8
 * Registry: docs/10-api/endpoint-registry.md
 */
