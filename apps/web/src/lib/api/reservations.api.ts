/**
 * reservations.api.ts — seat hold API service (PLACEHOLDER)
 *
 * Layer:    api service (client)
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Typed client for the temporary seat hold that spans seat selection through
 *   the booking summary: create it, read its status and countdown, release it.
 *
 * Calls
 *   POST   /holds     | authenticated, PASSENGER | API-INV-02 | 20/10min/user
 *   GET    /holds/{id}| authenticated, owner      | API-INV-03 | 120/min/user
 *   DELETE /holds/{id}| authenticated, owner      | API-INV-04 | 120/min/user
 *
 *   POST body: { tripId, from, to, seatIds[] } — 1..MAX_SEATS_PER_BOOKING
 *   seats, from < to, no duplicates. Idempotency-Key is recommended by the
 *   contract (§5) though not required; send one and reuse it on a retry.
 *   POST returns 201 with id, tripId, expiresAt, seats[].
 *   GET returns expiresAt AND serverNow.
 *   DELETE returns 204.
 *
 * Used by
 *   P-06 (seat selection): POST on "Continue"
 *   P-07 (passenger details): GET on mount
 *   P-08 (booking summary): GET on mount, then POST /bookings
 *
 * Countdown rule
 *   The countdown is computed from the server's serverNow and expiresAt pair,
 *   never from the browser clock and never from a locally stored start time.
 *   The client cannot extend or revive a hold (BR-007); there is no endpoint
 *   for it, so do not simulate one. When the countdown reaches zero, stop and
 *   re-read the hold instead of assuming the seats are gone.
 *
 * Error behaviour
 *   POST  409 SEAT_UNAVAILABLE -> highlight the taken seats, offer reselect
 *         422 PASSENGER_LIMIT_EXCEEDED -> limit message, reduce selection
 *         429 -> retry notice with Retry-After
 *   GET   404 / 409 -> "hold expired, start again" (page map §2)
 *   DELETE 409 -> the hold was already converted to a booking; navigate to the
 *          booking rather than showing an error
 *
 * Must not
 *   - compute a fare or total; the hold carries seats, not a price
 *   - treat a hold as a confirmed booking (BR-009)
 *   - store the hold id in a global client store; it belongs in the URL or the
 *     query cache
 *   - retry POST /holds automatically on 409; that needs a new user decision
 *
 * Contract: docs/10-api/README.md §5
 * Page map: docs/12-ui-ux/page-api-map.md §2
 */
