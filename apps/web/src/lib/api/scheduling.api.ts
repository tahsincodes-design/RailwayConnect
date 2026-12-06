/**
 * scheduling.api.ts — scheduling write API service (PLACEHOLDER)
 *
 * Layer:    api service (client)
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Client for the operator scheduling surface behind P-20 (trips): create a
 *   draft trip, publish it with generated inventory, change its status, and
 *   read its passenger manifest.
 *
 * Calls
 *   POST  /admin/trips                | OPERATOR/ADMIN | API-SCH-01 | 120/min/user
 *   POST  /admin/trips/{id}/publish   | OPERATOR/ADMIN | API-SCH-02 | 120/min/user
 *   PATCH /admin/trips/{id}/status    | OPERATOR/ADMIN | API-SCH-03 | 120/min/user
 *   GET   /admin/trips/{id}/manifest  | OPERATOR/ADMIN | API-SCH-04 | 120/min/user
 *
 * Used by
 *   P-20 (trips): create draft; publish; cancel or advance; open manifest
 *
 * Error behaviour
 *   400 -> malformed body or id; map to the field, no retry
 *   401 -> clear cached session, redirect to login
 *   403 -> generic "not available"; never confirm what exists
 *   404 -> manifest for an unknown trip; render not-found
 *   409 DUPLICATE (SCH-01) -> the train already has a trip on that service
 *          date; show the clash on the date field. A past service date is
 *          rejected as a validation error, not retried.
 *   409 INVALID_STATE -> an illegal status move (SCH-03) or publish from the
 *          wrong state (SCH-02); show the message and do not retry
 *   422 (SCH-02) -> incomplete configuration (missing coaches, seats, or
 *          fares); list what the server reports and send the operator back
 *   429 -> retry notice with Retry-After
 *   5xx -> banner; never report a publish as successful on doubt
 *
 * Publication is not idempotent from the client's view
 *   Publishing generates inventory atomically on the server. A timeout is not
 *   proof of failure; do not retry blindly. Re-read the trip and let the
 *   server's state decide. The same caution applies to a status change.
 *
 * Cancellation (SCH-03) requires double confirmation in the UI before the
 * request is sent. Measure and fare rules stay on the server (BR-014).
 *
 * Not in the contract (do not add)
 *   GET /trips (collection) is LLD-only and absent from the operation
 *   catalogue, yet P-17 depends on it. Recorded as a contract gap for
 *   api-architect; this service must not invent it. Trip detail GET
 *   /trips/{id} stays in trips.api.ts.
 *
 * Must not
 *   - decide whether the caller is an operator; let a 403 handle the rest
 *   - build inventory, compute fares, or expand a coach into seats on the
 *     client; publication does that atomically on the server
 *   - show contact details in the manifest; names and seats only (SCH-04)
 *   - skip the double confirmation on cancellation
 *
 * Registry: docs/10-api/endpoint-registry.md
 * Contract: docs/10-api/README.md §8 (API-CAT-03…API-SCH-04)
 * Page map: docs/12-ui-ux/page-api-map.md §4
 */
