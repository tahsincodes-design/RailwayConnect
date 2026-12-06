/**
 * refund.routes.ts — Refunds module — ROUTES (PLACEHOLDER)
 *
 * Layer:    routes
 * Module:   refunds
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare the refunds router and delegate each request to the controller.
 *   Mount points only. No validation, no rules, no database access.
 *
 * HTTP surface (mount point: apps/api/src/http/router.ts, planned)
 *   POST /admin/payments/{id}/refund | session + ADMIN | API-PAY-04
 *   GET  /admin/refunds              | session + ADMIN | API-ADM-09
 *
 * Reserved, deliberately NOT registered
 *   LLD §16 lists POST /admin/refunds and GET /bookings/{id}/refund. Neither
 *   appears in the approved endpoint catalogue (docs/10-api/README.md §2), so
 *   they are recorded here as reserved only. They must not be mounted without a
 *   contract change. This divergence is recorded, not resolved.
 *
 * Notes
 *   - Both routes are administrator-only. There is no passenger-facing refund
 *     endpoint in the approved contract.
 *   - Whether a refund request carries an Idempotency-Key is not in API §1.6;
 *     the owner instruction requires replay safety, so the header requirement
 *     needs contract confirmation before implementation.
 *
 * Depends on
 *   refund.controller, session middleware, administrator role gate,
 *   rate-limit middleware, request-id middleware, central error handler
 *
 * Must not
 *   - expose the LLD-only paths
 *   - register itself; mounting is centralised in the HTTP router
 *
 * Rules: SEC-006, SEC-008, BR-013
 * Open: OQ-005 (refund tiers)
 * Contract: docs/10-api/README.md §7, §8
 * Registry: docs/10-api/endpoint-registry.md
 */
