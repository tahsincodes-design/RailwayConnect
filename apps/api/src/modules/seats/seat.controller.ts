/**
 * seat.controller.ts — Seats module — CONTROLLER (PLACEHOLDER)
 *
 * Layer:    controller
 * Module:   seats
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Maps validated HTTP input to one seats service call and formats the standard
 *   envelope. The coach id comes from validated params; the seat definitions
 *   come from validated input. Create returns 201 with the generated seats.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST /admin/coaches/{id}/seats | OPERATOR, ADMIN | API-CAT-08
 *
 * Depends on
 *   seat.service.ts, response envelope helper, central error handler
 *
 * Must not
 *   - hold business rules, transactions, or Prisma calls
 *   - accept labels that duplicate an existing seat in the coach
 *
 * Rules: SEC-005, SEC-018
 * Contract: docs/10-api/README.md §8 (API-CAT-08)
 * Registry: docs/10-api/endpoint-registry.md
 */
