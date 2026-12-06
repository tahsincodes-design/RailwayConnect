/**
 * route.types.ts — Routes module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   routes
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 * Naming:   `routes` here = railway route master data (table `routes`). Express
 *           router assembly lives in `apps/api/src/http/router.ts`.
 *
 * Responsibility
 *   DTOs and domain types for railway routes: the route record, the route-stop
 *   shape (sequence, station, arrival and departure offsets, day offset), the
 *   create input, and the update or version input.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST  /admin/routes      | OPERATOR, ADMIN | API-CAT-09
 *   PATCH /admin/routes/{id} | OPERATOR, ADMIN | API-CAT-10
 *
 * Must not
 *   - contain runtime code, imports, or exports
 *   - model Express routers or HTTP middleware
 *
 * Rules: BR-CATALOG-003, BR-SCHEDULE-002
 * Contract: docs/09-database/data-dictionary.md §2.5–§2.6, docs/10-api/README.md §8
 * Registry: docs/10-api/endpoint-registry.md
 */
