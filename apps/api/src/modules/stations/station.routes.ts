/**
 * station.routes.ts — Stations module — ROUTES (PLACEHOLDER)
 *
 * Layer:    routes
 * Module:   stations
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 * Naming:   `routes` here = railway route master data (table `routes`). Express
 *           router assembly lives in `apps/api/src/http/router.ts`.
 *
 * Responsibility
 *   Declares the stations router and delegates each request to the stations
 *   controller. The public list is unauthenticated; the two writes require an
 *   operator or administrator role.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   GET   /stations            | public          | API-CAT-01
 *   POST  /admin/stations      | OPERATOR, ADMIN | API-CAT-03
 *   PATCH /admin/stations/{id} | OPERATOR, ADMIN | API-CAT-04
 *
 * Depends on
 *   station.controller.ts, authentication middleware, role-guard middleware
 *
 * Must not
 *   - validate input, hold business rules, or touch the database
 *   - mount itself; mounting is centralised in apps/api/src/http/router.ts
 *
 * Rules: BR-CATALOG-001, BR-CATALOG-005, SEC-006, SEC-008, SEC-022
 * Contract: docs/10-api/README.md §2, §4, §8 (API-CAT-01/03/04)
 * Registry: docs/10-api/endpoint-registry.md
 */
