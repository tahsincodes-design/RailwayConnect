/**
 * reservation.routes.ts — Reservations module — ROUTES (PLACEHOLDER)
 *
 * Layer:    routes
 * Module:   reservations
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare the hold router and delegate to the controller. The router is
 *   mounted centrally in apps/api/src/http/router.ts under /api/v1.
 *
 * Mount points
 *   POST   /holds      | PASSENGER | API-INV-02 | Idempotency-Key recommended
 *   GET    /holds/{id} | owner     | API-INV-03 | status and server countdown
 *   DELETE /holds/{id} | owner     | API-INV-04 | release the hold
 *
 * Naming
 *   The module is named reservations, but its routes are /holds. This is
 *   intentional: "reservation" is the data entity, "hold" is the passenger-facing
 *   concept. Do not add a second /reservations route alias in v1.
 *
 * Must not
 *   - validate input, apply business rules, or touch Prisma
 *   - accept an expiry, status, or owner from the client
 *
 * Depends on
 *   reservation.controller.ts, auth middleware, role middleware,
 *   idempotency middleware, hold rate limiter (20 / 10 min / user)
 *
 * Rules: BR-006, BR-007, BR-016; SEC-006, SEC-007
 * Contract: docs/10-api/README.md §2, §5; docs/07-architecture/LLD.md §11
 * Registry: docs/10-api/endpoint-registry.md
 */
