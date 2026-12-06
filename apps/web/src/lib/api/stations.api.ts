/**
 * stations.api.ts — station catalogue API service (PLACEHOLDER)
 *
 * Layer:    api service (client)
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Typed client for the station list used by the search combobox and the
 *   station management table.
 *
 * Calls
 *   GET /stations | public | API-CAT-01 | 120/min/IP
 *
 *   Query: q (1–60 characters), limit (max 100), cursor (opaque).
 *   Response: { data: [{ id, code, name }], meta: { nextCursor } }.
 *
 * Used by
 *   P-01 (home): server render; on error an inline banner, and the search form
 *                still renders with a plain text input fallback
 *   P-18 (station management): server render; retry on error
 *
 * Error behaviour
 *   400 -> the query is malformed; show inline guidance and do not retry the
 *          same query unchanged
 *   429 -> retry notice with Retry-After
 *   network/5xx -> banner plus retry; never fabricate station options
 *
 * Must not
 *   - create or update stations; the station write endpoints are not part of
 *     this service (they are listed in endpoints.ts)
 *   - cache a station list as the source of truth for availability or fares
 *   - decide which stations are valid for a journey; the search endpoint
 *     validates from and to
 *
 * Contract: docs/10-api/README.md §4 (API-CAT-01)
 * Page map: docs/12-ui-ux/page-api-map.md §1, §4
 */
