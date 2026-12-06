/**
 * station.validation.ts — Stations module — VALIDATION (PLACEHOLDER)
 *
 * Layer:    validation
 * Module:   stations
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Zod schemas for station input. Create: `code` 2–8 uppercase alphanumeric,
 *   `name` 2–120, optional `active`. Update: the same bounds, all optional, at
 *   least one field. List query: `q` 1–60, `limit` capped at 100, opaque
 *   `cursor`. Path `id` is a UUID. Unknown fields are rejected.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   GET   /stations            | public          | API-CAT-01
 *   POST  /admin/stations      | OPERATOR, ADMIN | API-CAT-03
 *   PATCH /admin/stations/{id} | OPERATOR, ADMIN | API-CAT-04
 *
 * Must not
 *   - hold business rules such as delete-while-referenced
 *   - decide HTTP status codes or error codes
 *
 * Rules: SEC-005
 * Contract: docs/10-api/README.md §4, §8 (API-CAT-01/03/04)
 * Registry: docs/10-api/endpoint-registry.md
 */
