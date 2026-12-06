/**
 * auth.repository.ts — Auth module — REPOSITORY (PLACEHOLDER)
 *
 * Layer:    repository
 * Module:   auth
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Prisma access to the Better Auth-managed tables only (`user`, `session`,
 *   `account`, `verification`): read safe principal fields, create and delete
 *   session rows. Column names are version-dependent and generated from the
 *   installed Better Auth version, never hand-written.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST /auth/register | public        | API-AUTH-01
 *   POST /auth/login    | public        | API-AUTH-02
 *   POST /auth/logout   | authenticated | API-AUTH-03
 *   GET  /auth/session  | authenticated | API-AUTH-04
 *
 * Depends on
 *   src/db/prisma.client.ts
 *
 * Must not
 *   - hold business rules
 *   - write `user_profiles` or any other module's tables; profile creation is
 *     delegated to the users module
 *   - read or write `account.password` (SEC-013)
 *
 * Rules: SEC-013, SEC-016, SEC-019
 * Contract: docs/09-database/data-dictionary.md §1.1, docs/10-api/README.md §3
 * Registry: docs/10-api/endpoint-registry.md
 */
