/**
 * notification.types.ts — Notifications module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   notifications
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define DTOs and domain types for the notifications module. Type
 *   declarations only.
 *
 * Types (illustrative names, not implemented)
 *   - NotificationType: BOOKING_CONFIRMED | TRIP_CANCELLED | REFUND_ISSUED.
 *   - NotificationDTO: id, type, payload, readAt, createdAt.
 *   - NotificationCreateInput: userId, type, minimal payload. Used only by
 *     other services through the module interface.
 *   - NotificationPayload: a minimal, non-secret projection. Its exact shape per
 *     type is not specified in the contract.
 *
 * Conventions
 *   - Instants are ISO 8601 UTC strings at the transport boundary.
 *   - readAt null means unread.
 *   - No delivery channel, recipient address, or provider id is modelled,
 *     because no outbound channel exists.
 *
 * Must not
 *   - contain runtime code or validation schemas
 *   - include tokens, secrets, or unnecessary personal data
 *
 * Rules: SEC-019, SEC-020
 * Open: OQ-026
 * Contract: docs/10-api/README.md §3
 * Registry: docs/10-api/endpoint-registry.md
 */
