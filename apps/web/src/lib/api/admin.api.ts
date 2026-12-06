/**
 * admin.api.ts — administration API service (PLACEHOLDER)
 *
 * Layer:    api service (client)
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Typed client for the operator and administrator back-office screens:
 *   dashboard summary, user administration, booking oversight, and platform
 *   configuration.
 *
 * Calls
 *   GET   /admin/dashboard      | authenticated, OPERATOR/ADMIN | API-ADM-01 | 120/min/user
 *   GET   /admin/users          | authenticated, ADMIN           | API-ADM-02 | 120/min/user
 *   PATCH /admin/users/{id}/role| authenticated, ADMIN           | API-ADM-03 | 120/min/user
 *   PATCH /admin/users/{id}/status | authenticated, ADMIN        | API-ADM-04 | 120/min/user
 *   GET   /admin/bookings       | authenticated, OPERATOR/ADMIN | API-ADM-08 | 120/min/user
 *   GET   /admin/config         | authenticated, ADMIN           | API-ADM-06 | 120/min/user
 *   PATCH /admin/config         | authenticated, ADMIN           | API-ADM-07 | 120/min/user
 *
 *   GET /admin/users query: role, status, q, limit, cursor.
 *   PATCH role body: { role: RAILWAY_OPERATOR | ADMINISTRATOR | PASSENGER }.
 *   PATCH status body: { status: ENABLED | DISABLED, reason } — reason required.
 *   PATCH /admin/config body: { seatHoldMinutes? 5–30, maxSeatsPerBooking? 1–10,
 *   refundTiers? }, bounded and versioned; existing holds keep their stored
 *   expiry.
 *
 * Used by
 *   P-16 (operator dashboard): GET /admin/dashboard
 *   P-21 (admin dashboard): GET /admin/dashboard
 *   P-22 (user management): GET /admin/users, PATCH role, PATCH status
 *   Config screen (route /admin/config): GET and PATCH /admin/config
 *   Booking oversight (route /admin/bookings): GET /admin/bookings
 *
 * Error behaviour
 *   GET    -> retry banner; omit a panel rather than blocking the page
 *   401    -> clear cached session, redirect to login
 *   403    -> generic "not available"; never confirm what exists
 *   409    -> last-admin guard on a role or status change; show the message and
 *             do not retry
 *   400/422 on config -> out-of-bounds value, map to the field
 *   429    -> retry notice with Retry-After
 *
 * Every successful admin write is audited server-side (SEC-022); this service
 * must not write an audit entry of its own.
 *
 * Not covered here (unresolved — needs a decision)
 *   The catalog and scheduling write endpoints used by P-17, P-18, P-19 and
 *   P-20 are outside this service and are not part of this task's file list.
 *   The full list is recorded in endpoints.ts. Do not append them here without
 *   an approved scope change; a single service that owns trains, routes, and
 *   trips would blur resource boundaries.
 *
 * Must not
 *   - decide whether the caller is an administrator; render what the server
 *     returns and let a 403 handle the rest (SEC-006)
 *   - send a role or status value the server has not allowlisted
 *   - hardcode a configuration limit; read it from GET /admin/config (BR-020)
 *   - compute analytics, refund totals, or booking revenue
 *   - perform a role or status change without a reason and a confirmation
 *
 * Contract: docs/10-api/README.md §8
 * Page map: docs/12-ui-ux/page-api-map.md §4, §5
 */
