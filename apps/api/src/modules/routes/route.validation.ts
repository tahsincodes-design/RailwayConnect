/**
 * route.validation.ts — Routes module — VALIDATION (PLACEHOLDER)
 *
 * Layer:    validation
 * Module:   routes
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Zod schemas for railway-route input. Body: `name` 2–120 and a `stops` array
 *   of at least two entries; each stop has a station UUID, a sequence `>= 1`,
 *   `arrivalOffsetMin >= 0`, `departureOffsetMin >= arrivalOffsetMin`, and
 *   `dayOffset >= 0`. Unknown fields are rejected.
 *
 * Note
 *   Strictly increasing sequence and unique-station checks need cross-item
 *   inspection; the schema enforces shape and bounds, and the service enforces
 *   the relational rules.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST  /admin/routes      | OPERATOR, ADMIN | API-CAT-09
 *   PATCH /admin/routes/{id} | OPERATOR, ADMIN | API-CAT-10
 *
 * Must not
 *   - hold business rules such as versioning
 *   - decide HTTP status codes or error codes
 *
 * Rules: SEC-005
 * Contract: docs/10-api/README.md §8 (API-CAT-09/10)
 * Registry: docs/10-api/endpoint-registry.md
 */
