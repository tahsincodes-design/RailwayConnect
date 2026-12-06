/**
 * coach.validation.ts — Coaches module — VALIDATION (PLACEHOLDER)
 *
 * Layer:    validation
 * Module:   coaches
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Zod schemas for coach input. Body: `code` 1–8, `travelClass` from the
 *   approved enum (`SHOVON`, `SNIGDHA`, `AC_BERTH`, `AC_SEAT`,
 *   `FIRST_CLASS`), `capacity` a positive bounded integer, optional bounded
 *   `layout`. Path `id` is a train UUID. Unknown fields are rejected.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST /admin/trains/{id}/coaches | OPERATOR, ADMIN | API-CAT-07
 *
 * Must not
 *   - hold business rules such as capacity-equals-seats
 *   - decide HTTP status codes or error codes
 *   - accept a client-supplied fare or class outside the allowlist
 *
 * Rules: SEC-005
 * Contract: docs/10-api/README.md §8 (API-CAT-07)
 * Registry: docs/10-api/endpoint-registry.md
 */
