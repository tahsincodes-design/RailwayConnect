/**
 * client.ts — the single HTTP boundary for the RailConnect web app (PLACEHOLDER)
 *
 * Layer:    api service (client) — the only place the browser talks to the API
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Owns the transport concerns once, so no service or component repeats them:
 *   - base URL from NEXT_PUBLIC_API_BASE_URL (non-secret, AGENTS.md §16)
 *   - the /api/v1 base path prefix (docs/10-api/README.md §1)
 *   - credentials: 'include', so the session cookie travels with the request
 *   - success envelope unwrapping: { data } for a single resource,
 *     { data, meta } for a collection (docs/10-api/README.md §1.1)
 *   - X-Request-Id capture on every response, kept for support and error reports
 *   - an abortable request (AbortController) with a bounded timeout
 *   - typed failure only: a failed call yields the client error type in
 *     errors.ts, never a raw Response, never an untyped object, never a throw
 *     of server internals
 *   - 204 No Content handled as a successful empty result
 *
 * Must not
 *   - contain endpoint paths; callers pass a template from endpoints.ts
 *   - contain React code, hooks, components, or a client-component directive
 *   - compute fares, availability, ownership, roles, or totals (BR-014)
 *   - hold secrets, tokens, or a database URL (SEC-001, SEC-002)
 *   - retry on its own; retry policy belongs to query-client.ts
 *   - shape or "fix" server data beyond the envelope; DTO validation is a
 *     boundary check owned by types.ts plus packages/shared schemas
 *   - log response bodies or personal data (SEC-019)
 *
 * Open questions (do not guess)
 *   - How a Server Component forwards the inbound session cookie on a
 *     server-side call is unresolved (ADR-0005 proposed, OQ-010). Until that
 *     is decided, do not add a second transport for RSC fetches.
 *   - The timeout duration is not approved; no configuration exists yet.
 *
 * Contract: docs/10-api/README.md §1
 * Page map: docs/12-ui-ux/page-api-map.md §6 (shared client behaviour)
 */
