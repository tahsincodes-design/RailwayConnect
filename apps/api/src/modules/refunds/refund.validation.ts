/**
 * refund.validation.ts — Refunds module — VALIDATION (PLACEHOLDER)
 *
 * Layer:    validation
 * Module:   refunds
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define strict Zod schemas for refund requests. Unknown fields are rejected
 *   (SEC-005). No business rules and no status decisions.
 *
 * Schemas to define (names illustrative, not implemented)
 *   - paymentId path parameter: UUID.
 *   - refund body: reason string, required and length-bounded; amountMinor
 *     optional, a positive integer in poisha. The contract does not state a
 *     reason length bound, so a bound must be agreed before implementation.
 *   - refund list query: status allowlist, limit (1-100), opaque cursor. Any
 *     further filter is not in the contract and must not be added silently.
 *
 * Notes
 *   - An amount greater than the captured amount is a business-rule violation
 *     handled by the service, not a schema failure.
 *   - tierPercent is never accepted from the client; it is derived server-side.
 *
 * Depends on
 *   Zod, shared money and pagination schemas in packages/shared where practical
 *
 * Must not
 *   - accept a currency, status, or tier percentage from the client
 *   - decide whether a refund is permitted
 *
 * Rules: SEC-005, BR-013, BR-014
 * Open: OQ-005
 * Contract: docs/10-api/README.md §7, §8
 * Registry: docs/10-api/endpoint-registry.md
 */
