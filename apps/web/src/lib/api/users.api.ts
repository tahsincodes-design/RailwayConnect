/**
 * users.api.ts — own-profile API service (PLACEHOLDER)
 *
 * Layer:    api service (client)
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Typed client for the signed-in passenger's own profile. It reads the profile
 *   and sends the two permitted edits. The server decides who "me" is from the
 *   session; the client never supplies a user id.
 *
 * Calls
 *   GET   /users/me | authenticated | API-USR-01 | 120/min/user
 *   PATCH /users/me | authenticated | API-USR-02 | 120/min/user
 *
 *   PATCH body: { name?, phone? } only. name is 2–100 characters; phone is
 *   7–20 characters using digits, "+" and "-", or null to clear.
 *
 * Used by
 *   P-15 (profile): server render for GET, save mutation for PATCH
 *
 * Error behaviour
 *   400 VALIDATION_FAILED -> inline field errors from details[]
 *   401 -> clear cached session, redirect to login
 *   429 -> retry notice with Retry-After
 *
 * Must not
 *   - send email or role in a PATCH body. They are not patchable
 *     (docs/10-api/README.md §3, API-USR-02). A role field in a request is a
 *     defect, not a feature.
 *   - accept an id argument; the path is fixed to the session principal
 *   - read or write another passenger's profile (SEC-007)
 *   - collect national ID, passport, or card data (SEC-020)
 *
 * Contract: docs/10-api/README.md §3 (API-USR-01, API-USR-02)
 * Page map: docs/12-ui-ux/page-api-map.md §3
 */
