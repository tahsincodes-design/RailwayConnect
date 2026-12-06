/**
 * audit.api.ts — admin audit log API service (PLACEHOLDER)
 *
 * Layer:    api service (client)
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Typed client for the administrator audit log: a paginated, read-only list of
 *   privileged actions.
 *
 * Calls
 *   GET /admin/audit | authenticated, ADMIN | API-ADM-05 | 120/min/user
 *
 *   Query: actorId, action, from, to, limit, cursor.
 *   Response rows: actorId, actorRole, action, targetType, targetId, outcome,
 *   occurredAt.
 *
 * Used by
 *   Audit screen (route /admin/audit): on filter change; retry on error
 *
 * Error behaviour
 *   400 -> a filter is malformed; show inline guidance, keep the previous page
 *   403 -> generic "not available"
 *   429 -> retry notice with Retry-After
 *   Empty data -> "No records match these filters." with a clear-filters action
 *   (docs/12-ui-ux/README.md §12.2)
 *
 * Read-only by contract
 *   There is no write path for audit, and this service exposes none. Audit rows
 *   are written by the server inside the transaction that performs the action
 *   (SEC-022). If a client-side "create audit entry" call is ever proposed, that
 *   is a design defect, not a missing endpoint.
 *
 * Must not
 *   - create, update, or delete an audit entry
 *   - re-sort or filter rows on the client; filters and order are server-side
 *     and cursor-paginated
 *   - render secrets, tokens, or full request payloads; audit records carry no
 *     secrets (SEC-021, SEC-019)
 *   - infer that an action did not happen because a row is missing from a page
 *
 * Contract: docs/10-api/README.md §8 (API-ADM-05)
 * Page map: docs/12-ui-ux/page-api-map.md §5
 */
