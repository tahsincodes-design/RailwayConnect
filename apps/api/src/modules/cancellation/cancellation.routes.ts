/**
 * cancellation.routes.ts — Cancellation module — ROUTES (PLACEHOLDER)
 *
 * Layer:    routes
 * Module:   cancellation
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare the cancellation route and delegate to the controller. The router is
 *   nested on /bookings as /:id/cancel and declared centrally in
 *   apps/api/src/http/router.ts. There is no separate module prefix.
 *
 * Mount points
 *   POST /bookings/{id}/cancel | authenticated, owner | API-BKG-04
 *
 * Request
 *   Body { reason?: string } (<= 200 characters). No other field is accepted.
 *
 * Response
 *   200 { data: { id, status: "CANCELLED",
 *                 refund: { amountMinor, tierPercent, status } } }
 *   Errors: 401, 404 (foreign booking hidden, SEC-007),
 *           409 INVALID_STATE, 409 CANCELLATION_WINDOW_CLOSED.
 *
 * Must not
 *   - validate input, apply business rules, or touch Prisma
 *   - accept a refund amount, tier, status, or owner from the client
 *   - register a separate /cancellations prefix
 *
 * Depends on
 *   cancellation.controller.ts, auth middleware, optional idempotency middleware
 *
 * Rules: BR-017, BR-018, BR-020, SEC-007, SEC-022
 * Open: OQ-004, OQ-005, OQ-024, OQ-025, ADR-0007 (proposed)
 * Contract: docs/10-api/README.md §6 (API-BKG-04)
 * Registry: docs/10-api/endpoint-registry.md
 */
