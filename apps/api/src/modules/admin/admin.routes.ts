/**
 * admin.routes.ts — Administration module — ROUTES (PLACEHOLDER)
 *
 * Layer:    routes
 * Module:   admin
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare the administration router and delegate each request to the
 *   controller. Mount points only. No validation, no rules, no database access.
 *
 * HTTP surface (mount point: apps/api/src/http/router.ts, planned)
 *   GET   /admin/dashboard | session + OPERATOR/ADMIN | API-ADM-01
 *   GET   /admin/config    | session + ADMIN         | API-ADM-06
 *   PATCH /admin/config    | session + ADMIN         | API-ADM-07
 *
 * Ownership boundary
 *   Every other /admin/* route belongs to the module that owns the resource:
 *   users, catalog, scheduling, bookings, payments, refunds, audit, analytics.
 *   This router mounts only the three routes above and must not become a
 *   catch-all for administration paths.
 *
 * Depends on
 *   admin.controller, session middleware, role gate, request-id middleware,
 *   rate-limit middleware, central error handler
 *
 * Must not
 *   - mount another module's /admin/* route
 *   - register itself; mounting is centralised in the HTTP router
 *
 * Rules: SEC-006, SEC-008
 * Open: OQ-001, OQ-002 (configuration keys)
 * Contract: docs/10-api/README.md §8
 * Registry: docs/10-api/endpoint-registry.md
 */
