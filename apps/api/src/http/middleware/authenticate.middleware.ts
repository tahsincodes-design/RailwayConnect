/**
 * authenticate.middleware.ts — Platform HTTP middleware — AUTHENTICATION
 *
 * Layer:    middleware
 * Module:   platform (src/http) — verifies via the `auth` module service
 * Status:   Implemented. Depends on the `auth` module's `getPrincipal`, which
 *           verifies the session through Better Auth's own handler.
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   Resolve the session from the server-side session store (Better Auth),
 *   load the principal from the database on every protected request, and
 *   attach it to `req.auth`. A request with a missing, invalid, revoked,
 *   expired, or disabled-account session yields `401 UNAUTHENTICATED` with a
 *   generic message; a database/provider failure yields `503` and never a
 *   partially authenticated request.
 *
 * Exports
 *   authenticate(options?)      RequestHandler factory (the only entry point
 *                              a route needs)
 *   requireRequestAuth(req)     Narrowing accessor for handlers mounted after
 *                              `authenticate`; throws if it is missing
 *   USER_ROLES, isUserRole      The closed role set and its runtime guard
 *   RequestAuth, PrincipalResolver, AuthenticateOptions
 *
 * Depends on
 *   the `auth` module service (`getPrincipal`) — loaded lazily so that
 *   importing this middleware never touches the database or the auth secret
 *   src/http/responses/error-response.ts
 *   src/http/types/express-request.d.ts (the `req.auth` augmentation)
 *
 * Rules enforced
 *   SEC-006 — authenticate on every protected operation.
 *   SEC-008 — the role is read from trusted server state.
 *   SEC-011 — server-side sessions, revocable; a dead session is rejected.
 *   AC-AUTHZ-001, AC-AUTHZ-010, AC-AUTHZ-011, AC-AUTHZ-012
 *
 * Must not
 *   - read a role, userId, or status from the request body, query, or a
 *     custom client header (SEC-008)
 *   - trust a decoded token payload without verifying the session exists
 *   - reveal whether an email exists or why authentication failed
 *   - treat authentication as authorization; a resolved principal still needs
 *     a permission and ownership check
 *   - cache the principal across requests: a role change must apply to the
 *     very next request (AC-AUTHZ-012)
 *   - attach a session token, cookie, or password hash to the request
 *
 * Contract: AGENTS.md §4, §9 SEC-006/SEC-008/SEC-011;
 *           docs/13-security/README.md §2, §3.2, §3.4
 * Registry: docs/10-api/endpoint-registry.md
 */

import type { NextFunction, Request, RequestHandler, Response } from "express";

import type {
  AuthOutcome,
  Principal,
  UserRole,
} from "../../modules/auth/auth.types.ts";
import { sendErrorResponse } from "../responses/error-response.ts";

/** The verified caller attached to a request. No token, hash, or session row. */
export type RequestAuth = Principal;

/** The closed set of roles. An unknown value is denied, never trusted. */
export const USER_ROLES = ["PASSENGER", "OPERATOR", "ADMIN"] as const;

export function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    (USER_ROLES as readonly string[]).includes(value)
  );
}

/**
 * Resolves the caller from the request. Injected so tests can exercise the
 * middleware without a database, and so a future runtime can swap the
 * verifier without editing any route.
 */
export type PrincipalResolver = (req: Request) => Promise<AuthOutcome<Principal>>;

export type AuthenticateOptions = {
  /**
   * Overrides session verification. Production routes must not pass this;
   * only tests and the composition root should.
   */
  resolvePrincipal?: PrincipalResolver;
};

const UNAUTHENTICATED_MESSAGE = "Authentication required.";
const DEPENDENCY_MESSAGE = "Authentication is temporarily unavailable.";

/**
 * Default verifier. The imports are deliberately lazy: this module must be
 * safe to import in a process with no database and no auth secret (tests,
 * tooling), and a request that never authenticates must never load them.
 */
const defaultPrincipalResolver: PrincipalResolver = async (req) => {
  const [{ fromNodeHeaders }, authService] = await Promise.all([
    import("better-auth/node"),
    import("../../modules/auth/auth.service.ts"),
  ]);

  return authService.getPrincipal(fromNodeHeaders(req.headers));
};

/** Validates the shape before anything is trusted or attached. */
function isRequestAuth(value: unknown): value is RequestAuth {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<Record<keyof RequestAuth, unknown>>;

  return (
    typeof candidate.userId === "string" &&
    candidate.userId.length > 0 &&
    typeof candidate.email === "string" &&
    typeof candidate.name === "string" &&
    isUserRole(candidate.role)
  );
}

function forwardCookies(res: Response, cookies: readonly string[]): void {
  // Better Auth rotates the session cookie on refresh; dropping it here would
  // silently shorten the session lifetime.
  for (const cookie of cookies) {
    res.append("Set-Cookie", cookie);
  }
}

/**
 * Returns a handler that attaches `req.auth` for a verified session.
 *
 * Failure handling is fail-closed:
 *   - resolver returned `ok: false`  -> the documented status (always 401 from
 *     `getPrincipal`, which covers invalid, revoked, expired, and disabled
 *     sessions)
 *   - resolver threw                 -> 503, never an unauthenticated request
 *     that continues down the stack
 *   - resolver returned a malformed principal -> 401
 */
export function authenticate(
  options: AuthenticateOptions = {},
): RequestHandler {
  const resolvePrincipal = options.resolvePrincipal ?? defaultPrincipalResolver;

  return async function authenticateRequest(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    let outcome: AuthOutcome<Principal>;

    try {
      outcome = await resolvePrincipal(req);
    } catch {
      sendErrorResponse(req, res, 503, "DEPENDENCY_UNAVAILABLE", DEPENDENCY_MESSAGE);
      return;
    }

    if (!outcome.ok) {
      forwardCookies(res, outcome.cookies);
      sendErrorResponse(
        req,
        res,
        outcome.status,
        outcome.code,
        outcome.message || UNAUTHENTICATED_MESSAGE,
      );
      return;
    }

    if (!isRequestAuth(outcome.value)) {
      // A principal that cannot be validated is not a principal. Fail closed
      // rather than letting a malformed role reach an authorization check.
      sendErrorResponse(req, res, 401, "UNAUTHENTICATED", UNAUTHENTICATED_MESSAGE);
      return;
    }

    forwardCookies(res, outcome.cookies);

    // Frozen so a handler cannot mutate the role it was granted for the
    // remainder of the request.
    req.auth = Object.freeze({
      userId: outcome.value.userId,
      email: outcome.value.email,
      name: outcome.value.name,
      role: outcome.value.role,
    });

    next();
  };
}

/**
 * Narrows `req.auth` for a handler. Only valid behind `authenticate`; throwing
 * is intentional, because reaching it otherwise is a routing bug, not a
 * request the caller can fix.
 */
export function requireRequestAuth(req: Request): RequestAuth {
  const auth = req.auth;

  if (!auth) {
    throw new Error(
      "requireRequestAuth() was reached on a route without authenticate().",
    );
  }

  return auth;
}
