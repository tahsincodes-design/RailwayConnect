/**
 * auth.types.ts — Auth module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   auth
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 * Naming:   `routes` here = railway route master data (table `routes`). Express
 *           router assembly lives in `apps/api/src/http/router.ts`.
 *
 * Responsibility
 *   DTOs and domain types for authentication: `Principal` (userId, email, name,
 *   role), the safe session DTO returned by GET /auth/session, and a
 *   discriminated result type for registration and login outcomes.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST /auth/register | public        | API-AUTH-01
 *   POST /auth/login    | public        | API-AUTH-02
 *   POST /auth/logout   | authenticated | API-AUTH-03
 *   GET  /auth/session  | authenticated | API-AUTH-04
 *
 * Must not
 *   - contain runtime code, imports, or exports
 *   - model password hashes, session tokens, or provider secrets
 *
 * Rules: SEC-008, SEC-018
 * Contract: docs/10-api/README.md §3 (API-AUTH-04)
 * Registry: docs/10-api/endpoint-registry.md
 */
