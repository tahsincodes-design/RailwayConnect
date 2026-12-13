/**
 * navbar-session.ts — Server-resolved identity for the site header
 *
 * Layer:    frontend infrastructure (server only)
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   Give the root layout one small, serializable snapshot of the verified
 *   session to hand to the client navbar. The role always comes from the API
 *   (`GET /api/v1/auth/session`), which reads it from `public.user_profiles`.
 *
 *   Three states are distinct on purpose:
 *     authenticated  — the API verified a live session and returned a role
 *     unauthenticated — the API answered 401
 *     unavailable    — the API could not be reached or misbehaved
 *
 *   `unavailable` is never treated as a signed-in user. The client provider
 *   retries once and then fails closed to the signed-out controls.
 *
 * Must not
 *   - read a role from a cookie, header, or client value
 *   - return an `AuthUser` from an error state
 *   - be imported from a Client Component (import the types only)
 *
 * Rules: SEC-006, SEC-008; BR-016
 */

import type { UserRole } from "@/lib/auth-client"
import { getServerSession } from "@/lib/auth-server"

export type NavbarUser = {
  id: string
  name: string
  email: string
  role: UserRole
  image?: string | null
}

export type NavbarSession =
  | { status: "authenticated"; user: NavbarUser }
  | { status: "unauthenticated" }
  | { status: "unavailable" }

/**
 * Resolves the verified principal for the header. Any transport or server
 * error becomes `unavailable`; it never becomes a fabricated user.
 */
export async function getNavbarSession(): Promise<NavbarSession> {
  const session = await getServerSession()

  if (session.status === "authenticated") {
    const { id, name, email, role } = session.user

    return { status: "authenticated", user: { id, name, email, role } }
  }

  if (session.status === "unauthenticated") {
    return { status: "unauthenticated" }
  }

  return { status: "unavailable" }
}
