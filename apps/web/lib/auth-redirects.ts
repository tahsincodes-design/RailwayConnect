import type { UserRole } from "@/lib/auth-client"
import {
  canAccessPath,
  isProtectedPath,
  ROLE_HOME_PATHS,
} from "@/lib/role-routes"

/**
 * Approved role landing routes (docs/12-ui-ux/README.md §9) live in
 * `lib/role-routes.ts` so the proxy, the server guard, and this helper all
 * read one matrix. Re-exported here to keep existing imports stable.
 */
export { ROLE_HOME_PATHS }

/**
 * The protected dashboards exist under `/dashboard`, `/operator`, and `/admin`,
 * so post-sign-in lands on the role home. The login and register pages use the
 * same resolver, so an authenticated visitor is redirected consistently.
 */
export const ROLE_HOME_ROUTES_AVAILABLE = true

export const AUTH_FALLBACK_PATH = "/"

const MAX_RETURN_PATH_LENGTH = 512

/**
 * Accepts only same-origin, absolute-path return targets. Rejects schemes,
 * protocol-relative URLs, backslashes, control characters, and auth routes so
 * a crafted `?returnTo=` value cannot become an open redirect or a login loop.
 */
export function sanitizeReturnPath(
  value: string | null | undefined
): string | null {
  if (typeof value !== "string") {
    return null
  }

  const candidate = value.trim()

  if (candidate.length === 0 || candidate.length > MAX_RETURN_PATH_LENGTH) {
    return null
  }

  if (!candidate.startsWith("/") || candidate.startsWith("//")) {
    return null
  }

  if (candidate.includes("\\") || /[\u0000-\u001f\u007f]/.test(candidate)) {
    return null
  }

  let parsed: URL

  try {
    parsed = new URL(candidate, "https://railconnect.local")
  } catch {
    return null
  }

  if (parsed.origin !== "https://railconnect.local") {
    return null
  }

  if (parsed.pathname === "/login" || parsed.pathname.startsWith("/login/")) {
    return null
  }

  if (
    parsed.pathname === "/register" ||
    parsed.pathname.startsWith("/register/")
  ) {
    return null
  }

  if (parsed.pathname.startsWith("/api/")) {
    return null
  }

  return `${parsed.pathname}${parsed.search}${parsed.hash}`
}

/**
 * Resolves where a verified account should land after sign-in. A valid return
 * path wins; otherwise the role's approved dashboard route is used, with the
 * public home page as the safe fallback while those routes do not exist.
 */
export function resolvePostSignInPath(
  role: UserRole,
  returnTo?: string | null
): string {
  const safeReturnPath = sanitizeReturnPath(returnTo)

  // A return target is honoured for public pages and for protected pages the
  // signed-in role may actually open. A passenger sent `?returnTo=/admin` lands
  // on their own home instead of bouncing through a guard.
  if (
    safeReturnPath &&
    (!isProtectedPath(safeReturnPath) || canAccessPath(role, safeReturnPath))
  ) {
    return safeReturnPath
  }

  return ROLE_HOME_ROUTES_AVAILABLE ? ROLE_HOME_PATHS[role] : AUTH_FALLBACK_PATH
}
