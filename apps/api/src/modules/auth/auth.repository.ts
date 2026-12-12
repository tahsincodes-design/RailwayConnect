/**
 * auth.repository.ts — Auth module — REPOSITORY
 *
 * Layer:    repository
 * Module:   auth
 * Status:   Implemented (M04 — email/password authentication foundation)
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   Read the authoritative role/status for a Better Auth user and revoke a
 *   session row when an attempt must not survive. Better Auth owns the four
 *   auth tables; this repository does not create users or profiles.
 *
 * HTTP surface
 *   POST /auth/register | public        | API-AUTH-01
 *   POST /auth/login    | public        | API-AUTH-02
 *   POST /auth/logout   | authenticated | API-AUTH-03
 *   GET  /auth/session  | authenticated | API-AUTH-04
 *
 * Depends on
 *   apps/api/src/config/db.ts (existing pg Pool)
 *
 * Must not
 *   - accept a role or status from the client
 *   - write `user_profiles` (the database trigger bootstraps it; only the
 *     audited administrative path may change role/status)
 *   - read or return `account.password`
 *   - log a token or a cookie
 *
 * Rules: SEC-008, SEC-013, SEC-016, SEC-019
 * Contract: docs/09-database/data-dictionary.md §1.1, docs/10-api/README.md §3
 * Registry: docs/10-api/endpoint-registry.md
 */

import pool from "../../config/db.ts";
import type { UserProfile } from "./auth.types.ts";

/**
 * Reads the role and status from public.user_profiles. A missing row is an
 * invariant violation, not an invitation to create one here.
 */
export async function findUserProfile(
  userId: string,
): Promise<UserProfile | null> {
  const result = await pool.query<UserProfile>(
    `SELECT role, status
       FROM public.user_profiles
      WHERE user_id = $1`,
    [userId],
  );

  return result.rows[0] ?? null;
}

/**
 * Removes one session row by its Better Auth token. Used only when a response
 * must not keep a session alive (for example, a profile disabled after the
 * credential check). The token is never logged.
 */
export async function deleteSessionByToken(token: string): Promise<void> {
  await pool.query(
    `DELETE FROM public.session
      WHERE token = $1`,
    [token],
  );
}
