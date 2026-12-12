/**
 * auth-server.ts — Server-side session retrieval for protected pages
 *
 * Layer:    frontend infrastructure (server only)
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   Read the incoming request's HttpOnly auth cookies and forward them to the
 *   Express API's GET /api/v1/auth/session. This is the supported way for a
 *   Next.js Server Component, layout, or Server Action to resolve the current
 *   user and role without exposing the cookie to browser JavaScript.
 *
 * Must not
 *   - create a second session store or cache a principal across requests
 *   - trust a client-supplied role or session header
 *   - call the API without the request's cookies
 *   - be imported from a Client Component
 *
 * Deployment note
 *   Forwarding works when the browser sends the API cookie to the web origin.
 *   Locally both run on `localhost` (cookies ignore ports). A deployment with
 *   the web app and API on unrelated domains needs the cross-site cookie and
 *   proxy decision in ADR-010; do not assume this helper works there.
 *
 * Contract: docs/10-api/README.md §3 (API-AUTH-04)
 */

import { cookies } from "next/headers"

import {
  getSession,
  type AuthError,
  type AuthSession,
  type AuthUser,
} from "./auth-client"

export type ServerSession = AuthSession

function requestScopeError(): AuthError {
  return {
    status: 0,
    code: "UNKNOWN",
    message: "The session could not be read in this server context.",
  }
}

/**
 * Resolves the current principal from the API using the request's cookies.
 * Returns a discriminated state; it never fabricates a user.
 */
export async function getServerSession(): Promise<ServerSession> {
  let cookieHeader: string

  try {
    const cookieStore = await cookies()
    cookieHeader = cookieStore.toString()
  } catch {
    return { status: "error", error: requestScopeError() }
  }

  if (!cookieHeader) {
    return { status: "unauthenticated" }
  }

  return getSession({ cookieHeader })
}

/**
 * Convenience for layouts and pages that only need the user. Any transport or
 * server error resolves to `null` (fail closed) instead of an empty user.
 */
export async function getServerUser(): Promise<AuthUser | null> {
  const session = await getServerSession()

  return session.status === "authenticated" ? session.user : null
}

/** True only for an authenticated session with one of the allowed roles. */
export async function hasServerRole(
  ...allowed: readonly AuthUser["role"][]
): Promise<boolean> {
  const user = await getServerUser()

  return user !== null && allowed.includes(user.role)
}
