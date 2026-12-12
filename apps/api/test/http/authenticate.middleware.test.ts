/**
 * authenticate.middleware.test.ts — Authentication middleware tests
 *
 * Layer:    test
 * Module:   platform (src/http/middleware/authenticate.middleware.ts)
 * Status:   Implemented (M04)
 * Owner:    development/authentication-engineer
 *
 * Coverage
 *   - 401 for a missing session
 *   - 401 for invalid / revoked / expired sessions (the resolver's contract)
 *   - 401 for a disabled account (resolver returns failure and clears cookies)
 *   - 401 for a malformed principal, even when the resolver claims success
 *   - 503 when the resolver itself fails; never a half-authenticated request
 *   - the verified principal is attached, frozen, and narrowed by
 *     requireRequestAuth
 *   - role changes are reflected on the very next request (no caching)
 *   - client-supplied role/user id in body, query, or headers is ignored
 *   - Better Auth Set-Cookie headers are forwarded, never dropped
 *   - the error envelope carries a request id and is not cacheable
 *
 * These are unit tests: no database, no port, no Better Auth instance.
 * Session revocation/expiry *inside Better Auth* is not simulated here; the
 * resolver returns the same transport-safe failure that `getPrincipal`
 * produces for those cases.
 *
 * Rules: AGENTS.md §13.1, §13.2; AC-AUTHZ-001, AC-AUTHZ-010, AC-AUTHZ-011
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  authenticate,
  isUserRole,
  requireRequestAuth,
  USER_ROLES,
} from "../../src/http/middleware/authenticate.middleware.ts";
import type {
  AuthOutcome,
  Principal,
} from "../../src/modules/auth/auth.types.ts";
import {
  createRequest,
  createResponse,
  invoke,
  readErrorEnvelope,
  type RequestOptions,
} from "../helpers/http-doubles.ts";

const PASSENGER: Principal = {
  userId: "user-passenger",
  email: "passenger@example.test",
  name: "Test Passenger",
  role: "PASSENGER",
};

const ADMIN: Principal = {
  userId: "user-admin",
  email: "admin@example.test",
  name: "Test Admin",
  role: "ADMIN",
};

function allow(principal: Principal): AuthOutcome<Principal> {
  return { ok: true, value: principal, cookies: [] };
}

function deny(overrides: Partial<Extract<AuthOutcome<Principal>, { ok: false }>> = {}): AuthOutcome<Principal> {
  return {
    ok: false,
    status: 401,
    code: "UNAUTHENTICATED",
    message: "Authentication required.",
    cookies: [],
    ...overrides,
  };
}

async function run(
  resolver: () => Promise<AuthOutcome<Principal>>,
  options: RequestOptions = {},
) {
  const handler = authenticate({ resolvePrincipal: resolver });
  const req = createRequest(options);
  const { res, state } = createResponse();
  const result = await invoke(handler, req, res);

  return { req, res, state, result };
}

describe("authenticate()", () => {
  it("returns 401 when there is no session", async () => {
    const { req, state, result } = await run(async () => deny());

    assert.equal(result.nextCalled, false);
    assert.equal(state.statusCode, 401);

    const envelope = readErrorEnvelope(state.body);
    assert.equal(envelope.code, "UNAUTHENTICATED");
    assert.match(envelope.message, /authentication required/i);
    assert.equal(req.auth, undefined);
  });

  it("returns 401 for an invalid, revoked, or expired session", async () => {
    // All three collapse to the same resolver outcome by design: the caller is
    // told nothing about why the session is no longer usable.
    for (const reason of ["invalid", "revoked", "expired"]) {
      const { state, result } = await run(async () => deny());

      assert.equal(result.nextCalled, false, reason);
      assert.equal(state.statusCode, 401, reason);
      assert.equal(readErrorEnvelope(state.body).code, "UNAUTHENTICATED", reason);
    }
  });

  it("returns 401 for a disabled account and forwards the cookie clear", async () => {
    const { state, result } = await run(async () =>
      deny({
        cookies: ["railconnect.session_token=; Max-Age=0; Path=/; HttpOnly"],
      }),
    );

    assert.equal(result.nextCalled, false);
    assert.equal(state.statusCode, 401);
    assert.equal(state.cookies.length, 1);
    assert.match(state.cookies[0] ?? "", /Max-Age=0/);
  });

  it("attaches a frozen, verified principal and calls next()", async () => {
    const { req, state, result } = await run(async () => allow(PASSENGER));

    assert.equal(result.nextCalled, true);
    assert.equal(state.statusCode, 200);
    assert.deepEqual(req.auth, PASSENGER);
    assert.equal(Object.isFrozen(req.auth), true);
    assert.equal(requireRequestAuth(req).userId, PASSENGER.userId);
  });

  it("ignores a client-supplied role, user id, or session claim", async () => {
    const { req } = await run(async () => allow(PASSENGER), {
      method: "POST",
      headers: {
        "x-role": "ADMIN",
        "x-user-id": "user-admin",
        cookie: "railconnect.session_token=forged",
      },
      body: { role: "ADMIN", userId: "user-admin" },
      query: { role: "ADMIN", userId: "user-admin" },
    });

    assert.equal(req.auth?.role, "PASSENGER");
    assert.equal(req.auth?.userId, "user-passenger");
  });

  it("re-reads the role on every request, so a role change applies immediately", async () => {
    let currentRole: Principal = PASSENGER;
    const handler = authenticate({
      resolvePrincipal: async () => allow(currentRole),
    });

    const first = createRequest();
    const firstRes = createResponse();
    await invoke(handler, first, firstRes.res);
    assert.equal(first.auth?.role, "PASSENGER");

    // An administrator changes the role between requests.
    currentRole = ADMIN;

    const second = createRequest();
    const secondRes = createResponse();
    await invoke(handler, second, secondRes.res);
    assert.equal(second.auth?.role, "ADMIN");

    // The earlier request's principal is untouched.
    assert.equal(first.auth?.role, "PASSENGER");
  });

  it("rejects a malformed principal even when the resolver reports success", async () => {
    const malformed = {
      ok: true,
      value: { ...PASSENGER, role: "SUPERUSER" },
      cookies: [],
    } as unknown as AuthOutcome<Principal>;

    const { req, state, result } = await run(async () => malformed);

    assert.equal(result.nextCalled, false);
    assert.equal(state.statusCode, 401);
    assert.equal(req.auth, undefined);
  });

  it("rejects a principal with an empty user id", async () => {
    const malformed = {
      ok: true,
      value: { ...PASSENGER, userId: "" },
      cookies: [],
    } as unknown as AuthOutcome<Principal>;

    const { state, result } = await run(async () => malformed);

    assert.equal(result.nextCalled, false);
    assert.equal(state.statusCode, 401);
  });

  it("returns 503 when session verification fails, not a 401 or a pass-through", async () => {
    const { req, state, result } = await run(async () => {
      throw new Error("database down");
    });

    assert.equal(result.nextCalled, false);
    assert.equal(state.statusCode, 503);
    assert.equal(readErrorEnvelope(state.body).code, "DEPENDENCY_UNAVAILABLE");
    assert.equal(req.auth, undefined);
  });

  it("forwards a refreshed session cookie on success", async () => {
    const { state } = await run(async () => ({
      ok: true,
      value: PASSENGER,
      cookies: ["railconnect.session_token=refreshed; Path=/; HttpOnly"],
    }));

    assert.equal(state.cookies.length, 1);
    assert.match(state.cookies[0] ?? "", /refreshed/);
  });

  it("returns a correlated, non-cacheable error envelope", async () => {
    const { state } = await run(async () => deny(), {
      headers: { "x-request-id": "req-123" },
    });

    const envelope = readErrorEnvelope(state.body);

    assert.equal(envelope.requestId, "req-123");
    assert.equal(state.headers["x-request-id"], "req-123");
    assert.equal(state.headers["cache-control"], "no-store");
  });

  it("replaces an unsafe request id instead of echoing it", async () => {
    const { state } = await run(async () => deny(), {
      headers: { "x-request-id": "not a safe id" },
    });

    const envelope = readErrorEnvelope(state.body);

    assert.notEqual(envelope.requestId, "not a safe id");
    assert.match(envelope.requestId, /^[A-Za-z0-9._-]+$/);
  });
});

describe("requireRequestAuth()", () => {
  it("throws on a route that never authenticated", () => {
    assert.throws(
      () => requireRequestAuth(createRequest()),
      /without authenticate\(\)/,
    );
  });
});

describe("role helpers", () => {
  it("accepts exactly the three documented roles", () => {
    assert.deepEqual([...USER_ROLES], ["PASSENGER", "OPERATOR", "ADMIN"]);
    assert.equal(isUserRole("PASSENGER"), true);
    assert.equal(isUserRole("OPERATOR"), true);
    assert.equal(isUserRole("ADMIN"), true);
  });

  it("rejects unknown, empty, and non-string roles", () => {
    for (const value of ["SUPERUSER", "admin", "", null, undefined, 1, {}]) {
      assert.equal(isUserRole(value), false, String(value));
    }
  });
});
