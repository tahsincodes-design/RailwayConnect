/**
 * auth-client.ts — Centralized Better Auth client and role-aware auth operations
 *
 * Layer:    frontend infrastructure
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   - Build the single Better Auth client for the web application.
 *   - Resolve the API origin and auth base path from public environment values.
 *   - Call the application-owned auth endpoints (API-AUTH-01..04), which
 *     delegate to Better Auth on the API. This keeps one password, session,
 *     CSRF, rate-limit, and cookie implementation on the server.
 *   - Return typed, discriminated results for success and failure.
 *   - Read the authoritative role from GET /auth/session. Better Auth's own
 *     user model deliberately does not include a role.
 *
 * Must not
 *   - import BETTER_AUTH_SECRET or any other server-only value
 *   - store a session, token, password, or role in localStorage
 *   - read or write the HttpOnly session cookie from browser JavaScript
 *   - recreate Better Auth endpoints in Next.js route handlers
 *
 * Rules: SEC-002, SEC-003, SEC-008, SEC-011, SEC-013
 * Contract: docs/10-api/README.md §3 (API-AUTH-01..04)
 * Map: docs/12-ui-ux/page-api-map.md §Auth
 */

import { createAuthClient } from "better-auth/react"

/**
 * The Express application mounts Better Auth at `/api/v1/auth`
 * (`apps/api/src/modules/auth/auth.config.ts`). Keep the two values in sync.
 */
export const AUTH_BASE_PATH = "/api/v1/auth"

export const USER_ROLES = ["PASSENGER", "OPERATOR", "ADMIN"] as const
export type UserRole = (typeof USER_ROLES)[number]

/** Safe user shape returned by the application auth endpoints. */
export type AuthUser = {
  id: string
  name: string
  email: string
  role: UserRole
}

export type AuthFieldIssue = {
  field: string
  issue: string
}

export const AUTH_ERROR_CODES = [
  "VALIDATION_FAILED",
  "DUPLICATE",
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "RATE_LIMITED",
  "DEPENDENCY_UNAVAILABLE",
  "NETWORK_ERROR",
  "INVALID_RESPONSE",
  "UNKNOWN",
] as const

export type AuthErrorCode = (typeof AUTH_ERROR_CODES)[number]

export type AuthError = {
  /** HTTP status, or 0 when no status is available (network/parse failure). */
  status: number
  code: AuthErrorCode
  message: string
  requestId?: string
  details?: AuthFieldIssue[]
}

export type AuthResult<T> =
  { ok: true; data: T } | { ok: false; error: AuthError }

export type AuthSession =
  | { status: "authenticated"; user: AuthUser }
  | { status: "unauthenticated" }
  | { status: "error"; error: AuthError }

export type SignUpInput = {
  name: string
  email: string
  password: string
}

export type SignInInput = {
  email: string
  password: string
}

type ApiSuccess<T> = { data: T }

type SessionQuery = {
  /**
   * Forwarded request cookies. Browser JavaScript cannot set a Cookie header,
   * so this is only meaningful for the server-side helper in auth-server.ts.
   */
  cookieHeader?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
}

function readNonEmptyString(
  record: Record<string, unknown>,
  key: string
): string | null {
  const value = record[key]

  return typeof value === "string" && value.trim().length > 0 ? value : null
}

function isAuthErrorCode(value: string): value is AuthErrorCode {
  return (AUTH_ERROR_CODES as readonly string[]).includes(value)
}

export function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    (USER_ROLES as readonly string[]).includes(value)
  )
}

/**
 * Resolves the API origin. The configured value may be the API origin
 * (`NEXT_PUBLIC_AUTH_URL`) or the versioned API URL (`NEXT_PUBLIC_API_URL`);
 * only the origin is retained because the documented base path is fixed.
 */
function resolveAuthOrigin(): string {
  const configured =
    process.env.NEXT_PUBLIC_AUTH_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim()

  if (!configured) {
    throw new Error(
      "NEXT_PUBLIC_AUTH_URL is not set. It must be the absolute http(s) origin of the Express API."
    )
  }

  let parsed: URL

  try {
    parsed = new URL(configured)
  } catch {
    throw new Error(
      "NEXT_PUBLIC_AUTH_URL must be an absolute http(s) URL, for example http://localhost:5000."
    )
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_AUTH_URL must use http or https.")
  }

  if (parsed.username || parsed.password) {
    throw new Error("NEXT_PUBLIC_AUTH_URL must not contain credentials.")
  }

  return parsed.origin
}

export const AUTH_ORIGIN = resolveAuthOrigin()

/**
 * The Better Auth client. `credentials: "include"` is required for the
 * cross-origin Express API to receive and set its HttpOnly session cookie.
 */
export const authClient = createAuthClient({
  baseURL: AUTH_ORIGIN,
  basePath: AUTH_BASE_PATH,
  fetchOptions: {
    credentials: "include",
  },
})

function readFieldIssues(value: unknown): AuthFieldIssue[] | undefined {
  if (!Array.isArray(value)) {
    return undefined
  }

  const issues: AuthFieldIssue[] = []

  for (const item of value.slice(0, 20)) {
    if (!isRecord(item)) {
      continue
    }

    const field = readNonEmptyString(item, "field")
    const issue = readNonEmptyString(item, "issue")

    if (field && issue) {
      issues.push({ field, issue })
    }
  }

  return issues.length > 0 ? issues : undefined
}

function codeForStatus(status: number): AuthErrorCode {
  if (status === 400) return "VALIDATION_FAILED"
  if (status === 401) return "UNAUTHENTICATED"
  if (status === 403) return "FORBIDDEN"
  if (status === 409) return "DUPLICATE"
  if (status === 429) return "RATE_LIMITED"
  if (status >= 500) return "DEPENDENCY_UNAVAILABLE"
  return "UNKNOWN"
}

/**
 * Converts Better Fetch's error value into the safe application error shape.
 * Server messages are treated as display text, never as internal detail.
 */
export function toAuthError(cause: unknown): AuthError {
  if (!isRecord(cause)) {
    return {
      status: 0,
      code: "NETWORK_ERROR",
      message: "Unable to reach the authentication service.",
    }
  }

  const status =
    typeof cause.status === "number" && Number.isFinite(cause.status)
      ? cause.status
      : 0

  if (status === 0) {
    return {
      status: 0,
      code: "NETWORK_ERROR",
      message: "Unable to reach the authentication service.",
    }
  }

  const body = isRecord(cause.error) ? cause.error : cause
  const rawCode = readNonEmptyString(body, "code")
  const code =
    rawCode && isAuthErrorCode(rawCode) ? rawCode : codeForStatus(status)
  const message =
    readNonEmptyString(body, "message") ??
    "Authentication could not be completed. Please try again."
  const requestId = readNonEmptyString(body, "requestId") ?? undefined
  const details = readFieldIssues(body.details)

  return {
    status,
    code,
    message,
    ...(requestId ? { requestId } : {}),
    ...(details ? { details } : {}),
  }
}

function invalidResponseError(): AuthError {
  return {
    status: 0,
    code: "INVALID_RESPONSE",
    message: "The authentication service returned an unexpected response.",
  }
}

export function parseAuthUser(value: unknown): AuthUser | null {
  if (!isRecord(value)) {
    return null
  }

  const id =
    readNonEmptyString(value, "id") ?? readNonEmptyString(value, "userId")
  const name = readNonEmptyString(value, "name")
  const email = readNonEmptyString(value, "email")
  const role = value.role

  if (!id || !name || !email || !isUserRole(role)) {
    return null
  }

  return { id, name, email, role }
}

/** True when the authenticated user holds one of the allowed roles. */
export function hasRole(
  user: Pick<AuthUser, "role">,
  ...allowed: readonly UserRole[]
): boolean {
  return allowed.includes(user.role)
}

async function submitUser(
  path: "/register" | "/login",
  body: SignUpInput | SignInInput
): Promise<AuthResult<AuthUser>> {
  let result:
    | { data: ApiSuccess<{ user: unknown }>; error: null }
    | { data: null; error: unknown }

  try {
    result = await authClient.$fetch<ApiSuccess<{ user: unknown }>>(path, {
      method: "POST",
      body,
    })
  } catch (cause) {
    return { ok: false, error: toAuthError(cause) }
  }

  if (result.error) {
    return { ok: false, error: toAuthError(result.error) }
  }

  const user = parseAuthUser(result.data?.data?.user)

  if (!user) {
    return { ok: false, error: invalidResponseError() }
  }

  return { ok: true, data: user }
}

/** POST /api/v1/auth/register — always creates a PASSENGER account. */
export function signUp(input: SignUpInput): Promise<AuthResult<AuthUser>> {
  return submitUser("/register", input)
}

/** POST /api/v1/auth/login — generic failure message, no enumeration. */
export function signIn(input: SignInInput): Promise<AuthResult<AuthUser>> {
  return submitUser("/login", input)
}

/**
 * POST /api/v1/auth/logout — revokes the session server-side.
 *
 * A 401 means the session was already invalid. The desired postcondition
 * (no authenticated session) still holds, so it is treated as success.
 */
export async function signOut(): Promise<AuthResult<null>> {
  let result: { data: null; error: null } | { data: null; error: unknown }

  try {
    result = await authClient.$fetch<null>("/logout", { method: "POST" })
  } catch (cause) {
    return { ok: false, error: toAuthError(cause) }
  }

  if (result.error) {
    const error = toAuthError(result.error)

    if (error.status === 401) {
      return { ok: true, data: null }
    }

    return { ok: false, error }
  }

  return { ok: true, data: null }
}

/**
 * GET /api/v1/auth/session — authoritative principal and role.
 *
 * `401` is a normal unauthenticated state, not an error. Transport and server
 * failures return `status: "error"` so callers never mistake an outage for a
 * logged-out user or a valid session.
 */
export async function getSession(
  query: SessionQuery = {}
): Promise<AuthSession> {
  const headers = query.cookieHeader
    ? { cookie: query.cookieHeader }
    : undefined

  let result:
    { data: ApiSuccess<unknown>; error: null } | { data: null; error: unknown }

  try {
    result = await authClient.$fetch<ApiSuccess<unknown>>("/session", {
      method: "GET",
      headers,
      cache: "no-store",
    })
  } catch (cause) {
    return { status: "error", error: toAuthError(cause) }
  }

  if (result.error) {
    const error = toAuthError(result.error)

    if (error.status === 401) {
      return { status: "unauthenticated" }
    }

    return { status: "error", error }
  }

  const user = parseAuthUser(result.data?.data)

  if (!user) {
    return { status: "error", error: invalidResponseError() }
  }

  return { status: "authenticated", user }
}
