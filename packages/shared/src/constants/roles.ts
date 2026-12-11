/**
 * roles.ts — Role constants — PLACEHOLDER
 *
 * Layer:    shared/constants
 * Module:   shared (packages/shared)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare exactly the three roles in the access model:
 *
 *     PASSENGER          public customer; books, pays, manages own bookings
 *     OPERATOR           operational staff; schedules, trips, inventory
 *     ADMIN              platform administration; users, config, audit
 *
 *   These exact labels are the database enum values in public.user_role.
 *
 * Depends on
 *   nothing
 *
 * Must not
 *   - add a role without an approved permission-matrix change
 *     (AGENTS.md §4, docs/03-user-roles-and-permissions.md)
 *   - be used as an authorization decision on the client; the client may hide
 *     UI, but the server decides (SEC-006)
 *   - carry a permission list; permissions are resolved server-side
 *
 * Notes
 *   Roles are read from the database on every request and are never accepted
 *   from the client (SEC-008). A client-supplied `role` is rejected by the
 *   schema, not silently ignored. Public registration always yields
 *   PASSENGER (BR-AUTH-001).
 *
 * Contract: AGENTS.md §4, §9 SEC-006/SEC-008; docs/13-security/README.md §3
 * Registry: docs/10-api/endpoint-registry.md
 */
