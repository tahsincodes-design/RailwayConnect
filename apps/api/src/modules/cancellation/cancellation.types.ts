/**
 * cancellation.types.ts — Cancellation module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   cancellation
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare the cancellation result and refund-summary types. Types only.
 *
 * Planned types
 *   RefundStatus        'PENDING' | 'PROCESSING' | 'REFUNDED' | 'FAILED'
 *   RefundSummary       { amountMinor, currency: 'BDT', tierPercent, status }
 *   CancellationResult  { id, status: 'CANCELLED', refund: RefundSummary }
 *   CancelBookingInput  { bookingId, reason? }
 *
 * Notes
 *   - amountMinor is an integer in poisha; no floating-point money (BR-013).
 *   - tierPercent is the snapshot of the applied configuration tier (BR-020).
 *   - status is the terminal CANCELLED value in the result DTO.
 *   - RefundStatus is a discriminated union for exhaustive handling.
 *
 * Must not
 *   - include runtime code, Prisma models, or mock refunds
 *   - model a client-supplied refund amount or tier
 *
 * Rules: BR-013, BR-017, BR-018, BR-020
 * Open: OQ-005 (refund tier schema)
 * Contract: docs/10-api/README.md §6 (API-BKG-04)
 * Registry: docs/10-api/endpoint-registry.md
 */
