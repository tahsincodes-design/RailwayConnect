/**
 * errors.ts — error envelope mapping (PLACEHOLDER)
 *
 * Layer:    api service (client) — error normalisation
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Maps the { error } envelope from docs/10-api/README.md §1.2 onto one
 *   client-facing error shape carrying: code, display-safe message, httpStatus,
 *   requestId, and optional field-level details plus a recovery hint.
 *
 *   The 15 stable error codes (docs/10-api/README.md §1.4) and their statuses:
 *     VALIDATION_FAILED              400
 *     UNAUTHENTICATED                401
 *     FORBIDDEN                      403
 *     NOT_FOUND                      404
 *     SEAT_UNAVAILABLE               409
 *     HOLD_EXPIRED                   409
 *     INVALID_STATE                  409
 *     IDEMPOTENCY_MISMATCH           409
 *     DUPLICATE                      409
 *     CANCELLATION_WINDOW_CLOSED     409
 *     PASSENGER_LIMIT_EXCEEDED       422
 *     FARE_MISMATCH                  422
 *     PAYMENT_AMOUNT_MISMATCH        422
 *     RATE_LIMITED                   429
 *     DEPENDENCY_UNAVAILABLE         503
 *
 *   Recovery hints (docs/12-ui-ux/README.md §12.3, page-api-map.md)
 *     409 SEAT_UNAVAILABLE          -> reselect on the seat map, highlight taken
 *     409 HOLD_EXPIRED              -> modal, "start again"
 *     409 INVALID_STATE             -> show the state message; no retry
 *     409 CANCELLATION_WINDOW_CLOSED-> explain the closed window; no retry
 *     409 IDEMPOTENCY_MISMATCH      -> treat as a defect, surface requestId
 *     422 PASSENGER_LIMIT_EXCEEDED  -> reduce the seat count
 *     422 FARE_MISMATCH             -> never shown as a passenger action; the
 *                                      server total wins (BR-014)
 *     422 PAYMENT_AMOUNT_MISMATCH   -> never render success; requestId only
 *     429 RATE_LIMITED              -> retry notice using Retry-After
 *     503 DEPENDENCY_UNAVAILABLE    -> banner plus retry action
 *
 *   A network failure with no envelope is mapped to a transport-level failure
 *   that carries no server code. Unknown codes fall back to a generic
 *   display-safe message and keep the requestId; never show the raw code as
 *   body text.
 *
 * Must not
 *   - expose a stack trace, SQL text, internal identifier, or any part of the
 *     response body beyond message, details, code, status and requestId
 *     (SEC-018)
 *   - decide whether a booking, payment, or seat is valid; it only translates
 *   - carry business rules or retry policy
 *   - contain React code or a client-component directive
 *
 * Contract: docs/10-api/README.md §1.2, §1.3, §1.4
 * Page map: docs/12-ui-ux/page-api-map.md §6
 */
