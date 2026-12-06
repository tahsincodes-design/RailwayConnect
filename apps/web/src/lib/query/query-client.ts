/**
 * query-client.ts — TanStack Query client defaults (PLACEHOLDER)
 *
 * Layer:    client data layer
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   The single place the TanStack Query defaults are declared, so no screen
 *   invents its own retry or stale behaviour.
 *
 * Defaults (docs/12-ui-ux/page-api-map.md §6)
 *   - Reads: retry twice, on NETWORK error only. A 4xx is a decision, not a
 *     transient fault, so it must not be retried.
 *   - Mutations: never auto-retry, unless the operation is idempotent — and even
 *     then only by replaying the SAME Idempotency-Key. POST /bookings and
 *     POST /bookings/{id}/payment are the only idempotent mutations in the
 *     contract (§1.6), and only because the key makes a replay safe.
 *   - 401 UNAUTHENTICATED: clear the cached session query, then redirect to
 *     login with a return path. This is the one global side effect; it lives
 *     here so it cannot be forgotten on a screen.
 *   - X-Request-Id: logged for support on failure, and shown to the user only
 *     for an unexpected 500 (docs/12-ui-ux/README.md §12.3). The id is not
 *     personal data, but the rest of the response is not logged (SEC-019).
 *   - Server Components fetch on the server; this client only manages
 *     client-side server state for interactive surfaces.
 *
 * Not yet decided (do not invent values)
 *   staleTime, gcTime, refetchOnWindowFocus, and the polling interval on P-10
 *   are not approved. The confirmation poll must back off; the exact schedule
 *   is a UI decision for ui-ux-designer, not a constant to guess here.
 *
 * Must not
 *   - contain endpoint paths, React components, or hooks
 *   - hold fares, availability, ownership, roles, or payment status in a global
 *     store; TanStack Query is the only cache (AGENTS.md §12.3)
 *   - retry a non-idempotent mutation, or retry a 4xx
 *   - log response bodies, tokens, or personal data
 *   - contain a client-component directive; this is a plain configuration
 *     module used by the app's provider
 *
 * Contract: docs/10-api/README.md §1.6
 * Page map: docs/12-ui-ux/page-api-map.md §6
 */
