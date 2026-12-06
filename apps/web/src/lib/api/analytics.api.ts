/**
 * analytics.api.ts — admin analytics summary API service (PLACEHOLDER)
 *
 * Layer:    api service (client)
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Typed client for the aggregate metrics shown on the administrator dashboard.
 *
 * Calls
 *   GET /admin/analytics/summary | authenticated, ADMIN | API-ADM-10 | 120/min/user
 *
 *   Aggregate metrics only. The contract does not yet pin the exact metric
 *   fields; this service must consume whatever the endpoint returns rather than
 *   inventing field names (escalate to api-architect if a field is missing).
 *
 * Used by
 *   P-21 (admin dashboard): server render; omit the chart on error
 *
 * Error behaviour
 *   403 -> generic "not available"
 *   429 -> retry notice with Retry-After
 *   any failure -> omit the chart and keep the rest of the dashboard usable
 *   (page map §5); never render a placeholder number as if it were data
 *
 * Must not
 *   - compute, extrapolate, or "smooth" a metric on the client
 *   - render passenger-level data on a dashboard; summaries only
 *     (docs/12-ui-ux/README.md §14)
 *   - treat an omitted chart as zero
 *   - decide access from the role in the cached session (SEC-006)
 *
 * Contract: docs/10-api/README.md §8 (API-ADM-10)
 * Page map: docs/12-ui-ux/page-api-map.md §5
 */
