/**
 * payment.service.ts — Payments module — SERVICE (PLACEHOLDER)
 *
 * Layer:    service
 * Module:   payments
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Create sandbox payment intents, verify signed provider events, and confirm
 *   bookings only on verified success.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts, planned)
 *   POST /bookings/{id}/payment  | owner           | API-PAY-01 | Idempotency-Key required
 *   GET  /bookings/{id}/payments | owner           | API-PAY-02
 *   POST /webhooks/payment       | provider (HMAC) | API-PAY-03 | no session, no CSRF
 *
 * Business rules
 *   - The amount and currency are derived from the booking's stored fare
 *     snapshot. The client never supplies either (BR-014).
 *   - Payment initiation requires an Idempotency-Key. Replay with the same key
 *     and same request returns the original outcome; the same key with a
 *     different request returns 409 IDEMPOTENCY_MISMATCH (API §1.6, H-5).
 *   - Webhook verification order is fixed and must not be reordered:
 *     signature -> timestamp (<= 5 min) -> event uniqueness -> amount ->
 *     currency -> booking reference -> state transition.
 *   - Duplicate provider event returns the previously recorded outcome, never a
 *     second booking, charge, or ticket (BR-010).
 *   - A success arriving after hold expiry is reconciled: rebook only if
 *     inventory is still free, otherwise refund, otherwise flag for manual
 *     review. It never overwrites another booking (BR-011).
 *   - Ownership is checked against the booking's owner; a foreign booking is
 *     reported as 404, not 403 (SEC-007).
 *
 * Transaction scope
 *   One transaction inserts the payment event (unique on provider + event id)
 *   and performs the conditional booking transition. A failure changes nothing.
 *   The booking transition is requested through the bookings service interface
 *   so this module never writes another module's table (AGENTS.md §6.3).
 *
 * Approval
 *   Atomicity and conditional-update semantics are designed, not approved.
 *   Depends on OQ-025 and ADR-0010, both still pending.
 *
 * Depends on
 *   payment.repository, bookings (state transition), audit, sandbox provider client
 *
 * Must not
 *   - trust a redirect or a client-supplied amount
 *   - store card data or provider secrets
 *   - confirm a booking on a failed, mismatched, or stale event
 *
 * Rules: BR-009, BR-010, BR-011, BR-013, SEC-014, SEC-015, SEC-025, SEC-026
 * Open: OQ-025, ADR-0010 (proposed)
 * Contract: docs/10-api/README.md §7
 * Registry: docs/10-api/endpoint-registry.md
 */

import pool from "../../config/db.ts";
import type { Payment } from "./payment.model.ts";

const loadAllPayments = async (): Promise<Payment[]> => {
    const result = await pool.query<Payment>(
        "SELECT * FROM payments"
    );

    return result.rows;
};
export default {
    loadAllPayments
}
