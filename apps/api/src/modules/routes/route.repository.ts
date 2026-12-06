/**
 * route.repository.ts — Routes module — REPOSITORY (PLACEHOLDER)
 *
 * Layer:    repository
 * Module:   routes
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Prisma access to the `routes` and `route_stops` tables only: insert a route
 *   with its stops, read a route and stops, and count published trips that
 *   reference a route. `UNIQUE(name, version)`, `UNIQUE(route_id, sequence)`,
 *   and `UNIQUE(route_id, station_id)` are the final arbiters.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST  /admin/routes      | OPERATOR, ADMIN | API-CAT-09
 *   PATCH /admin/routes/{id} | OPERATOR, ADMIN | API-CAT-10
 *
 * Depends on
 *   src/db/prisma.client.ts
 *
 * Must not
 *   - hold business rules
 *   - write trips, stations, or any other module's tables
 *   - use raw SQL unless a constraint Prisma cannot express requires it, with
 *     review and tests
 *
 * Rules: SEC-016
 * Contract: docs/09-database/data-dictionary.md §2.5–§2.6, docs/10-api/README.md §8
 * Registry: docs/10-api/endpoint-registry.md
 */
