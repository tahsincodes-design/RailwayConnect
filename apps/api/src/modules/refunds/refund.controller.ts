/**
 * refund.controller.ts — Refunds module — CONTROLLER (PLACEHOLDER)
 *
 * Layer:    controller
 * Module:   refunds
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Map validated HTTP input to exactly one service call and render the
 *   documented envelope. No business rules, no Prisma, no money arithmetic.
 *
 * HTTP surface
 *   POST /admin/payments/{id}/refund -> 201 { data: { id, amountMinor, status } }
 *   GET  /admin/refunds              -> 200 { data: [ ... ], meta: { nextCursor } }
 *
 * Notes
 *   - The captured amount is read by the service, never from the request. The
 *     optional amountMinor is only a requested ceiling.
 *   - Errors map centrally to UNAUTHENTICATED, FORBIDDEN, NOT_FOUND,
 *     INVALID_STATE, DUPLICATE, IDEMPOTENCY_MISMATCH, or 422 for an over-refund.
 *   - Every response carries the request id.
 *
 * Depends on
 *   refund.validation, refund.service, response envelope helper (planned)
 *
 * Must not
 *   - compute a refund amount or a tier percentage
 *   - return payment provider data or internal identifiers beyond the refund DTO
 *
 * Rules: BR-013, SEC-018
 * Open: OQ-005 (refund tiers)
 * Contract: docs/10-api/README.md §7, §8
 * Registry: docs/10-api/endpoint-registry.md
 */
