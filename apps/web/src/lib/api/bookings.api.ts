/**
 * bookings.api.ts — booking API service (PLACEHOLDER)
 *
 * Layer:    api service (client)
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Typed client for the booking resource: create from a hold, list own
 *   bookings, read one booking, and cancel it.
 *
 * Calls
 *   POST /bookings            | authenticated, PASSENGER | API-BKG-01 | 10/10min/user
 *   GET  /bookings            | authenticated            | API-BKG-02 | 120/min/user
 *   GET  /bookings/{id}       | authenticated, owner     | API-BKG-03 | 120/min/user
 *   POST /bookings/{id}/cancel| authenticated, owner     | API-BKG-04 | 120/min/user
 *
 *   POST /bookings requires an Idempotency-Key header (contract §1.6, 24 h
 *   retention). Body: { holdId, passengers[{ fullName, age, type }] } where
 *   passenger count equals seat count and type is ADULT | CHILD. Returns 201
 *   with id, pnr, status PENDING_PAYMENT, totalMinor, currency, expiresAt.
 *   GET /bookings query: status, limit, cursor. Ownership filtering is applied
 *   by the server in the query, not by the client after fetching (SEC-007).
 *   POST cancel body: { reason? } up to 200 characters; Idempotency-Key is
 *   optional. Returns 200 with status CANCELLED and a refund summary.
 *
 * Used by
 *   P-08 (summary): POST /bookings on "Create booking"
 *   P-10 (confirmation): GET /bookings/{id}, then poll while PENDING_PAYMENT
 *   P-12 (dashboard): GET /bookings?status=
 *   P-13 (history): GET /bookings with filters and cursor
 *   P-14 (detail): GET /bookings/{id}; POST cancel from the confirm dialog
 *
 * Why cancel lives here
 *   The API backend owns a separate cancellation module, but the frontend
 *   groups by RESOURCE, not by backend module. Cancellation is an action on a
 *   booking, so it belongs in this service. Do not create a cancellation.api.ts
 *   mirroring the server's internal layout; module boundaries are a server
 *   concern (AGENTS.md §6.2, §6.3).
 *
 * Error behaviour
 *   POST /bookings 409 HOLD_EXPIRED -> modal, "start again" (BR-011)
 *                  409 IDEMPOTENCY_MISMATCH -> defect; surface requestId
 *                  422 -> passenger count or age mismatch, map to fields
 *                  429 -> retry notice with Retry-After
 *   GET 404 -> not found page; never confirm that another passenger's booking
 *             exists (SEC-007)
 *   cancel 409 INVALID_STATE / 409 CANCELLATION_WINDOW_CLOSED -> show the
 *             reason; no retry; render the refund tier on success
 *
 * Must not
 *   - generate, guess, or format a PNR; render the server's pnr (BR-012)
 *   - compute the total, the refund, or the refund tier (BR-013, BR-014)
 *   - advance a booking's status locally; only the server transitions state
 *     (BR-017)
 *   - poll aggressively on P-10; back off and never show a false success
 *     (page map §2)
 *   - hard-delete or hide a booking on cancel; cancellation is a status change
 *     (BR-018)
 *
 * Contract: docs/10-api/README.md §6, §1.6
 * Page map: docs/12-ui-ux/page-api-map.md §2, §3
 */
