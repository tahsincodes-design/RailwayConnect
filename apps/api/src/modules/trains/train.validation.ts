/**
 * train.validation.ts — Trains module — VALIDATION (PLACEHOLDER)
 *
 * Layer:    validation
 * Module:   trains
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Zod schemas for train input. Create: `trainNumber` 1–10 alphanumeric,
 *   `name` 2–120, optional `active`. Update: the same bounds, all optional, at
 *   least one field. Path `id` is a UUID. Unknown fields are rejected.
 *
 * Note
 *   LLD §4 mentions a train "type" allowlist, but the `trains` table defines no
 *   type column. No type field is validated until the schema is reconciled.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST  /admin/trains      | OPERATOR, ADMIN | API-CAT-05
 *   PATCH /admin/trains/{id} | OPERATOR, ADMIN | API-CAT-06
 *
 * Must not
 *   - hold business rules
 *   - decide HTTP status codes or error codes
 *
 * Rules: SEC-005
 * Contract: docs/10-api/README.md §8 (API-CAT-05/06)
 * Registry: docs/10-api/endpoint-registry.md
 */
