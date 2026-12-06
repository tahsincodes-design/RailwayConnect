/**
 * user.routes.ts — Users module — ROUTES (PLACEHOLDER)
 *
 * Layer:    routes
 * Module:   users
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 * Naming:   `routes` here = railway route master data (table `routes`). Express
 *           router assembly lives in `apps/api/src/http/router.ts`.
 *
 * Responsibility
 *   Declares the users router and delegates each request to the users
 *   controller. Passenger self-service and administrator user management share
 *   one module but keep separate authorization requirements per route.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   GET   /users/me            | authenticated | API-USR-01
 *   PATCH /users/me            | authenticated | API-USR-02
 *   GET   /admin/users         | ADMIN         | API-ADM-02
 *   PATCH /admin/users/{id}/role   | ADMIN     | API-ADM-03
 *   PATCH /admin/users/{id}/status | ADMIN     | API-ADM-04
 *
 * Depends on
 *   user.controller.ts, authentication middleware, role-guard middleware
 *
 * Must not
 *   - validate input, hold business rules, or touch the database
 *   - mount itself; mounting is centralised in apps/api/src/http/router.ts
 *
 * Rules: BR-AUTH-002, BR-AUTH-003, SEC-006, SEC-008, SEC-022
 * Contract: docs/10-api/README.md §2, §3, §8 (API-USR-01/02, API-ADM-02..04)
 * Registry: docs/10-api/endpoint-registry.md
 */
