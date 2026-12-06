/**
 * refund.repository.ts — Refunds module — REPOSITORY (PLACEHOLDER)
 *
 * Layer:    repository
 * Module:   refunds
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Prisma access to this module's own table only: refunds.
 *
 * Owned table
 *   refunds   FK payment_id; FK booking_id (denormalised); amount_minor;
 *             currency; status (PENDING | PROCESSING | REFUNDED | FAILED);
 *             reason; tier_percent; created_at; updated_at
 *
 * Invariants enforced in the database
 *   - Partial unique index: one REFUNDED refund per payment.
 *   - CHECK(amount_minor >= 0 AND tier_percent BETWEEN 0 AND 100).
 *   - Amount must not exceed the captured payment amount; the service checks it
 *     and the constraint backs it up.
 *
 * Boundary constraints
 *   - The payments table is owned by the payments module. Changing a payment to
 *     REFUNDED is requested through that service, not written here.
 *   - The bookings table is owned by the bookings module and is never joined or
 *     written here.
 *
 * Notes
 *   - The reason vocabulary is not constrained by the contract, which accepts a
 *     free-text string, while the data dictionary names PASSENGER_CANCELLED,
 *     TRIP_CANCELLED, and LATE_PAYMENT. The validation strategy is undecided.
 *
 * Must not
 *   - store card data or provider secrets
 *   - expose a hard-delete path for financial records
 *
 * Rules: BR-013, BR-018, SEC-016
 * Open: OQ-005
 * Contract: docs/10-api/README.md §7, §8
 * Registry: docs/10-api/endpoint-registry.md
 */
