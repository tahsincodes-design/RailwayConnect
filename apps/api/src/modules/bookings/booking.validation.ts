/**
 * booking.validation.ts — Bookings module — VALIDATION (PLACEHOLDER)
 *
 * Layer:    validation
 * Module:   bookings
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define strict schemas for booking creation, reads, and admin listing.
 *   Unknown fields are rejected (SEC-005).
 *
 * Planned schemas
 *   createBookingBody {
 *     holdId: uuid,
 *     passengers: [{ fullName: 2..100, age: integer 0..120,
 *                    type: 'ADULT' | 'CHILD' }]
 *   }
 *   bookingIdParams   { id: uuid }
 *   listBookingsQuery { status?: allowlist, limit?: 1..100, cursor?: opaque }
 *   adminBookingsQuery{ status?, userId?, tripId?, limit?, cursor? }
 *
 * Bounds
 *   - passengers length is 1..MAX_SEATS_PER_BOOKING at schema level; the
 *     equality with the hold's seat count is enforced in the service.
 *   - No price, total, discount, pnr, role, or paymentStatus field exists.
 *   - Idempotency-Key header is required for create and length-bounded.
 *   - Sort and filter fields are allowlisted; an unknown value is a 400.
 *
 * Must not
 *   - accept a client price or role
 *   - decide HTTP status codes or contain business rules
 *
 * Rules: BR-012, BR-014; SEC-005, SEC-008
 * Contract: docs/10-api/README.md §6, §8
 * Registry: docs/10-api/endpoint-registry.md
 */
