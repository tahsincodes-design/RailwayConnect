/**
 * refund.types.ts — Refunds module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   refunds
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define DTOs and domain types for the refunds module. Type declarations only.
 *
 * Types (illustrative names, not implemented)
 *   - RefundStatus: PENDING | PROCESSING | REFUNDED | FAILED.
 *   - RefundReason: the accepted reason vocabulary, once it is agreed.
 *   - RefundRequest: reason, optional requested amountMinor.
 *   - RefundDTO: id, paymentId, bookingId, amountMinor, currency, status,
 *     tierPercent, createdAt.
 *   - RefundCalculation: the resolved tier percentage and amount, derived
 *     server-side.
 *
 * Conventions
 *   - Money is an integer count of poisha with currency BDT. No float.
 *   - tierPercent is an integer 0-100 and is a snapshot, not a live lookup.
 *   - Instants are ISO 8601 UTC strings at the transport boundary.
 *
 * Must not
 *   - contain runtime code or validation schemas
 *   - model a client-supplied tier or currency as authoritative
 *
 * Rules: BR-013, BR-015
 * Open: OQ-005
 * Contract: docs/10-api/README.md §7, §8
 * Registry: docs/10-api/endpoint-registry.md
 */
