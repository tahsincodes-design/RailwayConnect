/**
 * role-routes.ts — Role-to-route authorization matrix
 *
 * Layer:    frontend infrastructure (safe on server and client)
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   Declare, in one place, which authenticated role may reach which protected
 *   route prefix, and where each role lands after sign-in. The proxy uses this
 *   for an optimistic redirect; every protected page uses the same matrix
 *   through require-role.ts for the authoritative check.
 *
 * Must not
 *   - read a role from a cookie, localStorage, or a request body
 *   - imply a role hierarchy (ADMIN is not implicitly allowed every route)
 *   - list a protected prefix without an explicit allowlist
 *
 * Rules: SEC-006, SEC-008; AC-AUTHZ-003, AC-AUTHZ-010
 * Map: docs/12-ui-ux/README.md §9, docs/13-security/rbac.md
 */

import type { UserRole } from "@/lib/auth-client"

/** Approved landing route for each role. */
export const ROLE_HOME_PATHS: Record<UserRole, string> = {
  PASSENGER: "/dashboard",
  OPERATOR: "/operator",
  ADMIN: "/admin",
}

export type ProtectedRouteRule = {
  /** Path prefix, matched exactly or as a parent segment. */
  prefix: string
  /** The only roles allowed to render anything under this prefix. */
  roles: readonly UserRole[]
}

/**
 * Deny-by-default matrix. A path is protected only because it appears here;
 * an unknown dashboard-looking path is not silently treated as public.
 */
export const PROTECTED_ROUTE_RULES: readonly ProtectedRouteRule[] = [
  { prefix: "/dashboard", roles: ["PASSENGER"] },
  { prefix: "/operator", roles: ["OPERATOR"] },
  { prefix: "/admin", roles: ["ADMIN"] },
]

/** Removes a query string, trailing slashes, and a missing leading slash. */
export function normalizePathname(pathname: string): string {
  const withoutQuery = pathname.split("?")[0]?.split("#")[0] ?? "/"
  const withLeadingSlash = withoutQuery.startsWith("/")
    ? withoutQuery
    : `/${withoutQuery}`
  const trimmed = withLeadingSlash.replace(/\/+$/, "")

  return trimmed.length > 0 ? trimmed : "/"
}

/**
 * Returns the allowed roles for a protected path, or null when the path is
 * outside the protected matrix. Prefix matching is segment-aware, so
 * `/administrator` never matches `/admin`.
 */
export function rolesForPath(
  pathname: string
): readonly UserRole[] | null {
  const path = normalizePathname(pathname)

  for (const rule of PROTECTED_ROUTE_RULES) {
    if (path === rule.prefix || path.startsWith(`${rule.prefix}/`)) {
      return rule.roles
    }
  }

  return null
}

export function isProtectedPath(pathname: string): boolean {
  return rolesForPath(pathname) !== null
}

/** True only when the path is protected and the role is explicitly listed. */
export function canAccessPath(role: UserRole, pathname: string): boolean {
  const allowed = rolesForPath(pathname)

  return allowed !== null && allowed.includes(role)
}

export function homePathForRole(role: UserRole): string {
  return ROLE_HOME_PATHS[role]
}

/**
 * Builds a same-origin sign-in URL with a return target. The caller must only
 * pass a pathname from the request; the value is encoded, never treated as a
 * URL, and the login page sanitizes it again before redirecting.
 */
export function signInPathFor(returnToPath: string): string {
  return `/login?returnTo=${encodeURIComponent(normalizePathname(returnToPath))}`
}
