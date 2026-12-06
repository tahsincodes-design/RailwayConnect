/**
 * auth.validation.ts — Auth module — VALIDATION (PLACEHOLDER)
 *
 * Layer:    validation
 * Module:   auth
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Zod schemas for the auth request bodies. Register: `name` 2–100, `email`
 *   RFC 5322 and ≤ 254, `password` 12–128. Login: the same email and password
 *   rules. Unknown fields are rejected (strict objects).
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST /auth/register | public        | API-AUTH-01
 *   POST /auth/login    | public        | API-AUTH-02
 *   POST /auth/logout   | authenticated | API-AUTH-03
 *   GET  /auth/session  | authenticated | API-AUTH-04
 *
 * Deferred (NOT registered)
 *   No schemas exist for forgot-password or reset-password while OQ-010 is open.
 *
 * Must not
 *   - hold business rules
 *   - decide HTTP status codes or error codes
 *
 * Rules: SEC-005
 * Contract: docs/10-api/README.md §3 (API-AUTH-01, API-AUTH-02)
 * Registry: docs/10-api/endpoint-registry.md
 */
