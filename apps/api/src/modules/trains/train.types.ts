/**
 * train.types.ts — Trains module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   trains
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 * Naming:   `routes` here = railway route master data (table `routes`). Express
 *           router assembly lives in `apps/api/src/http/router.ts`.
 *
 * Responsibility
 *   DTOs and domain types for trains: the train record, the create input, and
 *   the update input. Deliberately excludes trip, coach, and fare data, which
 *   belong to other modules.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST  /admin/trains      | OPERATOR, ADMIN | API-CAT-05
 *   PATCH /admin/trains/{id} | OPERATOR, ADMIN | API-CAT-06
 *
 * Must not
 *   - contain runtime code, imports, or exports
 *   - model a trip, which is a separate entity
 *
 * Rules: BR-SCHEDULE-004
 * Contract: docs/10-api/README.md §8 (API-CAT-05/06)
 * Registry: docs/10-api/endpoint-registry.md
 */
