/**
 * station.types.ts — Stations module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   stations
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 * Naming:   `routes` here = railway route master data (table `routes`). Express
 *           router assembly lives in `apps/api/src/http/router.ts`.
 *
 * Responsibility
 *   DTOs and domain types for stations: the public station summary, the
 *   administrator station record, and the create and update inputs.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   GET   /stations            | public          | API-CAT-01
 *   POST  /admin/stations      | OPERATOR, ADMIN | API-CAT-03
 *   PATCH /admin/stations/{id} | OPERATOR, ADMIN | API-CAT-04
 *
 * Must not
 *   - contain runtime code, imports, or exports
 *   - expose internal identifiers or audit metadata to public callers
 *
 * Rules: SEC-018
 * Contract: docs/10-api/README.md §4 (API-CAT-01/03/04)
 * Registry: docs/10-api/endpoint-registry.md
 */
