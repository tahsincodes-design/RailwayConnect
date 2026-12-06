/**
 * trip.routes.ts — Trips module — ROUTES (PLACEHOLDER)
 *
 * Layer:    routes
 * Module:   trips (scheduling)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare the trips module router and delegate each request to the controller.
 *   This file only maps HTTP method + path to a controller handler. The router is
 *   mounted centrally in apps/api/src/http/router.ts under the /api/v1 base path.
 *
 * Mount points
 *   GET   /trips/{id}                | public         | API-CAT-02 | stops + fares
 *   POST  /admin/trips               | OPERATOR/ADMIN | API-SCH-01 | create draft
 *   POST  /admin/trips/{id}/publish  | OPERATOR/ADMIN | API-SCH-02 | snapshot + inventory
 *   PATCH /admin/trips/{id}/status   | OPERATOR/ADMIN | API-SCH-03 | lifecycle transition
 *   GET   /admin/trips/{id}/manifest | OPERATOR/ADMIN | API-SCH-04 | passenger manifest
 *
 *   Reserved, NOT registered: GET /trips (list) appears in LLD §8 but is not one
 *   of the 43 contract paths. Do not register it without a contract change.
 *
 * Note
 *   "Schedule" is not a separate module. A trip is the dated schedule and
 *   trip_stops is the timetable; both belong to this module.
 *
 * Must not
 *   - validate input, apply business rules, or touch Prisma (AGENTS.md §6.3)
 *   - add a route that is absent from the endpoint catalogue
 *
 * Depends on
 *   trip.controller.ts, authentication/role middleware, rate-limit middleware
 *
 * Rules: BR-001, BR-017; SEC-006
 * Open: OQ-016 (operator read of draft trips through API-CAT-02)
 * Contract: docs/10-api/README.md §2, §4, §8; docs/07-architecture/LLD.md §8
 * Registry: docs/10-api/endpoint-registry.md
 */
