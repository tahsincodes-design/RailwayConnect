/**
 * trips.api.ts — trip detail API service (PLACEHOLDER)
 *
 * Layer:    api service (client)
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Typed client for a single published trip: its train, route, service date,
 *   status, ordered stops, and fares.
 *
 * Calls
 *   GET /trips/{id} | public | API-CAT-02 | 120/min/IP
 *
 *   Path: id is a UUID. Response: { data: { id, train, route, serviceDate,
 *   status, stops[], fares[] } }.
 *
 * Used by
 *   P-03 (trip detail): server render; 404 -> not-found page
 *
 * Error behaviour
 *   404 -> draft, cancelled, or unknown trip; render the not-found page and do
 *          not distinguish those cases for a public visitor
 *   400 -> malformed id; render not-found
 *   429 -> retry notice with Retry-After
 *
 * Contract gap (unresolved — do not implement)
 *   docs/12-ui-ux/page-api-map.md §4 lists "GET /trips" for P-17 (train
 *   management), but the 47-operation catalogue in docs/10-api/README.md §2
 *   defines only GET /trips/{id}. A collection endpoint for /trips does not
 *   exist in the contract. This service must not invent it. Raise it with
 *   api-architect; the operator train list may belong to a future catalog
 *   endpoint.
 *
 * Must not
 *   - expose draft trips to a public caller (OQ-016 is still open)
 *   - compute a fare, a duration, or seat availability from stops and fares;
 *     render the server's values (BR-014)
 *   - merge the seat map into the trip payload; the seat map is served by
 *     inventory.api.ts
 *
 * Contract: docs/10-api/README.md §4 (API-CAT-02)
 * Page map: docs/12-ui-ux/page-api-map.md §1, §4
 */
