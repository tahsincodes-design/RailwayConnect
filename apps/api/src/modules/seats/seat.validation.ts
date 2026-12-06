/**
 * seat.validation.ts — Seats module — VALIDATION (PLACEHOLDER)
 *
 * Layer:    validation
 * Module:   seats
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Zod schemas for seat generation. Body: a bounded batch of seat definitions
 *   with `label` 1–6, `rowIndex` and `columnIndex` non-negative integers, and
 *   `accessible` boolean. Path `id` is a coach UUID. Unknown fields are
 *   rejected.
 *
 * Note
 *   The contract does not specify the seat-generation request body. A bounded
 *   batch of explicit seat definitions is assumed until the contract is
 *   extended (see report).
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST /admin/coaches/{id}/seats | OPERATOR, ADMIN | API-CAT-08
 *
 * Must not
 *   - hold business rules such as label uniqueness
 *   - decide HTTP status codes or error codes
 *
 * Rules: SEC-005
 * Contract: docs/10-api/README.md §8 (API-CAT-08)
 * Registry: docs/10-api/endpoint-registry.md
 */
