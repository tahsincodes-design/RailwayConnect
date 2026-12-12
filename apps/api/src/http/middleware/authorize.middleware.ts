/**
 * authorize.middleware.ts — Platform HTTP middleware — AUTHORIZATION
 *
 * Layer:    middleware
 * Module:   platform (src/http)
 * Status:   Implemented. Runs after authenticate.middleware.ts.
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   Declare, per route, who may reach the handler and reject a principal that
 *   does not qualify with `403 FORBIDDEN`. It is deny-by-default, answers only
 *   the coarse permission question, and never grants a role implicitly.
 *
 *   Three reusable guards:
 *     requireAuthenticated()   any verified caller (API-USR-01, API-BKG-02 …)
 *     requireRoles(...roles)   an explicit role allowlist (the matrix)
 *     requireOwnership({ … })  an additional object-level guard for the rare
 *                              route whose owner cannot be scoped in the query
 *
 * Exports
 *   requireAuthenticated, requireRoles, requireOwnership, isOwnedBy,
 *   type OwnerIdResolver, type OwnershipOptions
 *
 * Depends on
 *   the principal attached by authenticate.middleware.ts
 *   src/http/responses/error-response.ts
 *
 * Rules enforced
 *   SEC-006 — authorization on every protected operation.
 *   SEC-007 — a foreign or missing resource is `404`, never `403`.
 *   SEC-008 — roles come from server state only.
 *   AC-AUTHZ-003, AC-AUTHZ-005, AC-AUTHZ-007, AC-AUTHZ-010, AC-AUTHZ-012
 *
 * Must not
 *   - trust a hidden UI, a disabled button, or a client claim of permission
 *   - read a role from the request (SEC-008)
 *   - return `403` where the contract requires `404` to hide existence
 *     (SEC-007); use requireOwnership for that distinction
 *   - be the only authorization control: ownership is applied *in the query*
 *     (`WHERE user_id = $1`, docs/13-security/README.md §3.3) and the service
 *     re-checks domain state
 *   - imply a broader role: `requireRoles("OPERATOR")` does not admit ADMIN
 *     unless the permission matrix lists ADMIN for that route
 *   - treat an empty allowlist as "everyone"; it is a programming error
 *
 * Known limitation
 *   Audit records for denials (SEC-022) are not written here: the audit module
 *   is still a placeholder with no exported writer. The envelope and the
 *   request id are the correlatable evidence until it lands.
 *
 * Contract: AGENTS.md §4, §9 SEC-006/SEC-007/SEC-008;
 *           docs/03-user-roles-and-permissions.md §3, §7;
 *           docs/13-security/README.md §3.2, §3.4
 * Registry: docs/10-api/endpoint-registry.md
 */

import type { NextFunction, Request, RequestHandler, Response } from "express";

import type { UserRole } from "../../modules/auth/auth.types.ts";
import { isUserRole, type RequestAuth } from "./authenticate.middleware.ts";
import { sendErrorResponse } from "../responses/error-response.ts";

const UNAUTHENTICATED_MESSAGE = "Authentication required.";
const FORBIDDEN_MESSAGE = "You do not have permission to perform this action.";
const NOT_FOUND_MESSAGE = "Not found.";
const DEPENDENCY_MESSAGE = "Authorization is temporarily unavailable.";

function unauthenticated(req: Request, res: Response): void {
  sendErrorResponse(req, res, 401, "UNAUTHENTICATED", UNAUTHENTICATED_MESSAGE);
}

function forbidden(req: Request, res: Response): void {
  sendErrorResponse(req, res, 403, "FORBIDDEN", FORBIDDEN_MESSAGE);
}

/**
 * Admits any verified caller. Useful for "authenticated" routes that are not
 * role-restricted (own profile, own bookings list).
 */
export function requireAuthenticated(): RequestHandler {
  return function requireAuthenticatedRequest(
    req: Request,
    res: Response,
    next: NextFunction,
  ): void {
    if (!req.auth) {
      unauthenticated(req, res);
      return;
    }

    next();
  };
}

/**
 * Admits a principal whose database role is on the allowlist. Deny-by-default:
 * an unlisted role, an unknown role value, or an empty allowlist never passes.
 *
 * @throws at construction when called with no roles or an unknown role, so a
 * typo fails at boot instead of silently locking (or unlocking) a route.
 */
export function requireRoles(...allowedRoles: readonly UserRole[]): RequestHandler {
  if (allowedRoles.length === 0) {
    throw new Error("requireRoles() must be given at least one role.");
  }

  for (const role of allowedRoles) {
    if (!isUserRole(role)) {
      throw new Error("requireRoles() received an unknown role.");
    }
  }

  return function requireRolesRequest(
    req: Request,
    res: Response,
    next: NextFunction,
  ): void {
    const auth = req.auth;

    if (!auth) {
      unauthenticated(req, res);
      return;
    }

    // Re-validate at the decision point. `req.auth` is typed, but the check is
    // what makes a corrupted or future role value fail closed.
    if (!isUserRole(auth.role) || !allowedRoles.includes(auth.role)) {
      forbidden(req, res);
      return;
    }

    next();
  };
}

/** Resolves the owning user id of the addressed resource, or null/undefined. */
export type OwnerIdResolver = (
  req: Request,
) => string | null | undefined | Promise<string | null | undefined>;

export type OwnershipOptions = {
  /**
   * Must perform the ownership-scoped lookup. Returning null for a missing or
   * foreign resource is the safe answer; it is reported as 404 either way.
   */
  resolveOwnerUserId: OwnerIdResolver;
  /**
   * Roles that may access any owner's record, with audit performed by the
   * calling module. Empty by default: administrator access is granted per
   * route by the permission matrix, never globally.
   */
  administrativeRoles?: readonly UserRole[];
};

/**
 * Admits only the owner of the addressed resource, and answers `404` for a
 * missing or foreign resource so existence is not leaked (SEC-007).
 *
 * This is a second line of defence for routes that cannot express ownership in
 * their own query. The primary control remains `WHERE user_id = $1` in the
 * service's data access (docs/13-security/README.md §3.3).
 */
export function requireOwnership(options: OwnershipOptions): RequestHandler {
  const { resolveOwnerUserId, administrativeRoles = [] } = options;

  for (const role of administrativeRoles) {
    if (!isUserRole(role)) {
      throw new Error("requireOwnership() received an unknown role.");
    }
  }

  return async function requireOwnershipRequest(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    const auth = req.auth;

    if (!auth) {
      unauthenticated(req, res);
      return;
    }

    let ownerUserId: string | null | undefined;

    try {
      ownerUserId = await resolveOwnerUserId(req);
    } catch {
      // A failed ownership lookup must not read as "not found" (which would
      // invite a retry against another resource) and must not continue.
      sendErrorResponse(req, res, 503, "DEPENDENCY_UNAVAILABLE", DEPENDENCY_MESSAGE);
      return;
    }

    if (administrativeRoles.includes(auth.role)) {
      next();
      return;
    }

    if (!isOwnedBy(auth, ownerUserId)) {
      sendErrorResponse(req, res, 404, "NOT_FOUND", NOT_FOUND_MESSAGE);
      return;
    }

    next();
  };
}

/**
 * Pure ownership predicate for service-layer use. A missing owner is never a
 * match; an absent principal is never a match.
 */
export function isOwnedBy(
  auth: RequestAuth | undefined,
  ownerUserId: string | null | undefined,
): boolean {
  if (!auth || typeof ownerUserId !== "string" || ownerUserId.length === 0) {
    return false;
  }

  return auth.userId === ownerUserId;
}
