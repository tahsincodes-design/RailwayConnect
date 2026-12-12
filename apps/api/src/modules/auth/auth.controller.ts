/**
 * auth.controller.ts — Auth module — CONTROLLER
 *
 * Layer:    controller
 * Module:   auth
 * Status:   Implemented (M04 — email/password authentication foundation)
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   Maps validated HTTP input to exactly one auth service call and formats the
 *   documented envelope. Logout returns 204 with no body; session returns only
 *   the safe principal. Better Auth's own Set-Cookie headers are forwarded
 *   verbatim; no token, hash, or session row ever reaches a response body.
 *
 * HTTP surface (mounted early in apps/api/src/app.ts and declared in
 * apps/api/src/http/router.ts)
 *   POST /auth/register | public        | API-AUTH-01
 *   POST /auth/login    | public        | API-AUTH-02
 *   POST /auth/logout   | authenticated | API-AUTH-03
 *   GET  /auth/session  | authenticated | API-AUTH-04
 *
 * Depends on
 *   auth.service.ts, auth.validation.ts, auth.types.ts
 *
 * Must not
 *   - hold business rules, transactions, or SQL
 *   - return password hashes, session tokens, cookies, or provider secrets
 *   - log a request body, cookie, token, or credential
 *
 * Rules: SEC-005, SEC-008, SEC-011, SEC-018, SEC-019
 * Contract: docs/10-api/README.md §2, §3 (API-AUTH-01..04)
 * Registry: docs/10-api/endpoint-registry.md
 */

import { randomUUID } from "node:crypto";

import { fromNodeHeaders } from "better-auth/node";
import type { Request, Response } from "express";
import type { ZodError } from "zod";

import * as authService from "./auth.service.ts";
import type { AuthOutcome } from "./auth.types.ts";
import { loginSchema, registerSchema } from "./auth.validation.ts";

const REQUEST_ID_HEADER = "X-Request-Id";
const SAFE_REQUEST_ID = /^[A-Za-z0-9._-]{1,128}$/;

function resolveRequestId(req: Request): string {
  const incoming = req.get(REQUEST_ID_HEADER);

  if (incoming && SAFE_REQUEST_ID.test(incoming)) {
    return incoming;
  }

  return randomUUID();
}

function forwardCookies(res: Response, cookies: readonly string[]): void {
  for (const cookie of cookies) {
    res.append("Set-Cookie", cookie);
  }
}

function validationDetails(error: ZodError): { field: string; issue: string }[] {
  return error.issues.slice(0, 20).map((issue) => ({
    field: issue.path.join(".") || "body",
    issue: issue.message,
  }));
}

function sendValidationFailure(
  res: Response,
  requestId: string,
  error: ZodError,
): void {
  res.status(400).json({
    error: {
      code: "VALIDATION_FAILED",
      message: "The request is not valid.",
      requestId,
      details: validationDetails(error),
    },
  });
}

function sendFailure(
  res: Response,
  requestId: string,
  outcome: Extract<AuthOutcome<never>, { ok: false }>,
): void {
  forwardCookies(res, outcome.cookies);
  res.setHeader(REQUEST_ID_HEADER, requestId);
  res.setHeader("Cache-Control", "no-store");
  res.status(outcome.status).json({
    error: {
      code: outcome.code,
      message: outcome.message,
      requestId,
    },
  });
}

function sendUnexpectedFailure(res: Response, requestId: string): void {
  res.setHeader(REQUEST_ID_HEADER, requestId);
  res.setHeader("Cache-Control", "no-store");
  res.status(503).json({
    error: {
      code: "DEPENDENCY_UNAVAILABLE",
      message: "Authentication is temporarily unavailable.",
      requestId,
    },
  });
}

/** GET /auth/session — safe principal only. */
export async function session(
  req: Request,
  res: Response,
): Promise<void> {
  const requestId = resolveRequestId(req);
  res.setHeader(REQUEST_ID_HEADER, requestId);

  try {
    const outcome = await authService.getPrincipal(
      fromNodeHeaders(req.headers),
    );

    if (!outcome.ok) {
      sendFailure(res, requestId, outcome);
      return;
    }

    forwardCookies(res, outcome.cookies);
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ data: outcome.value });
  } catch {
    sendUnexpectedFailure(res, requestId);
  }
}

/** POST /auth/register — always creates a PASSENGER account. */
export async function register(
  req: Request,
  res: Response,
): Promise<void> {
  const requestId = resolveRequestId(req);
  res.setHeader(REQUEST_ID_HEADER, requestId);

  const parsed = registerSchema.safeParse(req.body);

  if (!parsed.success) {
    sendValidationFailure(res, requestId, parsed.error);
    return;
  }

  try {
    const outcome = await authService.register(
      parsed.data,
      fromNodeHeaders(req.headers),
    );

    if (!outcome.ok) {
      sendFailure(res, requestId, outcome);
      return;
    }

    forwardCookies(res, outcome.cookies);
    res.setHeader("Cache-Control", "no-store");
    res.status(201).json({ data: { user: outcome.value } });
  } catch {
    sendUnexpectedFailure(res, requestId);
  }
}

/** POST /auth/login — generic failure message, no account enumeration. */
export async function login(req: Request, res: Response): Promise<void> {
  const requestId = resolveRequestId(req);
  res.setHeader(REQUEST_ID_HEADER, requestId);

  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    sendValidationFailure(res, requestId, parsed.error);
    return;
  }

  try {
    const outcome = await authService.login(
      parsed.data,
      fromNodeHeaders(req.headers),
    );

    if (!outcome.ok) {
      sendFailure(res, requestId, outcome);
      return;
    }

    forwardCookies(res, outcome.cookies);
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ data: { user: outcome.value } });
  } catch {
    sendUnexpectedFailure(res, requestId);
  }
}

/** POST /auth/logout — revokes the current session server-side. */
export async function logout(req: Request, res: Response): Promise<void> {
  const requestId = resolveRequestId(req);
  res.setHeader(REQUEST_ID_HEADER, requestId);

  try {
    const outcome = await authService.logout(fromNodeHeaders(req.headers));

    if (!outcome.ok) {
      sendFailure(res, requestId, outcome);
      return;
    }

    forwardCookies(res, outcome.cookies);
    res.setHeader("Cache-Control", "no-store");
    res.status(204).end();
  } catch {
    sendUnexpectedFailure(res, requestId);
  }
}
