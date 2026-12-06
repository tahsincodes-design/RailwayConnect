/**
 * tickets.api.ts — digital ticket and verification API service (PLACEHOLDER)
 *
 * Layer:    api service (client)
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Typed client for the passenger's printable ticket and for the operator's
 *   ticket verification surface.
 *
 * Calls
 *   GET  /bookings/{id}/ticket | authenticated, owner          | API-TKT-01 | 120/min/user
 *   POST /tickets/verify       | authenticated, OPERATOR/ADMIN | API-TKT-02 | 120/min/operator
 *
 *   GET returns a printable HTML ticket, or a JSON ticket DTO when the request
 *   asks for format=json. The ticket format is still open (OQ-012): HTML vs PDF
 *   vs JSON is not decided, so this service must not assume a binary download.
 *   POST /tickets/verify body: { token }. Returns { valid, pnr, passengerName,
 *   seat, travelDate }.
 *
 * Used by
 *   P-11 (digital ticket): GET on mount or "View ticket"
 *   P-16 / P-17 (operator verify surface, route /operator/verify): POST on scan
 *   or manual token submit
 *
 * Error behaviour
 *   GET 409 -> the booking is not CONFIRMED; show "not confirmed", not an error
 *       404 -> not found page; never confirm another passenger's booking
 *   POST 400 -> malformed token, inline guidance
 *        403 -> the signed-in user is not an operator or administrator
 *        422 -> invalid or void ticket; show the reason code only. Never echo
 *               passenger data from a failed verification (no PII in errors,
 *               page map §4)
 *        429 -> retry notice with Retry-After
 *
 * Must not
 *   - generate, sign, or decode a ticket token on the client; verification is
 *     the server's job (OQ-027)
 *   - render a ticket for a booking that is not CONFIRMED
 *   - print or log a token, a PNR, or passenger details beyond the screen
 *   - compute a fare, a seat assignment, or a travel date
 *   - call any admin or provider endpoint
 *
 * Contract: docs/10-api/README.md §7 (API-TKT-01, API-TKT-02)
 * Page map: docs/12-ui-ux/page-api-map.md §2, §4
 */
