/**
 * error-codes.ts — Stable error code catalogue — PLACEHOLDER
 *
 * Layer:    http/errors
 * Module:   platform (src/http)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Hold the 15 stable, machine-readable error codes with their HTTP status
 *   and a display-safe message. Source: docs/10-api/README.md §1.4.
 *
 *     VALIDATION_FAILED           400  Schema rejection
 *     UNAUTHENTICATED             401  No or invalid session
 *     FORBIDDEN                   403  Role lacks permission
 *     NOT_FOUND                   404  Resource missing or hidden
 *     SEAT_UNAVAILABLE            409  Exclusion constraint rejected the allocation
 *     HOLD_EXPIRED                409  Hold no longer valid
 *     INVALID_STATE               409  Disallowed state transition
 *     IDEMPOTENCY_MISMATCH        409  Same key, different request
 *     DUPLICATE                   409  Unique constraint violation
 *     CANCELLATION_WINDOW_CLOSED  409  Too close to departure
 *     PASSENGER_LIMIT_EXCEEDED    422  Over the configured maximum
 *     FARE_MISMATCH               422  Client total differs from server total (ignored, logged)
 *     PAYMENT_AMOUNT_MISMATCH     422  Webhook amount differs
 *     RATE_LIMITED                429  Throttled
 *     DEPENDENCY_UNAVAILABLE      503  Sandbox or database unavailable
 *
 * Depends on
 *   nothing internal
 *
 * Must not
 *   - rename or renumber a code; codes are a stable public contract
 *   - add a code without updating docs/10-api/README.md §1.4 and the
 *     browser-safe mirror in packages/shared/src/api/error-codes.ts
 *   - carry an internal message, a table name, or a SQL fragment
 *   - be reused for a different meaning
 *   - include a code that only one endpoint uses without documenting it
 *
 * Notes
 *   A breaking change to a code's meaning requires a new API version
 *   (AGENTS.md §10.6).
 *
 * Contract: docs/10-api/README.md §1.3, §1.4; AGENTS.md §10.2, §10.3
 * Registry: docs/10-api/endpoint-registry.md
 */
