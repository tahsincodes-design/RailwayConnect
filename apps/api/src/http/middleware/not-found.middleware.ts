/**
 * not-found.middleware.ts — Platform HTTP middleware — 404 (PLACEHOLDER)
 *
 * Layer:    middleware (terminal, after the router)
 * Module:   platform (src/http)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Convert any request that reached the end of the router into the documented
 *   error envelope with `404 NOT_FOUND`, the current requestId, and a generic
 *   display-safe message. It does not distinguish "no such path" from "not
 *   permitted to know".
 *
 * Depends on
 *   src/http/errors/error-codes.ts
 *   the requestId from request-id.middleware.ts
 *
 * Rules enforced
 *   SEC-018 — no internal detail in a response.
 *
 * Must not
 *   - echo the requested path back when it could contain a token or personal
 *     data
 *   - reveal whether a route exists for a different role
 *   - return HTML or a default framework page
 *   - skip the request id
 *
 * Contract: AGENTS.md §10.2, §10.3; docs/10-api/README.md §1.2
 * Registry: docs/10-api/endpoint-registry.md
 */
