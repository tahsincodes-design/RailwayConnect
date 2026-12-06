/**
 * seat.routes.ts — Seats module — ROUTES (PLACEHOLDER)
 *
 * Layer:    routes
 * Module:   seats
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 * Naming:   `routes` here = railway route master data (table `routes`). Express
 *           router assembly lives in `apps/api/src/http/router.ts`.
 *
 * Responsibility
 *   Declares the seats router and delegates each request to the seats
 *   controller. The single registered route generates seats for a coach and is
 *   an operator/administrator write.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST /admin/coaches/{id}/seats | OPERATOR, ADMIN | API-CAT-08
 *
 * Reserved (NOT registered)
 *   GET /coaches/{id}/seats appears in LLD §6 but is not in the 43-path
 *   contract. It is reserved and must stay unregistered until an endpoint ID and
 *   contract exist.
 *
 * Depends on
 *   seat.controller.ts, authentication middleware, role-guard middleware
 *
 * Must not
 *   - validate input, hold business rules, or touch the database
 *   - mount itself; mounting is centralised in apps/api/src/http/router.ts
 *
 * Rules: BR-CATALOG-004, SEC-006, SEC-008, SEC-022
 * Contract: docs/10-api/README.md §2, §8 (API-CAT-08)
 * Registry: docs/10-api/endpoint-registry.md
 */
