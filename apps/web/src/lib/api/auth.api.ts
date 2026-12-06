/**
 * auth.api.ts — authentication API service (PLACEHOLDER)
 *
 * Layer:    api service (client)
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Typed client for account session lifecycle: register, log in, log out, and
 *   read the current principal. It returns parsed envelopes and never inspects
 *   the role to decide what to render; the server authorises every request
 *   (SEC-006, SEC-008).
 *
 * Calls
 *   POST /auth/register  | public        | API-AUTH-01 | 5/hour/IP
 *   POST /auth/login     | public        | API-AUTH-02 | 10/15min/IP+email
 *   POST /auth/logout    | authenticated | API-AUTH-03 | 120/min/user
 *   GET  /auth/session   | authenticated | API-AUTH-04 | 120/min/user
 *
 *   register body: name, email, password. The server forces role PASSENGER;
 *   the client never sends a role (SEC-008).
 *   login body: email, password. The session cookie is issued by the server
 *   and is HttpOnly; it is never read or stored by this module (SEC-011).
 *   session returns userId, email, name, role and no token or hash.
 *
 * Used by
 *   P-04 (login), P-05 (register)
 *   GET /auth/session is the cached auth state for every authenticated shell
 *   (docs/12-ui-ux/page-api-map.md §6)
 *
 * Error behaviour
 *   register: 400 -> inline field errors; 409 DUPLICATE -> generic message, no
 *             account enumeration detail; 429 -> retry notice with Retry-After
 *   login:    401 UNAUTHENTICATED -> one generic alert for both wrong password
 *             and unknown email; 429 -> retry time
 *   logout:   401 -> treat as already signed out and clear cached state
 *   session:  401 -> clears the cached session and redirects to login with a
 *             return path (page map §6)
 *
 * Deferred, intentionally absent
 *   POST /auth/forgot-password and POST /auth/reset-password are deferred by
 *   OQ-010 (docs/10-api/README.md §1.8). P-06 forgot-password exists as a route
 *   but is disabled. Do not add these calls, and do not add a local reset flow.
 *
 * Must not
 *   - decide permissions or route guards; a redirect is usability, not security
 *   - persist the session cookie, a token, or credentials in client storage
 *   - compute fares, availability, or ownership
 *   - hold secrets, tokens, or a database URL
 *
 * Contract: docs/10-api/README.md §1.8, §3
 * Page map: docs/12-ui-ux/page-api-map.md §1, §6
 */
