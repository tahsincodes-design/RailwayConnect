/**
 * refund.service.ts — Refunds module — SERVICE (PLACEHOLDER)
 *
 * Layer:    service
 * Module:   refunds
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Calculate and record simulated refunds against a captured sandbox payment.
 *   No real money moves.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts, planned)
 *   POST /admin/payments/{id}/refund | ADMIN | API-PAY-04
 *   GET  /admin/refunds              | ADMIN | API-ADM-09
 *
 * Business rules
 *   - The target payment must exist and be captured (SUCCEEDED).
 *   - The refund amount is at most the captured amount, in integer poisha with
 *     currency BDT. Floating-point money is forbidden (BR-013).
 *   - At most one successful refund per payment; the partial unique index is the
 *     final arbiter and a race loses with a conflict, never a partial success.
 *   - Money is simulated only; there is no provider call and no real transfer.
 *   - Refund issuance is privileged and must be audited (SEC-022).
 *   - The cancellation flow calls this service; it does not insert refund rows
 *     itself.
 *
 * Idempotency
 *   The owner instruction requires that a replayed refund returns the original
 *   outcome and that the same key with a different request returns
 *   409 IDEMPOTENCY_MISMATCH. API §1.6 does not list refunds, so this is a
 *   contract gap to confirm before implementation.
 *
 * Transaction scope
 *   Insert the refund, update the payment to REFUNDED through the payments
 *   service, and write the audit row in one transaction. A notification is
 *   requested after commit; the delivery mechanism is undecided (OQ-026).
 *
 * Undecided
 *   The exact refund tier schema is OQ-005 and is not approved. Tier percentages
 *   must not be hardcoded here.
 *
 * Depends on
 *   refund.repository, payments (captured amount and status), bookings
 *   (cancellation context), notifications, audit
 *
 * Must not
 *   - issue a second successful refund for the same payment
 *   - exceed the captured amount or use a float
 *   - write another module's tables
 *
 * Rules: BR-013, BR-017, BR-018, SEC-022
 * Open: OQ-005
 * Contract: docs/10-api/README.md §7, §8
 * Registry: docs/10-api/endpoint-registry.md
 */
