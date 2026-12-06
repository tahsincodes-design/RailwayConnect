/**
 * ticket.routes.ts — Tickets module — ROUTES (PLACEHOLDER)
 *
 * Layer:    routes
 * Module:   tickets
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare the tickets router and delegate each request to the controller.
 *   Mount points only. No validation, no rules, no database access.
 *
 * HTTP surface (mount point: apps/api/src/http/router.ts, planned)
 *   GET  /bookings/{id}/ticket | session + owner                    | API-TKT-01
 *   POST /tickets/verify       | session + RAILWAY_OPERATOR/ADMIN   | API-TKT-02 | 120/min/operator
 *
 * Notes
 *   - The download route is owner-scoped; the verify route is role-scoped and
 *     deliberately not owner-scoped, because an operator validates a token they
 *     did not issue.
 *   - Content negotiation between printable HTML and JSON is a controller
 *     concern, not a routing concern.
 *
 * Depends on
 *   ticket.controller, session middleware, role gate, rate-limit middleware,
 *   request-id middleware, central error handler
 *
 * Must not
 *   - validate input or check booking state
 *   - register itself; mounting is centralised in the HTTP router
 *
 * Rules: SEC-006, SEC-007
 * Open: OQ-012 (ticket format)
 * Contract: docs/10-api/README.md §7
 * Registry: docs/10-api/endpoint-registry.md
 */
