/**
 * booking.repository.ts — Bookings module — REPOSITORY (PLACEHOLDER)
 *
 * Layer:    repository
 * Module:   bookings
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Prisma access to this module's own tables:
 *     bookings, passengers, booking_seats
 *
 *   Passengers are NOT a separate module. Passenger rows are children of a
 *   booking and are owned here, together with booking_seats. There is no
 *   passengers module and no passengers table access from elsewhere.
 *
 * Access paths
 *   - insert bookings, passengers, booking_seats in the caller's transaction
 *   - booking by id scoped to user_id (ownership filter in the query, not after)
 *   - cursor-paginated list by user_id and optional status
 *   - PNR uniqueness probe and insert; collision is retried by the service
 *   - admin list without ownership filter, but role already checked in service
 *
 * Boundary
 *   The hold lookup and the reservation -> CONVERTED / allocation -> CONFIRMED
 *   updates belong to the reservations and inventory services. This repository
 *   must not update reservations or seat_allocations.
 *
 * Must not
 *   - hard-delete a booking (BR-018)
 *   - store a client-supplied price; booking_seats.fare_minor is the server
 *     snapshot (BR-015)
 *   - expose another passenger's rows through an unscoped query
 *
 * Rules: BR-012, BR-015, BR-016, BR-018; SEC-007, SEC-016
 * Open: OQ-024, OQ-025
 * Contract: docs/09-database/data-dictionary.md §5; docs/07-architecture/LLD.md §12
 * Registry: docs/10-api/endpoint-registry.md
 */
