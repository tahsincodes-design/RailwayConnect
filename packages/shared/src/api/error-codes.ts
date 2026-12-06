/**
 * error-codes.ts — Browser-safe error code mirror — PLACEHOLDER
 *
 * Layer:    shared/api
 * Module:   shared (packages/shared)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Mirror the 15 stable error codes so the web client can branch on them
 *   without importing server code:
 *
 *     VALIDATION_FAILED
 *     UNAUTHENTICATED
 *     FORBIDDEN
 *     NOT_FOUND
 *     SEAT_UNAVAILABLE
 *     HOLD_EXPIRED
 *     INVALID_STATE
 *     IDEMPOTENCY_MISMATCH
 *     DUPLICATE
 *     CANCELLATION_WINDOW_CLOSED
 *     PASSENGER_LIMIT_EXCEEDED
 *     FARE_MISMATCH
 *     PAYMENT_AMOUNT_MISMATCH
 *     RATE_LIMITED
 *     DEPENDENCY_UNAVAILABLE
 *
 * Depends on
 *   nothing; pure constants
 *
 * Must not
 *   - contain a status code mapping that could drift from the server; the
 *     server catalogue is authoritative
 *   - contain an internal message, table name, or SQL fragment
 *   - contain a server-only value, secret, or feature flag
 *   - add a code that does not exist in docs/10-api/README.md §1.4
 *
 * Notes
 *   The server-side catalogue lives in
 *   apps/api/src/http/errors/error-codes.ts. The two lists must stay
 *   identical; a divergence is a defect.
 *
 * Contract: docs/10-api/README.md §1.4; AGENTS.md §12.5
 * Registry: docs/10-api/endpoint-registry.md
 */
