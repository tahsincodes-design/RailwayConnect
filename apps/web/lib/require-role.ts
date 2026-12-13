/**
 * require-role.ts — Authoritative server-side route guard
 *
 * Layer:    frontend infrastructure (server only)
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   Called at the top of every protected Server Component layout or page. It
 *   resolves the principal from the API (`getServerSession`), then:
 *
 *     1. unauthenticated or session-unavailable -> redirect to sign-in
 *     2. authenticated but the role is not allowed for the path -> redirect to
 *        that role's own home
 *     3. otherwise -> return the trusted user
 *
 *   This is the authoritative check. The `proxy.ts` redirect is an early,
 *   optimistic optimization; it is never the only gate and never changes what
 *   this function decides.
 *
 * Must not
 *   - read a role from a cookie, header, query, or body
 *   - cache a principal across requests
 *   - render protected content when the session state is `error` (fail closed)
 *
 * Rules: SEC-006, SEC-007, SEC-008; BR-016
 */

import { redirect } from "next/navigation"

import type { AuthUser, UserRole } from "@/lib/auth-client"
import { getServerSession } from "@/lib/auth-server"
import {
  canAccessPath,
  homePathForRole,
  signInPathFor,
} from "@/lib/role-routes"

/**
 * Guards a protected route section. `section` is the protected prefix
 * (`/dashboard`, `/operator`, or `/admin`) and is used to look up the allowed
 * roles in the shared matrix, so callers never repeat the role list.
 *
 * `returnTo` is the path sent to the sign-in page. Defaults to the section
 * root; a page may pass a deeper path when it knows one.
 */
export async function requireRole(
  section: string,
  returnTo: string = section
): Promise<AuthUser> {
  const session = await getServerSession()

  // Unauthenticated and session-unavailable both fail closed to sign-in. The
  // login page re-checks the session and shows the form if it is still absent.
  if (session.status !== "authenticated") {
    redirect(signInPathFor(returnTo))
  }

  const user = session.user

  if (!canAccessPath(user.role, section)) {
    const home = homePathForRole(user.role)

    // A role always has access to its own home, so a mismatch here means the
    // guard was called for the wrong section. Redirect home, but never to the
    // same path we are already rendering (which would loop).
    redirect(home === returnTo ? "/" : home)
  }

  return user
}

/** True when the section is protected for the given role. */
export function roleMayEnter(role: UserRole, section: string): boolean {
  return canAccessPath(role, section)
}
