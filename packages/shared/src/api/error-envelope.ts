/**
 * error-envelope.ts — Shared error DTO description — PLACEHOLDER
 *
 * Layer:    shared/api
 * Module:   shared (packages/shared)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Describe the one error shape the API returns:
 *
 *     {
 *       "error": {
 *         "code": "SEAT_UNAVAILABLE",
 *         "message": "The selected seat is no longer available for this journey segment.",
 *         "requestId": "req_01H…",
 *         "details": [{ "field": "seatIds", "issue": "overlap" }]
 *       }
 *     }
 *
 *   `message` is display-safe and may be shown to a passenger. `details` is
 *   optional and carries field-level validation information only.
 *
 * Depends on
 *   ./error-codes.ts
 *
 * Must not
 *   - describe a `message` that contains a stack trace, SQL, an internal id,
 *     or a secret (SEC-018)
 *   - carry a `details` payload that echoes a password or token
 *   - be parsed for control flow by substring-matching the message; branch on
 *     `code`
 *   - omit `requestId`
 *
 * Contract: AGENTS.md §10.2, §12.5; docs/10-api/README.md §1.2
 * Registry: docs/10-api/endpoint-registry.md
 */
