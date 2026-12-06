/**
 * coach.controller.ts — Coaches module — CONTROLLER (PLACEHOLDER)
 *
 * Layer:    controller
 * Module:   coaches
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Maps validated HTTP input to one coaches service call and formats the
 *   standard envelope. The train id comes from validated params; the coach body
 *   comes from validated input. Create returns 201 with the new coach.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST /admin/trains/{id}/coaches | OPERATOR, ADMIN | API-CAT-07
 *
 * Depends on
 *   coach.service.ts, response envelope helper, central error handler
 *
 * Must not
 *   - hold business rules, transactions, or Prisma calls
 *   - accept a capacity that disagrees with the generated seat count
 *
 * Rules: SEC-005, SEC-018
 * Contract: docs/10-api/README.md §8 (API-CAT-07)
 * Registry: docs/10-api/endpoint-registry.md
 */
