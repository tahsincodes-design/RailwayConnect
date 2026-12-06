/**
 * catalog.api.ts — catalog write API service (PLACEHOLDER)
 *
 * Layer:    api service (client)
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Client for the operator catalog write surface behind P-17 (trains),
 *   P-18 (stations), and P-19 (routes): create and update stations, trains,
 *   coaches, seats, and routes.
 *
 * Calls
 *   POST  /admin/stations            | OPERATOR/ADMIN | API-CAT-03 | 120/min/user
 *   PATCH /admin/stations/{id}       | OPERATOR/ADMIN | API-CAT-04 | 120/min/user
 *   POST  /admin/trains              | OPERATOR/ADMIN | API-CAT-05 | 120/min/user
 *   PATCH /admin/trains/{id}         | OPERATOR/ADMIN | API-CAT-06 | 120/min/user
 *   POST  /admin/trains/{id}/coaches | OPERATOR/ADMIN | API-CAT-07 | 120/min/user
 *   POST  /admin/coaches/{id}/seats  | OPERATOR/ADMIN | API-CAT-08 | 120/min/user
 *   POST  /admin/routes              | OPERATOR/ADMIN | API-CAT-09 | 120/min/user
 *   PATCH /admin/routes/{id}         | OPERATOR/ADMIN | API-CAT-10 | 120/min/user
 *
 *   Bodies are resource-specific and validated by strict Zod schemas; unknown
 *   fields are rejected. Success is 201 on create, 200 on update.
 *
 * Used by
 *   P-17 (trains): train create/update, add coach, generate seats
 *   P-18 (stations): station create/update
 *   P-19 (routes): route create/update
 *
 * Error behaviour
 *   400 -> malformed body or validation failure; map to the field, no retry
 *   401 -> clear cached session, redirect to login
 *   403 -> generic "not available"; never confirm what exists
 *   409 DUPLICATE -> natural-key clash shown on the field that caused it:
 *          station code (CAT-03/04), train number (CAT-05/06), coach code
 *          within train (CAT-07), seat label within coach (CAT-08)
 *   422 -> business rule violation; on routes (CAT-09/10) show the exact
 *          failing stop and the rule (order, uniqueness, sequence, offsets)
 *   429 -> retry notice with Retry-After
 *   5xx -> banner with retry; never report a save as successful on doubt
 *
 * Public reads stay in stations.api.ts (GET /stations). This file is the
 * operator write surface only.
 *
 * Not in the contract (do not add)
 *   GET /trains, GET /routes, GET /trains/{id}/coaches, and
 *   GET /coaches/{id}/seats appear in the LLD only; the operation catalogue
 *   does not define them. This service must not invent them.
 *
 * Must not
 *   - decide whether the caller is an operator; render what the server
 *     returns and let a 403 handle the rest (SEC-006)
 *   - generate a seat layout, compute a capacity, or reorder route stops on
 *     the client; send the operator's input and show the server's verdict
 *   - retry a write blindly after a timeout; a duplicate may already exist
 *
 * Registry: docs/10-api/endpoint-registry.md
 * Contract: docs/10-api/README.md §8 (API-CAT-03…API-SCH-04)
 * Page map: docs/12-ui-ux/page-api-map.md §4
 */
