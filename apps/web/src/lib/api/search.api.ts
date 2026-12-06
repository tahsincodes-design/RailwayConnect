/**
 * search.api.ts — journey search API service (PLACEHOLDER)
 *
 * Layer:    api service (client)
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Typed client for journey search: build the allowlisted query, call the API,
 *   and return the parsed envelope.
 *
 * Calls
 *   GET /search/trips | public | API-SRC-01 | 60/min/IP
 *
 *   Query: from (station code), to (station code), date (ISO date),
 *   class?, sort? (departure | duration | fare), limit, cursor.
 *   Validation is the server's: from != to, date within [today, today +
 *   horizon], sort allowlisted. An unknown sort is 400, never forwarded.
 *
 *   Response per result: tripId, departureAt, arrivalAt, durationMinutes,
 *   classes[{ travelClass, fareMinor, available }].
 *
 * Used by
 *   P-01 (optional preview on the home page; omit the section on failure)
 *   P-02 (search results, server render on query change)
 *
 * Error behaviour
 *   400 -> inline field errors; 429 -> retry notice with Retry-After
 *   Empty data -> "No trains match this journey." with adjacent-date and
 *   nearby-station suggestions (docs/12-ui-ux/README.md §12.2)
 *
 * Sorting and filtering
 *   Sort and filter are allowlisted query parameters. The client never sorts,
 *   filters, or re-ranks the returned rows itself, and never paginates by
 *   slicing an array; it passes cursor back to the server.
 *
 * Must not
 *   - compute fares, availability, or ownership (BR-014)
 *   - sum or convert money; render fareMinor as received (BR-013)
 *   - decide that a journey is impossible because a result is empty
 *   - hold secrets, tokens, or a database URL
 *
 * Contract: docs/10-api/README.md §4 (API-SRC-01)
 * Page map: docs/12-ui-ux/page-api-map.md §1
 */
