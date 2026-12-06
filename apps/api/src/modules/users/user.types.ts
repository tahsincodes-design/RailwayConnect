/**
 * user.types.ts — Users module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   users
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 * Naming:   `routes` here = railway route master data (table `routes`). Express
 *           router assembly lives in `apps/api/src/http/router.ts`.
 *
 * Responsibility
 *   DTOs and domain types for user management: `Role` and `AccountStatus`
 *   unions, the own-profile DTO, the administrator list-item DTO, and the
 *   role-change and status-change inputs.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   GET   /users/me            | authenticated | API-USR-01
 *   PATCH /users/me            | authenticated | API-USR-02
 *   GET   /admin/users         | ADMIN         | API-ADM-02
 *   PATCH /admin/users/{id}/role   | ADMIN     | API-ADM-03
 *   PATCH /admin/users/{id}/status | ADMIN     | API-ADM-04
 *
 * Must not
 *   - contain runtime code, imports, or exports
 *   - model password hashes, session tokens, or unnecessary personal data
 *
 * Rules: BR-AUTH-002, SEC-008, SEC-020
 * Contract: docs/10-api/README.md §3, §8 (API-USR-01/02, API-ADM-02..04)
 * Registry: docs/10-api/endpoint-registry.md
 */
