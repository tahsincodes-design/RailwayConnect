/**
 * booking.routes.ts — Bookings module — ROUTES (PLACEHOLDER)
 *
 * Layer:    routes
 * Module:   bookings
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare the booking router and delegate to the controller. The router is
 *   mounted centrally in apps/api/src/http/router.ts under /api/v1.
 *
 * Mount points
 *   POST /bookings        | PASSENGER      | API-BKG-01 | Idempotency-Key REQUIRED
 *   GET  /bookings        | owner          | API-BKG-02 | cursor-paginated
 *   GET  /bookings/{id}   | owner          | API-BKG-03 | detail
 *   GET  /admin/bookings  | OPERATOR/ADMIN | API-ADM-08 | oversight
 *
 * Must not
 *   - validate input, apply business rules, or touch Prisma
 *   - accept a price, total, PNR, role, or payment status from the client
 *   - serve GET /bookings/{id}/cancel; cancellation has its own module
 *
 * Depends on
 *   booking.controller.ts, auth/role middleware, idempotency middleware,
 *   booking rate limiter (10 / 10 min / user)
 *
 * Rules: BR-012, BR-016; SEC-006, SEC-007, SEC-008
 * Contract: docs/10-api/README.md §2, §6; docs/07-architecture/LLD.md §12
 * Registry: docs/10-api/endpoint-registry.md
 */
