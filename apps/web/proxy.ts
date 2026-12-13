/**
 * proxy.ts — Optimistic route protection (Next.js 16 Proxy convention)
 *
 * Layer:    frontend infrastructure (edge runtime)
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   Reject requests to protected sections that carry no Better Auth session
 *   cookie, before the page renders. This is an optimistic, cheap check only:
 *   the cookie's presence is not proof of a valid session and carries no role.
 *   The authoritative decision is made server-side in `requireRole`
 *   (`lib/require-role.ts`), which calls the API and re-reads the role.
 *
 * Must not
 *   - treat the cookie as authentication or read a role from it
 *   - perform data fetching or session validation here
 *   - be the only access gate
 *
 * Cookie names mirror `apps/api/src/modules/auth/auth.config.ts`
 * (`cookiePrefix: "railconnect"`, `useSecureCookies` in production).
 *
 * Rules: SEC-006, SEC-008, SEC-011
 */

import { NextResponse, type NextRequest } from "next/server"

import { isProtectedPath, normalizePathname } from "@/lib/role-routes"
import { sanitizeReturnPath } from "@/lib/auth-redirects"

const SESSION_COOKIE_NAMES = [
  "railconnect.session_token",
  "__Secure-railconnect.session_token",
] as const

function hasSessionCookie(request: NextRequest): boolean {
  return SESSION_COOKIE_NAMES.some(
    (name) => request.cookies.get(name)?.value !== undefined
  )
}

export function proxy(request: NextRequest) {
  const pathname = normalizePathname(request.nextUrl.pathname)

  // Only protected sections are considered; public pages, assets, and the auth
  // pages are untouched.
  if (!isProtectedPath(pathname) || hasSessionCookie(request)) {
    return NextResponse.next()
  }

  // No cookie: send the visitor to sign in, remembering where they were going.
  const returnTo = sanitizeReturnPath(
    `${pathname}${request.nextUrl.search}`
  )
  const signInUrl = new URL("/login", request.url)

  if (returnTo) {
    signInUrl.searchParams.set("returnTo", returnTo)
  }

  return NextResponse.redirect(signInUrl)
}

export const config = {
  matcher: ["/dashboard/:path*", "/operator/:path*", "/admin/:path*"],
}
