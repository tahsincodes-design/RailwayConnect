/**
 * auth.routes.ts — Auth module — ROUTES (PLACEHOLDER)
 *
 * Layer:    routes
 * Module:   auth
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 * Naming:   `routes` here = railway route master data (table `routes`). Express
 *           router assembly lives in `apps/api/src/http/router.ts`.
 *
 * Responsibility
 *   Declares the auth Express router and delegates each request to the auth
 *   controller. Registration is application-owned; login, logout, and session
 *   resolution are thin proxies to Better Auth behind the same router.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST /auth/register | public        | API-AUTH-01
 *   POST /auth/login    | public        | API-AUTH-02
 *   POST /auth/logout   | authenticated | API-AUTH-03
 *   GET  /auth/session  | authenticated | API-AUTH-04
 *
 * Deferred (NOT registered)
 *   POST /auth/forgot-password and POST /auth/reset-password are deferred by
 *   OQ-010 and must not appear on this router.
 *
 * Depends on
 *   auth.controller.ts, session-resolution middleware, rate-limit middleware
 *
 * Must not
 *   - validate input, hold business rules, or touch the database
 *   - mount itself; mounting is centralised in apps/api/src/http/router.ts
 *
 * Rules: BR-AUTH-001, BR-AUTH-008, SEC-005, SEC-010, SEC-011
 * Contract: docs/10-api/README.md §2, §3 (API-AUTH-01..04)
 * Registry: docs/10-api/endpoint-registry.md
 */
