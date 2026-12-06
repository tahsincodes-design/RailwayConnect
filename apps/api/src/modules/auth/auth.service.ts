/**
 * auth.service.ts — Auth module — SERVICE (PLACEHOLDER)
 *
 * Layer:    service
 * Module:   auth
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Registration, login, logout, and session resolution. Registration always
 *   assigns PASSENGER and ignores any client-supplied role or status; duplicate
 *   email is rejected; bad credentials return one generic 401; disabled accounts
 *   cannot authenticate; logout revokes the session row server-side.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST /auth/register | public        | API-AUTH-01
 *   POST /auth/login    | public        | API-AUTH-02
 *   POST /auth/logout   | authenticated | API-AUTH-03
 *   GET  /auth/session  | authenticated | API-AUTH-04
 *
 * Transaction scope
 *   Registration creates the Better Auth account and the profile atomically.
 *   The profile write is delegated to the users module; whether a shared
 *   transaction spans both modules is an open question for the database
 *   engineer (see report).
 *
 * Depends on
 *   auth.repository.ts, users module service (profile creation), audit module,
 *   Better Auth server API
 *
 * Must not
 *   - parse HTTP or build responses
 *   - implement custom password hashing (SEC-013)
 *   - write another module's tables
 *
 * Rules: BR-AUTH-001, BR-AUTH-002, BR-AUTH-008, SEC-011, SEC-013
 * Contract: docs/10-api/README.md §2, §3 (API-AUTH-01..04)
 * Registry: docs/10-api/endpoint-registry.md
 */
