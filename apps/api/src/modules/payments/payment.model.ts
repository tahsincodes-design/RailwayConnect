/**
 * payment.types.ts — Payments module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   payments
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define DTOs and domain types for the payments module. Type declarations only.
 *
 * Types (illustrative names, not implemented)
 *   - PaymentStatus: PENDING | SUCCEEDED | FAILED | EXPIRED | REFUNDED.
 *   - PaymentSummary: id, amountMinor, currency, status, createdAt. Never a
 *     provider reference or event payload.
 *   - PaymentInitiationResult: paymentId, amountMinor, currency, checkoutUrl.
 *   - ProviderEventEnvelope (untrusted): provider, providerEventId,
 *     paymentReference, amountMinor, currency, status, occurredAt.
 *   - VerifiedPaymentEvent: the envelope after signature, timestamp, uniqueness,
 *     amount, currency, and reference checks have passed.
 *   - PaymentOutcome: the recorded result replayed for a duplicate event.
 *   - ReconciliationDecision: rebook | refund | manual review, for a late
 *     payment after hold expiry.
 *
 * Conventions
 *   - Money is an integer count of poisha with currency BDT. No float.
 *   - Instants are ISO 8601 UTC strings at the transport boundary.
 *   - No card fields exist in any type.
 *
 * Must not
 *   - contain runtime code, constants with behaviour, or validation schemas
 *   - model a client-supplied amount or status as authoritative
 *
 * Rules: BR-013, SEC-014
 * Open: OQ-025, ADR-0010 (proposed)
 * Contract: docs/10-api/README.md §7
 * Registry: docs/10-api/endpoint-registry.md
 */
export type PaymentStatus =
    | "PENDING"
    | "CAPTURED"
    | "FAILED"
    | "CANCELLED"
    | "REFUNDED"
    | "PARTIALLY_REFUNDED";

export interface Payment {
    id: string;
    booking_id: string;
    amount_minor: number;
    currency: "BDT";
    status: PaymentStatus;
    provider: string;
    provider_reference: string | null;
    idempotency_key: string;
    checkout_url: string | null;
    created_at: Date;
    updated_at: Date;
}