/**
 * notifications.api.ts — in-app notification API service (PLACEHOLDER)
 *
 * Layer:    api service (client)
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Typed client for the signed-in passenger's in-app notifications: list them
 *   (optionally unread only) and mark one as read.
 *
 * Calls
 *   GET   /users/me/notifications      | authenticated, owner | API-USR-03 | 120/min/user
 *   PATCH /users/me/notifications/{id} | authenticated, owner | API-USR-04 | 120/min/user
 *
 *   GET query: limit (server cap 100), cursor (opaque), unreadOnly=true.
 *   PATCH body: { read: true } and returns 204.
 *
 * Used by
 *   P-12 (passenger dashboard): GET /users/me/notifications?unreadOnly=true on
 *   server render; the panel is omitted on error (page map §3)
 *
 * Error behaviour
 *   400 -> retry notice, keep the previous list
 *   401 -> clear cached session, redirect to login
 *   404 -> the notification is not this passenger's, or no longer exists;
 *          remove it from the list without confirming anything else
 *   429 -> retry notice with Retry-After
 *
 * Optimistic updates
 *   Read state is the ONLY optimistic update permitted anywhere in the app
 *   (docs/12-ui-ux/page-api-map.md §6). Mark-as-read may flip locally and roll
 *   back on failure. Nothing else here is optimistic.
 *
 * Must not
 *   - guess an unread count, or invent notifications when the call fails
 *   - mark another passenger's notification read (SEC-007)
 *   - treat a failed mark-read as a successful read
 *   - carry business rules about why a notification exists
 *
 * Contract: docs/10-api/README.md §3 (API-USR-03, API-USR-04)
 * Page map: docs/12-ui-ux/page-api-map.md §3, §6
 */
