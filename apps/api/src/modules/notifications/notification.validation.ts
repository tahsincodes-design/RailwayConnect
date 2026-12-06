/**
 * notification.validation.ts — Notifications module — VALIDATION (PLACEHOLDER)
 *
 * Layer:    validation
 * Module:   notifications
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define strict Zod schemas for notification requests. Unknown fields are
 *   rejected (SEC-005). No business rules and no status decisions.
 *
 * Schemas to define (names illustrative, not implemented)
 *   - list query: limit (1-100, default 20), opaque cursor, unreadOnly boolean.
 *   - notificationId path parameter: UUID.
 *   - mark-read body: read is the literal true. The contract shows only
 *     { "read": true }; accepting false or an absent value is undecided.
 *
 * Notes
 *   - unreadOnly must be parsed explicitly; a string "false" is not a boolean.
 *   - No user id is accepted from the request; it comes from the session.
 *
 * Depends on
 *   Zod, shared pagination schemas in packages/shared where practical
 *
 * Must not
 *   - accept a userId, role, or ownership field
 *   - decide whether a notification belongs to the caller
 *
 * Rules: SEC-005, SEC-008
 * Open: OQ-026
 * Contract: docs/10-api/README.md §3
 * Registry: docs/10-api/endpoint-registry.md
 */
