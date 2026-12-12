/**
 * auth.types.ts — Auth module — TYPES
 *
 * Layer:    types
 * Module:   auth
 * Status:   Implemented (M04 — email/password authentication foundation)
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   DTOs shared by the auth service and controller. The role is always read
 *   from `public.user_profiles`, never from the client or from a token payload.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts and mounted early in
 * apps/api/src/app.ts)
 *   POST /auth/register | public        | API-AUTH-01
 *   POST /auth/login    | public        | API-AUTH-02
 *   POST /auth/logout   | authenticated | API-AUTH-03
 *   GET  /auth/session  | authenticated | API-AUTH-04
 *
 * Must not
 *   - model password hashes, session tokens, or provider secrets
 *   - carry a client-supplied role
 *
 * Rules: SEC-008, SEC-018
 * Contract: docs/10-api/README.md §3 (API-AUTH-01..04)
 * Registry: docs/10-api/endpoint-registry.md
 */

export type UserRole = "PASSENGER" | "OPERATOR" | "ADMIN";
export type UserStatus = "ACTIVE" | "DISABLED";

/** Fields safe to return to the browser. No token, hash, or database id leaks. */
export type SafeUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

/** Principal returned by GET /auth/session. */
export type Principal = {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
};

/** Shape returned by the user_profiles repository lookup. */
export type UserProfile = {
  role: UserRole;
  status: UserStatus;
};

/**
 * A result that either carries a safe value plus any Better Auth cookie
 * changes, or a transport-safe failure. Never carries a raw provider error.
 */
export type AuthOutcome<T> =
  | { ok: true; value: T; cookies: string[] }
  | {
      ok: false;
      status: number;
      code: string;
      message: string;
      cookies: string[];
    };
