/**
 * booking-status.ts — Booking status constants — PLACEHOLDER
 *
 * Layer:    shared/constants
 * Module:   shared (packages/shared)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare the booking lifecycle states from AGENTS.md §8.1, which are
 *   PROVISIONAL until the booking ADR is accepted:
 *
 *     PENDING_PAYMENT   hold taken, payment not verified
 *     CONFIRMED         payment verified; ticket may be issued
 *     EXPIRED           hold expired before payment
 *     CANCELLED         cancelled by the passenger under policy
 *     COMPLETED         journey finished
 *     PAYMENT_REVIEW    late payment received after expiry; needs reconciliation
 *     REFUNDED          sandbox refund completed
 *
 * Depends on
 *   nothing
 *
 * Must not
 *   - add or rename a state before the booking ADR is accepted
 *   - be treated as an authorization signal on the client
 *   - imply that the client may set a status; only the server transitions it
 *   - be confused with `seat_allocations.status` (`HELD`, `CONFIRMED`,
 *     `RELEASED`), which is a separate state machine (AGENTS.md §8.2)
 *
 * Notes
 *   Transitions are validated inside a transaction; an invalid transition is
 *   `409 INVALID_STATE` (BR-017). Every payment-related transition traces to a
 *   stored payment event (BR-009, BR-010).
 *
 * Contract: AGENTS.md §8.1, §8 BR-017; docs/10-api/README.md §6, §7
 * Registry: docs/10-api/endpoint-registry.md
 */
