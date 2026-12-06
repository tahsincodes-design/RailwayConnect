/**
 * inventory.api.ts — seat map API service (PLACEHOLDER)
 *
 * Layer:    api service (client)
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Typed client for the segment seat map: coaches, classes, and per-seat
 *   status for one boarding-to-destination interval.
 *
 * Calls
 *   GET /trips/{id}/seat-map | public | API-INV-01 | 120/min/IP
 *
 *   Query: from (int) and to (int) — stop sequences, not station codes.
 *   Validation: 1 <= from < to <= maxSequence, and the trip is PUBLISHED.
 *   Response: coaches[{ code, travelClass, seats[{ id, label, accessible,
 *   status: FREE | TAKEN }] }].
 *
 * Used by
 *   P-03 (trip detail): on class selection; inline "availability unavailable"
 *                       on error
 *   P-06 (seat selection): on mount and on segment change; banner with retry
 *
 * Error behaviour
 *   400 -> the segment is invalid; show inline guidance, do not retry unchanged
 *   404 -> trip missing or not published; render not-found
 *   429 -> retry notice with Retry-After
 *   failure -> banner with retry; never show a stale map as current
 *
 * Advisory data — the important rule
 *   The seat map is ADVISORY. A FREE label is a snapshot, not a guarantee.
 *   Only creating a hold through reservations.api.ts is authoritative, and a
 *   409 SEAT_UNAVAILABLE from it is a normal outcome. The UI must highlight the taken seats and let
 *   the passenger reselect rather than treating the map as a reservation.
 *
 * Must not
 *   - treat FREE as a hold, a promise, or a price quote
 *   - disable a seat permanently on the client, or mark a seat TAKEN locally
 *   - compute availability counts, fares, or ownership
 *   - create or release holds; that is reservations.api.ts
 *
 * Contract: docs/10-api/README.md §5 (API-INV-01)
 * Page map: docs/12-ui-ux/page-api-map.md §1, §2
 */
