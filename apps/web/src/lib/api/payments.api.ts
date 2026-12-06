/**
 * payments.api.ts — sandbox payment API service (PLACEHOLDER)
 *
 * Layer:    api service (client)
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Typed client for the passenger side of a sandbox payment: initiate a
 *   payment intent for a booking, and read that booking's payment history.
 *
 * Calls
 *   POST /bookings/{id}/payment  | authenticated, owner | API-PAY-01 | 10/10min/user
 *   GET  /bookings/{id}/payments | authenticated, owner | API-PAY-02 | 120/min/user
 *
 *   POST requires an Idempotency-Key header (contract §1.6, 24 h retention).
 *   It takes NO body: the amount comes from the server, never from the client
 *   (BR-014). Returns 201 with paymentId, amountMinor, currency, checkoutUrl.
 *   GET returns a list of { id, amountMinor, currency, status, createdAt } and
 *   never provider secrets or event payloads.
 *
 * Used by
 *   P-09 (payment): POST on "Pay"; the page keeps a "do not close this window"
 *   note while the request is in flight (docs/12-ui-ux/README.md §12.1)
 *   P-10 (confirmation): payment history may support the status display
 *
 * Error behaviour
 *   503 DEPENDENCY_UNAVAILABLE -> banner plus retry action
 *   409 INVALID_STATE -> show the state message; the booking is not payable
 *   401 / 404 -> session or ownership failure; no detail about other bookings
 *   429 -> retry notice with Retry-After
 *
 * The webhook rule (important)
 *   POST /webhooks/payment is provider-only, authenticated by a signed header
 *   and not by a cookie (contract §7). It must NEVER be called
 *   from the browser. If any client code calls it, that is a DEFECT: it would
 *   attempt to forge a payment confirmation and it would fail signature
 *   verification. It is deliberately absent from this service.
 *
 * Must not
 *   - send an amount, a currency, or a total; the server owns the price
 *   - treat a checkout redirect, a success URL, or a client-side return as
 *     proof of payment (BR-009); confirmation comes from the server
 *   - store card data, PAN, CVV, or provider keys (SEC-014)
 *   - retry POST /bookings/{id}/payment without replaying the SAME
 *     Idempotency-Key, and never auto-retry it on 409
 *   - show a payment as confirmed because the request returned 201; 201 means
 *     an intent was created
 *
 * Contract: docs/10-api/README.md §7, §1.6
 * Page map: docs/12-ui-ux/page-api-map.md §2
 */
