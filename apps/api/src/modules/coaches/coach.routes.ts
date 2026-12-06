/**
 * coach.routes.ts — Coaches module — ROUTES (PLACEHOLDER)
 *
 * Layer:    routes
 * Module:   coaches
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 * Naming:   `routes` here = railway route master data (table `routes`). Express
 *           router assembly lives in `apps/api/src/http/router.ts`.
 *
 * Responsibility
 *   Declares the coaches router and delegates each request to the coaches
 *   controller. The single registered route adds a coach to a train and is an
 *   operator/administrator write.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST /admin/trains/{id}/coaches | OPERATOR, ADMIN | API-CAT-07
 *
 * Reserved (NOT registered)
 *   GET /trains/{id}/coaches appears in LLD §5 but is not in the 43-path
 *   contract. It is reserved and must stay unregistered until an endpoint ID and
 *   contract exist.
 *
 * Depends on
 *   coach.controller.ts, authentication middleware, role-guard middleware
 *
 * Must not
 *   - validate input, hold business rules, or touch the database
 *   - mount itself; mounting is centralised in apps/api/src/http/router.ts
 *
 * Rules: BR-SCHEDULE-004, AC-CATALOG-004b, SEC-006, SEC-008, SEC-022
 * Contract: docs/10-api/README.md §2, §8 (API-CAT-07)
 * Registry: docs/10-api/endpoint-registry.md
 */
