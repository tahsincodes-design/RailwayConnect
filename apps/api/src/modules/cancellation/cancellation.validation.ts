/**
 * cancellation.validation.ts — Cancellation module — VALIDATION (PLACEHOLDER)
 *
 * Layer:    validation
 * Module:   cancellation
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define the strict schemas for the cancellation route. Unknown fields are
 *   rejected (SEC-005).
 *
 * Planned schemas
 *   bookingIdParams   { id: uuid }
 *   cancelBookingBody { reason?: string, max 200 characters }
 *
 * Bounds
 *   - reason is optional and length-bounded; it is stored as the cancellation
 *     reason, not used to decide eligibility.
 *   - There is no refund amount, tier, status, or owner field. A client cannot
 *     choose a refund (BR-020).
 *   - The cancellation window and tier selection are resolved in the service
 *     from configuration, not here.
 *
 * Must not
 *   - accept a refund amount, tier percent, status, or role
 *   - decide HTTP status codes or contain business rules
 *
 * Rules: BR-017, BR-020, SEC-007
 * Open: OQ-004, OQ-005
 * Contract: docs/10-api/README.md §6 (API-BKG-04)
 * Registry: docs/10-api/endpoint-registry.md
 */
