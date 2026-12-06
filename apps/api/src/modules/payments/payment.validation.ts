/**
 * payment.validation.ts — Payments module — VALIDATION (PLACEHOLDER)
 *
 * Layer:    validation
 * Module:   payments
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define strict Zod schemas for payment requests. Unknown fields are rejected
 *   (SEC-005). No business rules and no status decisions live here.
 *
 * Schemas to define (names illustrative, not implemented)
 *   - bookingId path parameter: UUID.
 *   - initiate payment: no body fields are accepted; Idempotency-Key header is
 *     required, opaque, and length-bounded.
 *   - payment history: limit (1-100, default 20) and opaque cursor.
 *   - webhook: X-Signature and X-Timestamp headers required; the provider
 *     envelope is parsed as untrusted input and narrowed field by field.
 *
 * Notes
 *   - Amount, currency, status, and booking reference are never accepted as
 *     authoritative request input; the service derives them.
 *   - Webhook fields must be validated before any signature comparison, but the
 *     comparison itself belongs to the service.
 *   - Whether the provider envelope is closed to unknown fields depends on the
 *     sandbox provider contract, which ADR-0010 has not yet approved.
 *
 * Depends on
 *   Zod, shared primitive schemas in packages/shared where practical
 *
 * Must not
 *   - decide payment status or map errors to HTTP status codes
 *   - coerce a client-supplied amount into a trusted value
 *
 * Rules: SEC-005, SEC-026
 * Open: OQ-025, ADR-0010 (proposed)
 * Contract: docs/10-api/README.md §7
 * Registry: docs/10-api/endpoint-registry.md
 */
