/**
 * error-response.ts — Error envelope + request-id resolution — IMPLEMENTED
 *
 * Layer:    http/responses
 * Module:   platform (src/http)
 * Status:   Implemented for the authentication/authorization middleware.
 *           The central error handler and the request-id middleware remain
 *           placeholders; when they land, they must call the same helpers so
 *           there is exactly one request-id and one error-envelope shape.
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   Produce the documented error envelope (AGENTS.md §10.2):
 *
 *     { "error": { "code": "...", "message": "...", "requestId": "..." } }
 *
 *   and resolve the request id used for correlation. A client-supplied
 *   `X-Request-Id` is honoured only when it matches a conservative allowlist
 *   pattern; anything else is replaced with a server-generated UUID.
 *
 * Depends on
 *   node:crypto, express types
 *
 * Rules enforced
 *   SEC-018 — no stack trace, SQL error, or internal identifier in the body.
 *   SEC-019 — no header, cookie, or body value is copied into the envelope.
 *
 * Must not
 *   - echo an arbitrary client header value back in a response header
 *   - include `details` for authentication or authorization failures; those
 *     messages must stay generic so they cannot be used to enumerate accounts
 *   - be used to build a success response
 *
 * Contract: AGENTS.md §10.1, §10.2, §10.3, §12.4
 * Registry: docs/10-api/endpoint-registry.md
 */

import type { Request, Response } from "express";
import { randomUUID } from "node:crypto";

export const REQUEST_ID_HEADER = "X-Request-Id";

/** Deliberately narrow: no spaces, quotes, or control characters. */
const SAFE_REQUEST_ID = /^[A-Za-z0-9._-]{1,128}$/;

const NO_STORE = "no-store";

/**
 * Returns the inbound request id when it is safe to echo, otherwise a fresh
 * UUID. Never throws: a malformed header is simply ignored.
 */
export function resolveRequestId(req: Request): string {
  try {
    const incoming = req.get(REQUEST_ID_HEADER);

    if (incoming && SAFE_REQUEST_ID.test(incoming)) {
      return incoming;
    }
  } catch {
    // A request object without `get` (unit tests, exotic adapters) still gets
    // a correlatable id rather than an exception.
  }

  return randomUUID();
}

export type ErrorEnvelope = {
  error: {
    code: string;
    message: string;
    requestId: string;
  };
};

/**
 * Writes a safe error envelope and returns nothing. `code` must be a member of
 * the stable catalogue in error-codes.ts; `message` must be display-safe.
 */
export function sendErrorResponse(
  req: Request,
  res: Response,
  status: number,
  code: string,
  message: string,
): void {
  const requestId = resolveRequestId(req);

  res.setHeader(REQUEST_ID_HEADER, requestId);
  res.setHeader("Cache-Control", NO_STORE);
  res.status(status).json({
    error: {
      code,
      message,
      requestId,
    },
  } satisfies ErrorEnvelope);
}
