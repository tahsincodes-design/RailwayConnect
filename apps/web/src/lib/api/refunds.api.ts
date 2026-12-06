/**
 * refunds.api.ts — refund queue and refund issue API service (PLACEHOLDER)
 *
 * Layer:    api service (client)
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Typed client for the administrator refund surface: read the refund queue and
 *   issue a refund against a captured payment.
 *
 * Calls
 *   GET  /admin/refunds            | authenticated, ADMIN | API-ADM-09 | 120/min/user
 *   POST /admin/payments/{id}/refund | authenticated, ADMIN | API-PAY-04 | 120/min/user
 *
 *   POST body: { reason, amountMinor? }. Validation is server-side: a captured
 *   payment must exist, no successful refund may already exist, and the amount
 *   may not exceed the captured amount. Returns 201 with id, amountMinor, status.
 *
 * Used by
 *   P-23 (payments and refunds): GET on filter change; POST on confirm, after a
 *   dialog that shows the amount (docs/12-ui-ux/README.md §12.5)
 *
 * Error behaviour
 *   422 -> duplicate refund or amount exceeds captured; show the message, do not
 *          retry
 *   403 -> the signed-in user is not an administrator
 *   404 -> payment not found
 *   409 -> state conflict from the server; show it as-is
 *   429 -> retry notice with Retry-After
 *
 * Why the payment refund call sits in this file
 *   The refund queue and the refund action are one administrator workflow, so
 *   they are grouped by workflow rather than by the /admin or /payments prefix
 *   in the path. The endpoint ids (API-ADM-09, API-PAY-04) are still the
 *   contract reference; grouping is a frontend convenience only.
 *
 * Must not
 *   - compute a refund amount, a tier percentage, or a remaining balance
 *     (BR-013, BR-014); render amountMinor from the server
 *   - pre-fill a refundable amount that the server has not returned
 *   - hide the confirmation dialog for a refund
 *   - treat a 201 as a settled refund; 201 means the refund was accepted
 *   - expose provider identifiers or event payloads in the UI
 *
 * Contract: docs/10-api/README.md §7 (API-PAY-04), §8 (API-ADM-09)
 * Page map: docs/12-ui-ux/page-api-map.md §5
 */
