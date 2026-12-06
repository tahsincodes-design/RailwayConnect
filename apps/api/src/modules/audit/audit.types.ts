/**
 * audit.types.ts — Audit module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   audit
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define the audit event and read DTOs. Type declarations only.
 *
 * Types (illustrative names, not implemented)
 *   - AuditOutcome: SUCCESS | FAILURE.
 *   - AuditEvent: actorId (nullable), actorRole (nullable), action, targetType,
 *     targetId (nullable), outcome, reason (optional), requestId. This is the
 *     internal record(event) input from LLD §19.
 *   - AuditLogEntry: the read DTO returned by GET /admin/audit.
 *   - AuditQuery: the validated filter for the read path.
 *
 * Conventions
 *   - occurredAt is assigned by the server, never by the caller.
 *   - requestId is the correlation id from the request context.
 *   - No field may carry a token, password, card value, or full payload.
 *
 * Must not
 *   - contain runtime code or validation schemas
 *   - model a mutable audit row
 *
 * Rules: SEC-019, SEC-022
 * Contract: docs/10-api/README.md §8
 * Registry: docs/10-api/endpoint-registry.md
 */
