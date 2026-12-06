/**
 * reservation.validation.ts — Reservations module — VALIDATION (PLACEHOLDER)
 *
 * Layer:    validation
 * Module:   reservations
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define strict schemas for hold creation, params, and the idempotency header.
 *   Unknown fields are rejected (SEC-005).
 *
 * Planned schemas
 *   createHoldBody  { tripId: uuid, from: integer, to: integer, seatIds: uuid[] }
 *   holdIdParams    { id: uuid }
 *   idempotencyKey  header, 1..200 characters; required for replay safety,
 *                   recommended by the contract
 *
 * Bounds
 *   - 1 <= seatIds.length <= MAX_SEATS_PER_BOOKING (configuration value).
 *   - from < to; duplicate seat ids rejected.
 *   - There is deliberately no expiry, status, or user field. A client cannot
 *     extend or revive a hold (BR-007).
 *   - Seats belonging to the trip is re-checked in the service.
 *
 * Must not
 *   - accept an expiry, role, owner, or price
 *   - decide HTTP status codes or contain business rules
 *
 * Rules: BR-006, BR-007; SEC-005, SEC-008
 * Contract: docs/10-api/README.md §5
 * Registry: docs/10-api/endpoint-registry.md
 */
