/**
 * seat.types.ts — Seats module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   seats
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 * Naming:   `routes` here = railway route master data (table `routes`). Express
 *           router assembly lives in `apps/api/src/http/router.ts`.
 *
 * Responsibility
 *   DTOs and domain types for seats: the seat record, the seat-generation input
 *   batch, and the generation result.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST /admin/coaches/{id}/seats | OPERATOR, ADMIN | API-CAT-08
 *
 * Must not
 *   - contain runtime code, imports, or exports
 *   - model allocations, which belong to the inventory module
 *
 * Rules: BR-CATALOG-004
 * Contract: docs/09-database/data-dictionary.md §2.4, docs/10-api/README.md §8
 * Registry: docs/10-api/endpoint-registry.md
 */
