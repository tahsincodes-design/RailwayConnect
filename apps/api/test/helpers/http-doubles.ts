/**
 * http-doubles.ts — Test doubles for Express request/response — TEST SUPPORT
 *
 * Layer:    test/helpers
 * Module:   platform (src/http middleware tests)
 * Status:   Implemented (M04 — authentication/authorization middleware tests)
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   Minimal `Request`/`Response` doubles so middleware can be exercised
 *   directly, without a database, a port, or a full Express app. Only the
 *   surface the middleware actually touches is implemented; anything else is
 *   intentionally absent so an accidental extra dependency fails loudly.
 *
 * Must not
 *   - be imported by application code
 *   - hide a behaviour the real object has (notably: `get` stays
 *     case-insensitive, and `append` records Set-Cookie like Express)
 *
 * Rules: AGENTS.md §13.3
 */

import type { Request, RequestHandler, Response } from "express";

export type RequestOptions = {
  headers?: Record<string, string | undefined>;
  method?: string;
  url?: string;
  body?: unknown;
  query?: Record<string, unknown>;
};

function lowerCaseHeaders(
  headers: Record<string, string | undefined>,
): Record<string, string | undefined> {
  const normalised: Record<string, string | undefined> = {};

  for (const [key, value] of Object.entries(headers)) {
    normalised[key.toLowerCase()] = value;
  }

  return normalised;
}

/** A request double. Unknown properties are simply undefined. */
export function createRequest(options: RequestOptions = {}): Request {
  const headers = lowerCaseHeaders(options.headers ?? {});

  const request = {
    headers,
    method: options.method ?? "GET",
    url: options.url ?? "/",
    path: options.url ?? "/",
    body: options.body,
    query: options.query ?? {},
    get(name: string): string | undefined {
      return headers[name.toLowerCase()];
    },
    header(name: string): string | undefined {
      return headers[name.toLowerCase()];
    },
  };

  return request as unknown as Request;
}

export type ResponseState = {
  statusCode: number;
  body: unknown;
  headers: Record<string, string>;
  cookies: string[];
  ended: boolean;
};

export type ResponseDouble = {
  res: Response;
  state: ResponseState;
};

/** A response double that records status, envelope, headers, and cookies. */
export function createResponse(): ResponseDouble {
  const state: ResponseState = {
    statusCode: 200,
    body: undefined,
    headers: {},
    cookies: [],
    ended: false,
  };

  const res = {
    status(code: number) {
      state.statusCode = code;
      return res;
    },
    json(body: unknown) {
      state.body = body;
      return res;
    },
    send(body: unknown) {
      state.body = body;
      return res;
    },
    setHeader(name: string, value: string | number | readonly string[]) {
      state.headers[name.toLowerCase()] = Array.isArray(value)
        ? value.join(", ")
        : String(value);
      return res;
    },
    append(name: string, value: string | number | readonly string[]) {
      const key = name.toLowerCase();
      const rendered = Array.isArray(value)
        ? value.map(String)
        : [String(value)];

      if (key === "set-cookie") {
        state.cookies.push(...rendered);
      }

      state.headers[key] = state.headers[key]
        ? `${state.headers[key]}, ${rendered.join(", ")}`
        : rendered.join(", ");

      return res;
    },
    end() {
      state.ended = true;
      return res;
    },
  };

  return { res: res as unknown as Response, state };
}

export type InvocationResult = {
  nextCalled: boolean;
  nextError: unknown;
};

/**
 * Awaits a handler and reports whether it forwarded control. A handler that
 * swallowed the request leaves `nextCalled` false, which is what every denial
 * test asserts.
 */
export async function invoke(
  handler: RequestHandler,
  req: Request,
  res: Response,
): Promise<InvocationResult> {
  const result: InvocationResult = { nextCalled: false, nextError: undefined };

  await handler(req, res, (error?: unknown) => {
    result.nextCalled = true;
    result.nextError = error;
  });

  return result;
}

/** Reads the error envelope body as a record, failing loudly if it is not one. */
export function readErrorEnvelope(
  body: unknown,
): { code: string; message: string; requestId: string } {
  if (typeof body !== "object" || body === null || !("error" in body)) {
    throw new Error("Response body is not an error envelope.");
  }

  const error = (body as { error: unknown }).error;

  if (typeof error !== "object" || error === null) {
    throw new Error("Response envelope has no error object.");
  }

  return error as { code: string; message: string; requestId: string };
}
