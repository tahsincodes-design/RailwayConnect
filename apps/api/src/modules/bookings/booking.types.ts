/**
 * booking.types.ts — Bookings module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   bookings
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare booking, passenger, and booking-seat types. Passenger is a child
 *   type of Booking; it is not a standalone module DTO.
 *
 * Planned types
 *   BookingStatus      'PENDING_PAYMENT' | 'CONFIRMED' | 'EXPIRED' | 'CANCELLED'
 *                      | 'COMPLETED' | 'PAYMENT_REVIEW' | 'REFUNDED'
 *   PassengerType      'ADULT' | 'CHILD'
 *   Passenger          { id, fullName, age, type }  -- no national id or card data
 *   BookingSeat        { seatAllocationId, passengerId, fareMinor }  -- poisha
 *   BookingSummary     { id, pnr, status, trip, totalMinor, currency }
 *   BookingDetail      { ...BookingSummary, passengers: Passenger[], seats: BookingSeat[] }
 *   CreateBookingInput { holdId, passengers: PassengerInput[] }
 *   AdminBookingItem   { id, pnr, status, userId, tripId, totalMinor, createdAt }
 *
 * Notes
 *   - totalMinor and fareMinor are integer poisha plus currency BDT (BR-013).
 *   - pnr is a server-generated human reference, separate from the booking id.
 *   - BookingStatus is a discriminated union for exhaustive transition handling.
 *
 * Must not
 *   - include runtime code, Prisma models, or mock bookings
 *   - model a client-supplied total or payment status
 *
 * Rules: BR-012, BR-013, BR-015
 * Contract: docs/10-api/README.md §6; docs/09-database/data-dictionary.md §5
 * Registry: docs/10-api/endpoint-registry.md
 */
