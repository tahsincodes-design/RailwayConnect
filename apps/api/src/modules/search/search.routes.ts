/**
 * search.routes.ts — Search module — ROUTES (PLACEHOLDER)
 *
 * Layer:    routes
 * Module:   search
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare the search module router and delegate to the controller. The router
 *   is mounted centrally in apps/api/src/http/router.ts under /api/v1.
 *
 * Mount points
 *   GET /search/trips | public | API-SRC-01 | rate limit 60 / min / IP
 *
 * Note
 *   Trip detail GET /trips/{id} is served by the trips module, not here, even
 *   though LLD §9 lists it under search.
 *
 * Must not
 *   - validate input, apply business rules, or touch Prisma
 *   - add /trips or any path outside the endpoint catalogue
 *
 * Depends on
 *   search.controller.ts and the search rate-limit middleware
 *
 * Rules: BR-003, BR-014; SEC-005, SEC-010
 * Contract: docs/10-api/README.md §2, §4; docs/07-architecture/LLD.md §9
 * Registry: docs/10-api/endpoint-registry.md
 */
