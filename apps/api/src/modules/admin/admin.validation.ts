/**
 * admin.validation.ts — Administration module — VALIDATION (PLACEHOLDER)
 *
 * Layer:    validation
 * Module:   admin
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define strict Zod schemas for configuration requests. Unknown fields are
 *   rejected (SEC-005). No business rules and no status decisions.
 *
 * Schemas to define (names illustrative, not implemented)
 *   - PATCH config body: seatHoldMinutes optional integer 5-30;
 *     maxSeatsPerBooking optional integer 1-10; refundTiers optional object
 *     whose schema is undecided (OQ-005).
 *   - GET config: no query parameters are defined by the contract.
 *
 * Notes
 *   - Whether an empty PATCH body is a validation error or a no-op is not
 *     specified in the contract.
 *   - refundTiers must not be accepted as an arbitrary object; its shape needs a
 *     decision before implementation.
 *   - Bounds are duplicated as database CHECK constraints where practical; the
 *     schema is not the only guard.
 *
 * Depends on
 *   Zod, shared money schemas in packages/shared where practical
 *
 * Must not
 *   - accept a version, actor, or effective date from the client
 *   - decide whether a configuration change is permitted
 *
 * Rules: SEC-005, BR-013
 * Open: OQ-001, OQ-002, OQ-005
 * Contract: docs/10-api/README.md §8
 * Registry: docs/10-api/endpoint-registry.md
 */
