/**
 * query-keys.ts — TanStack Query key factory (PLACEHOLDER)
 *
 * Layer:    client data layer
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   One key factory per resource, namespaced by module, so a query and its
 *   invalidation can never disagree about the key shape. Every cache key in the
 *   app is built from here; a literal key array in a feature file is a defect.
 *
 * Namespaces (one per service file in lib/api)
 *   auth         session, principal
 *   users        me, profile
 *   notifications list (with unreadOnly), detail
 *   stations     list (with q), detail
 *   trips        detail
 *   search       results (with the full allowlisted query object)
 *   inventory    seatMap (tripId + from + to)
 *   holds        detail (holdId)
 *   bookings     list (with status and cursor), detail (bookingId)
 *   payments     list (bookingId), intent
 *   tickets      detail (bookingId)
 *   admin        dashboard, users list, bookings list, config
 *   analytics    summary
 *   audit        list (with filters)
 *   refunds      list (with filters)
 *
 * Key shape rule
 *   Keys are arrays: [namespace, resource, params]. Params are plain,
 *   serialisable values only — never a Response, a Date object, or a function.
 *   List keys embed every filter and the cursor so two different pages cannot
 *   collide in the cache.
 *
 * Invalidation rules (page map §6)
 *   - After POST /holds:        invalidate the seat map for that trip and
 *                               segment; the map is now stale by definition.
 *   - After POST /bookings:     invalidate the hold, the bookings list, and the
 *                               booking detail.
 *   - After POST payment:       invalidate the booking detail, the payment
 *                               list, and the bookings list (status changed).
 *   - After POST cancel:        invalidate the booking detail, the bookings
 *                               list, and the refund queue on the admin side.
 *   - After PATCH notification:  invalidate the notification list only; this is
 *                               the one place an optimistic update is allowed.
 *   - After an admin write:     invalidate that admin resource plus the audit
 *                               list, because a privileged action writes an
 *                               audit row (SEC-022).
 *
 *   Never optimistically update seats, payments, or bookings. Those three are
 *   server-authoritative and a wrong local guess is a visible lie
 *   (BR-009, BR-014, BR-017).
 *
 * Must not
 *   - contain endpoint paths; the path lives in endpoints.ts, the key does not
 *   - duplicate a resource under two namespaces
 *   - embed personal data in a key (SEC-019)
 *   - compute a derived value from a key
 *
 * Page map: docs/12-ui-ux/page-api-map.md §6
 */
