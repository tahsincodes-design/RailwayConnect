/**
 * analytics.routes.ts — Analytics module — ROUTES (PLACEHOLDER)
 *
 * Layer:    routes
 * Module:   analytics
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare the analytics router and delegate the single request to the
 *   controller. Mount point only. No validation, no rules, no database access.
 *
 * HTTP surface (mount point: apps/api/src/http/router.ts, planned)
 *   GET /admin/analytics/summary | session + ADMIN | API-ADM-10
 *
 * Notes
 *   - The route lives under /admin but is owned by this module; it is not part
 *     of the administration module's router.
 *   - No query parameters are defined by the contract. Any date range or filter
 *     requires a contract change first.
 *   - No LLD section exists for this module. The contract is the only source.
 *
 * Depends on
 *   analytics.controller, session middleware, administrator role gate,
 *   request-id middleware, rate-limit middleware, central error handler
 *
 * Must not
 *   - expose a write, export, or drill-down route
 *   - register itself; mounting is centralised in the HTTP router
 *
 * Rules: SEC-006, SEC-008
 * Contract: docs/10-api/README.md §2, §8
 * Registry: docs/10-api/endpoint-registry.md
 */
