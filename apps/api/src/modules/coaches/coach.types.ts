/**
 * coach.types.ts — Coaches module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   coaches
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 * Naming:   `routes` here = railway route master data (table `routes`). Express
 *           router assembly lives in `apps/api/src/http/router.ts`.
 *
 * Responsibility
 *   DTOs and domain types for coaches: the `TravelClass` union, the coach
 *   record, the create input, and the optional layout hint shape.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST /admin/trains/{id}/coaches | OPERATOR, ADMIN | API-CAT-07
 *
 * Must not
 *   - contain runtime code, imports, or exports
 *   - model seats, which belong to the seats module
 *
 * Rules: AC-CATALOG-004b
 * Contract: docs/09-database/data-dictionary.md §2.3, docs/10-api/README.md §8
 * Registry: docs/10-api/endpoint-registry.md
 */
