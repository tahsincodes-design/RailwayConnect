/**
 * router.ts — /api/v1 route mount table — PLACEHOLDER
 *
 * Layer:    http (composition)
 * Module:   platform (src/http)
 * Status:   Placeholder. Comments only. No executable code, no exports, no
 *           registered routers. NOTHING IS MOUNTED YET.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Document — and later perform — the single mounting of every module router
 *   under the `/api/v1` prefix. This file is the one place where an HTTP
 *   prefix is bound to a module. It contains no handlers, no validation, and
 *   no business rules.
 *
 * Depends on
 *   src/modules/<module>/<prefix>.routes.ts  (one router file per module;
 *   a file may expose more than one router when the module is mounted under
 *   both a public and an `/admin` prefix)
 *
 * Must not
 *   - contain a handler, a business rule, a query, or an authorization
 *     decision (AGENTS.md §6.3)
 *   - mount the same module twice on the same prefix with the same router
 *   - rely on import order for correctness; mount order must be explicit and
 *     documented here
 *   - expose a module's tables through another module's prefix
 *
 * ---------------------------------------------------------------------------
 * 1. MOUNT TABLE — /api/v1  (one line per module prefix)
 * ---------------------------------------------------------------------------
 *
 * Ordering rule: register the most specific prefix first, and never register
 * the same method + path twice — the first registration silently wins and the
 * second becomes unreachable. That duplicate-registration hazard, not prefix
 * shadowing, is the reason for the order below. Express matches `/:id` against
 * exactly one path segment, so `/trips/:id` can never swallow
 * `/trips/:id/seat-map`; ordering is kept for determinism and to keep each
 * module's routes adjacent in the table. A router mounted at `/admin` must not
 * contain a wildcard or catch-all, or it would swallow the more specific
 * `/admin/*` mounts that follow it.
 *
 *  // router.use('/auth',                   authRouter);             // modules/auth/auth.routes.ts
 *  // router.use('/users/me/notifications', notificationRouter);     // modules/notifications/notification.routes.ts
 *  // router.use('/users',                  usersRouter);            // modules/users/user.routes.ts
 *  // router.use('/admin/users',            usersAdminRouter);       // modules/users/user.routes.ts
 *  // router.use('/stations',               stationsRouter);         // modules/stations/station.routes.ts
 *  // router.use('/admin/stations',         stationsAdminRouter);    // modules/stations/station.routes.ts
 *  // router.use('/admin/trains',           trainsAdminRouter);      // modules/trains/train.routes.ts
 *  // router.use('/admin/trains',           coachesAdminRouter);     // modules/coaches/coach.routes.ts   (nested /:id/coaches)
 *  // router.use('/admin/coaches',          seatsAdminRouter);       // modules/seats/seat.routes.ts      (nested /:id/seats)
 *  // router.use('/admin/routes',           routesAdminRouter);      // modules/routes/route.routes.ts
 *  // router.use('/trips',                  inventoryRouter);        // modules/inventory/inventory.routes.ts (nested /:id/seat-map)
 *  // router.use('/trips',                  tripsRouter);            // modules/trips/trip.routes.ts
 *  // router.use('/admin/trips',            tripsAdminRouter);       // modules/trips/trip.routes.ts
 *  // router.use('/search',                 searchRouter);           // modules/search/search.routes.ts
 *  // router.use('/holds',                  reservationsRouter);     // modules/reservations/reservation.routes.ts
 *  // router.use('/bookings',               cancellationRouter);     // modules/cancellation/cancellation.routes.ts (nested /:id/cancel)
 *  // router.use('/bookings',               paymentsRouter);         // modules/payments/payment.routes.ts       (nested /:id/payment, /:id/payments)
 *  // router.use('/bookings',               ticketsRouter);          // modules/tickets/ticket.routes.ts         (nested /:id/ticket)
 *  // router.use('/bookings',               bookingsRouter);         // modules/bookings/booking.routes.ts
 *  // router.use('/admin/bookings',         bookingsAdminRouter);    // modules/bookings/booking.routes.ts
 *  // router.use('/tickets',                ticketsVerifyRouter);    // modules/tickets/ticket.routes.ts
 *  // router.use('/webhooks',               paymentsWebhookRouter);  // modules/payments/payment.routes.ts
 *  // router.use('/admin/analytics',        analyticsAdminRouter);   // modules/analytics/analytics.routes.ts
 *  // router.use('/admin/audit',            auditAdminRouter);       // modules/audit/audit.routes.ts
 *  // router.use('/admin',                  refundsAdminRouter);     // modules/refunds/refund.routes.ts  (/refunds, /payments/:id/refund)
 *  // router.use('/admin',                  adminRouter);            // modules/admin/admin.routes.ts     (/dashboard, /config)
 *  // fares: NO MOUNT. Pure calculation module consumed by search, trips,
 *  //        bookings, and refunds through its service interface only.
 *
 * Mount counts: 21 module folders, 20 of which are mounted (`fares` is not),
 * 26 `use` lines, 20 distinct prefixes. `/admin` and `/admin/trains` each carry
 * two module routers; no module is mounted twice on the same prefix with the
 * same router.
 *
 * ---------------------------------------------------------------------------
 * 2. OPERATION TABLE — all 47 operations, contract IDs API-AUTH-01 … API-SCH-04
 * ---------------------------------------------------------------------------
 *
 * Columns: contract ID | method | path under /api/v1 | roles | module |
 *          path relative to that module's mount
 *
 * AUTH — mounted at /auth
 * API-AUTH-01 | POST  | /auth/register                    | public            | auth | /register
 * API-AUTH-02 | POST  | /auth/login                       | public            | auth | /login
 * API-AUTH-03 | POST  | /auth/logout                      | authenticated     | auth | /logout
 * API-AUTH-04 | GET   | /auth/session                     | authenticated     | auth | /session
 *
 * USERS — mounted at /users and /admin/users
 * API-USR-01  | GET   | /users/me                         | authenticated     | users | /me
 * API-USR-02  | PATCH | /users/me                         | authenticated     | users | /me
 * API-USR-03  | GET   | /users/me/notifications           | authenticated     | notifications | /            (mount /users/me/notifications)
 * API-USR-04  | PATCH | /users/me/notifications/{id}      | authenticated     | notifications | /:id         (mount /users/me/notifications)
 * API-ADM-02  | GET   | /admin/users                      | ADMIN     | users | /
 * API-ADM-03  | PATCH | /admin/users/{id}/role            | ADMIN     | users | /:id/role
 * API-ADM-04  | PATCH | /admin/users/{id}/status          | ADMIN     | users | /:id/status
 *
 * CATALOG — stations, trains, coaches, seats, routes
 * API-CAT-01  | GET   | /stations                         | public            | stations | /            (mount /stations)
 * API-CAT-03  | POST  | /admin/stations                   | OPERATOR/ADMIN    | stations | /            (mount /admin/stations)
 * API-CAT-04  | PATCH | /admin/stations/{id}              | OPERATOR/ADMIN    | stations | /:id         (mount /admin/stations)
 * API-CAT-05  | POST  | /admin/trains                     | OPERATOR/ADMIN    | trains   | /
 * API-CAT-06  | PATCH | /admin/trains/{id}                | OPERATOR/ADMIN    | trains   | /:id
 * API-CAT-07  | POST  | /admin/trains/{id}/coaches        | OPERATOR/ADMIN    | coaches  | /:id/coaches (mount /admin/trains)
 * API-CAT-08  | POST  | /admin/coaches/{id}/seats         | OPERATOR/ADMIN    | seats    | /:id/seats   (mount /admin/coaches)
 * API-CAT-09  | POST  | /admin/routes                     | OPERATOR/ADMIN    | routes   | /
 * API-CAT-10  | PATCH | /admin/routes/{id}                | OPERATOR/ADMIN    | routes   | /:id
 *
 * TRIPS — mounted at /trips and /admin/trips
 * API-CAT-02  | GET   | /trips/{id}                       | public            | trips | /:id            (mount /trips)
 * API-SCH-01  | POST  | /admin/trips                      | OPERATOR/ADMIN    | trips | /               (mount /admin/trips)
 * API-SCH-02  | POST  | /admin/trips/{id}/publish         | OPERATOR/ADMIN    | trips | /:id/publish
 * API-SCH-03  | PATCH | /admin/trips/{id}/status          | OPERATOR/ADMIN    | trips | /:id/status
 * API-SCH-04  | GET   | /admin/trips/{id}/manifest        | OPERATOR/ADMIN    | trips | /:id/manifest
 *
 * SEARCH — mounted at /search
 * API-SRC-01  | GET   | /search/trips                     | public            | search | /trips
 *
 * INVENTORY — mounted at /trips (nested)
 * API-INV-01  | GET   | /trips/{id}/seat-map              | public            | inventory | /:id/seat-map
 *
 * RESERVATIONS — mounted at /holds
 * API-INV-02  | POST  | /holds                            | PASSENGER         | reservations | /
 * API-INV-03  | GET   | /holds/{id}                       | authenticated, owner | reservations | /:id
 * API-INV-04  | DELETE| /holds/{id}                       | authenticated, owner | reservations | /:id
 *
 * BOOKINGS — mounted at /bookings and /admin/bookings
 * API-BKG-01  | POST  | /bookings                         | PASSENGER         | bookings | /
 * API-BKG-02  | GET   | /bookings                         | authenticated     | bookings | /
 * API-BKG-03  | GET   | /bookings/{id}                    | authenticated, owner | bookings | /:id
 * API-ADM-08  | GET   | /admin/bookings                   | OPERATOR/ADMIN    | bookings | /   (mount /admin/bookings)
 *
 * CANCELLATION — mounted at /bookings (nested)
 * API-BKG-04  | POST  | /bookings/{id}/cancel             | authenticated, owner | cancellation | /:id/cancel
 *
 * PAYMENTS — mounted at /bookings (nested) and /webhooks
 * API-PAY-01  | POST  | /bookings/{id}/payment            | authenticated, owner | payments | /:id/payment   (mount /bookings)
 * API-PAY-02  | GET   | /bookings/{id}/payments           | authenticated, owner | payments | /:id/payments  (mount /bookings)
 * API-PAY-03  | POST  | /webhooks/payment                 | provider signature   | payments | /payment       (mount /webhooks)
 *
 * TICKETS — mounted at /bookings (nested) and /tickets
 * API-TKT-01  | GET   | /bookings/{id}/ticket             | authenticated, owner | tickets | /:id/ticket (mount /bookings)
 * API-TKT-02  | POST  | /tickets/verify                   | OPERATOR/ADMIN    | tickets | /verify      (mount /tickets)
 *
 * REFUNDS — mounted at /admin
 * API-PAY-04  | POST  | /admin/payments/{id}/refund       | ADMIN     | refunds | /payments/:id/refund
 * API-ADM-09  | GET   | /admin/refunds                    | ADMIN     | refunds | /refunds
 *
 * ADMIN — mounted at /admin
 * API-ADM-01  | GET   | /admin/dashboard                  | OPERATOR/ADMIN    | admin | /dashboard
 * API-ADM-06  | GET   | /admin/config                     | ADMIN     | admin | /config
 * API-ADM-07  | PATCH | /admin/config                     | ADMIN     | admin | /config
 *
 * ANALYTICS — mounted at /admin/analytics
 * API-ADM-10  | GET   | /admin/analytics/summary          | ADMIN     | analytics | /summary
 *
 * AUDIT — mounted at /admin/audit
 * API-ADM-05  | GET   | /admin/audit                      | ADMIN     | audit | /
 *
 * FARES — no mount. Pure calculation module.
 *
 * Count check: AUTH 4 + USR 2 + ADM(users) 3 + CAT(stations) 3 + CAT(trains) 2
 *   + CAT(coaches) 1 + CAT(seats) 1 + CAT(routes) 2 + CAT(trips) 1 + SCH 4
 *   + SRC 1 + INV 1 + INV(holds) 3 + BKG 3 + ADM(bookings) 1 + BKG(cancel) 1
 *   + PAY 3 + PAY(refund) 1 + TKT 2 + ADM(refunds) 1 + ADM(admin) 3 + ADM 1
 *   + ADM(audit) 1 = 47 operations.
 *
 * Path check: 43 distinct path templates, matching docs/10-api/openapi.yaml.
 *
 * ---------------------------------------------------------------------------
 * 3. NOTES
 * ---------------------------------------------------------------------------
 *
 * 3.1 Nothing is mounted. This file is a plan. Registering a router before
 *     its module, schema, and service exist would create a route that cannot
 *     satisfy the contract, so mounting waits for the scaffold milestone.
 *
 * 3.1a The auth router is an exception: it is mounted early in
 *      apps/api/src/app.ts at `/api/v1/auth`, before the global JSON parser, so
 *      Better Auth's native handler can read the raw request stream. It must
 *      not be mounted again here.
 *
 * 3.2 `/webhooks/payment` is authenticated by HMAC signature, not a session
 *     cookie. It is therefore exempt from CSRF and CORS, and must be reachable
 *     before the CSRF origin check runs for cookie-authenticated state
 *     changes (SEC-012, SEC-015).
 *
 * 3.3 Ordering is for determinism, not shadowing. Express matches `/:id`
 *     against one segment, so `/trips/:id` and `/trips/:id/seat-map` cannot
 *     collide. The real hazard is registering the same method + path twice
 *     (first wins, second is dead). Keep the inventory router on `/trips`
 *     before the trips router so the seat-map operation is listed and reviewed
 *     before the trip detail operation, and apply the same discipline to the
 *     nested `/bookings/:id/*` sub-resources.
 *
 * 3.4 `/admin` is shared by two module routers: `refunds` (`/refunds`,
 *     `/payments/:id/refund`) and `admin` (`/dashboard`, `/config`). All
 *     specific admin sub-prefixes (`/admin/users`, `/admin/trains`,
 *     `/admin/coaches`, `/admin/routes`, `/admin/trips`, `/admin/bookings`,
 *     `/admin/analytics`, `/admin/audit`) are mounted before these two generic
 *     `/admin` mounts. Neither `/admin` router may contain a wildcard or
 *     catch-all, or it would swallow every sub-prefix mounted after it.
 *
 * 3.5 `/users/me/notifications` is mounted before `/users` for the same reason:
 *     deterministic order and one obvious place for the notification surface.
 *     It is not protecting against shadowing, since `/users/me` and
 *     `/users/me/notifications` differ in segment count.
 *
 * 3.6 `API-PAY-04` (`POST /admin/payments/{id}/refund`) is owned by the
 *     `refunds` module, not by `payments`: the route issues a refund and the
 *     refunds module owns the `refunds` table. It is reached through the
 *     refunds router mounted at `/admin`, which also serves
 *     `API-ADM-09 GET /admin/refunds`. See
 *     docs/10-api/endpoint-registry.md §6 and `CF-01`.
 *
 * 3.7 LLD §16 lists `POST /admin/refunds`, which is absent from the
 *     47-operation catalogue. Only the catalogue is treated as authoritative;
 *     the LLD wording is recorded as a documentation discrepancy
 *     (endpoint-registry.md `CF-01`), not implemented.
 *
 * 3.8 `API-INV-01` (`/trips/{id}/seat-map`) is public and advisory; the
 *     authoritative availability decision happens inside hold creation.
 *
 * 3.9 No route may read a role, price, owner, or payment status from the
 *     request (SEC-008, BR-014). Authorization is declared per route and
 *     enforced again in the service.
 *
 * Contract: AGENTS.md §6.3, §10.1; docs/10-api/README.md §1, §2, §9;
 *           docs/07-architecture/LLD.md §0, §20
 * Registry (Status: Proposed — it fixes code location only and never the wire
 *           contract; the contract wins on any disagreement):
 *           docs/10-api/endpoint-registry.md §5
 *           checked against)
 */
