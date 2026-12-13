import type { UserRole } from "@/lib/auth-client"

/**
 * Approved role landing routes (docs/12-ui-ux/README.md §9).
 *
 * The dashboards are approved route names but they are not implemented yet.
 * Sending a freshly authenticated account to a 404 would be worse than a
 * deliberate fallback, so `resolvePostSignInPath` uses the public home page
 * until `ROLE_HOME_ROUTES_AVAILABLE` can be turned on.
 */
export const ROLE_HOME_PATHS: Record<UserRole, string> = {
  PASSENGER: "/dashboard",
  OPERATOR: "/operator",
  ADMIN: "/admin",
}

const ROLE_HOME_ROUTES_AVAILABLE = false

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

  if (safeReturnPath) {
    return safeReturnPath
  }

  return ROLE_HOME_ROUTES_AVAILABLE ? ROLE_HOME_PATHS[role] : AUTH_FALLBACK_PATH
}
