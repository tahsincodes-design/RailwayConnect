/**
 * authorize.middleware.test.ts — Role and ownership guard tests
 *
 * Layer:    test
 * Module:   platform (src/http/middleware/authorize.middleware.ts)
 * Status:   Implemented (M04)
 * Owner:    development/authentication-engineer
 *
 * Coverage
 *   - 401 when unauthenticated (guard used without authenticate)
 *   - 403 for insufficient role, including ADMIN on an operator-only route
 *     (no implicit role hierarchy)
 *   - deny-by-default for unknown role values
 *   - construction-time rejection of an empty or unknown allowlist
 *   - 404 (not 403) for a foreign or missing resource
 *   - 503 when the ownership lookup fails
 *   - administrator bypass is opt-in per route, never global
 *   - isOwnedBy is a pure predicate with no false positives
 *
 * Rules: AGENTS.md §13.1, §13.2; SEC-006, SEC-007, SEC-008;
 *        AC-AUTHZ-005, AC-AUTHZ-007, AC-AUTHZ-010
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Request } from "express";

import {
  isOwnedBy,
  requireAuthenticated,
  requireOwnership,
  requireRoles,
} from "../../src/http/middleware/authorize.middleware.ts";
import type { RequestAuth } from "../../src/http/middleware/authenticate.middleware.ts";
import type { UserRole } from "../../src/modules/auth/auth.types.ts";
import {
  createRequest,
  createResponse,
  invoke,
  readErrorEnvelope,
} from "../helpers/http-doubles.ts";

function authenticatedRequest(auth: RequestAuth): Request {
  const req = createRequest();
  req.auth = auth;
  return req;
}

const passenger: RequestAuth = {
  userId: "user-passenger",
  email: "passenger@example.test",
  name: "Test Passenger",
  role: "PASSENGER",
};

const operator: RequestAuth = {
  userId: "user-operator",
  email: "operator@example.test",
  name: "Test Operator",
  role: "OPERATOR",
};

const admin: RequestAuth = {
  userId: "user-admin",
  email: "admin@example.test",
  name: "Test Admin",
  role: "ADMIN",
};

describe("requireAuthenticated()", () => {
  it("returns 401 without a principal", async () => {
    const { res, state } = createResponse();
    const result = await invoke(requireAuthenticated(), createRequest(), res);

    assert.equal(result.nextCalled, false);
    assert.equal(state.statusCode, 401);
    assert.equal(readErrorEnvelope(state.body).code, "UNAUTHENTICATED");
  });

  it("allows any verified role", async () => {
    for (const auth of [passenger, operator, admin]) {
      const { res } = createResponse();
      const result = await invoke(
        requireAuthenticated(),
        authenticatedRequest(auth),
        res,
      );

      assert.equal(result.nextCalled, true, auth.role);
    }
  });
});

describe("requireRoles()", () => {
  it("refuses to build an empty allowlist", () => {
    assert.throws(() => requireRoles(), /at least one role/);
  });

  it("refuses to build an allowlist containing an unknown role", () => {
    assert.throws(
      () => requireRoles("ROOT" as UserRole),
      /unknown role/,
    );
  });

  it("returns 401 rather than 403 when unauthenticated", async () => {
    const { res, state } = createResponse();
    const result = await invoke(requireRoles("ADMIN"), createRequest(), res);

    assert.equal(result.nextCalled, false);
    assert.equal(state.statusCode, 401);
  });

  it("returns 403 when the role is not on the allowlist", async () => {
    const { res, state } = createResponse();
    const result = await invoke(
      requireRoles("OPERATOR", "ADMIN"),
      authenticatedRequest(passenger),
      res,
    );

    assert.equal(result.nextCalled, false);
    assert.equal(state.statusCode, 403);
    assert.equal(readErrorEnvelope(state.body).code, "FORBIDDEN");
  });

  it("does not imply ADMIN from OPERATOR", async () => {
    const { res, state } = createResponse();
    const result = await invoke(
      requireRoles("ADMIN"),
      authenticatedRequest(operator),
      res,
    );

    assert.equal(result.nextCalled, false);
    assert.equal(state.statusCode, 403);
  });

  it("does not imply ADMIN on an operator-only route", async () => {
    const { res, state } = createResponse();
    const result = await invoke(
      requireRoles("OPERATOR"),
      authenticatedRequest(admin),
      res,
    );

    assert.equal(result.nextCalled, false);
    assert.equal(state.statusCode, 403);
  });

  it("admits an explicitly listed role", async () => {
    const { res } = createResponse();
    const result = await invoke(
      requireRoles("OPERATOR", "ADMIN"),
      authenticatedRequest(admin),
      res,
    );

    assert.equal(result.nextCalled, true);
  });

  it("denies an unknown runtime role even if the allowlist is wide", async () => {
    const forged = { ...passenger, role: "SUPERUSER" } as unknown as RequestAuth;
    const { res, state } = createResponse();
    const result = await invoke(
      requireRoles("PASSENGER", "OPERATOR", "ADMIN"),
      authenticatedRequest(forged),
      res,
    );

    assert.equal(result.nextCalled, false);
    assert.equal(state.statusCode, 403);
  });
});

describe("requireOwnership()", () => {
  const ownedByPassenger = () =>
    requireOwnership({ resolveOwnerUserId: () => passenger.userId });

  it("returns 401 when unauthenticated", async () => {
    const { res, state } = createResponse();
    const result = await invoke(ownedByPassenger(), createRequest(), res);

    assert.equal(result.nextCalled, false);
    assert.equal(state.statusCode, 401);
  });

  it("allows the owner", async () => {
    const { res } = createResponse();
    const result = await invoke(
      ownedByPassenger(),
      authenticatedRequest(passenger),
      res,
    );

    assert.equal(result.nextCalled, true);
  });

  it("returns 404 for another passenger's resource, never 403", async () => {
    const { res, state } = createResponse();
    const result = await invoke(
      ownedByPassenger(),
      authenticatedRequest({ ...passenger, userId: "user-other" }),
      res,
    );

    assert.equal(result.nextCalled, false);
    assert.equal(state.statusCode, 404);
    assert.equal(readErrorEnvelope(state.body).code, "NOT_FOUND");
  });

  it("returns 404 when the resource does not exist", async () => {
    for (const ownerUserId of [null, undefined, ""]) {
      const { res, state } = createResponse();
      const result = await invoke(
        requireOwnership({ resolveOwnerUserId: () => ownerUserId }),
        authenticatedRequest(passenger),
        res,
      );

      assert.equal(result.nextCalled, false, String(ownerUserId));
      assert.equal(state.statusCode, 404, String(ownerUserId));
    }
  });

  it("supports an asynchronous ownership lookup", async () => {
    const { res } = createResponse();
    const result = await invoke(
      requireOwnership({
        resolveOwnerUserId: async () => passenger.userId,
      }),
      authenticatedRequest(passenger),
      res,
    );

    assert.equal(result.nextCalled, true);
  });

  it("returns 503 when the ownership lookup fails", async () => {
    const { res, state } = createResponse();
    const result = await invoke(
      requireOwnership({
        resolveOwnerUserId: async () => {
          throw new Error("database down");
        },
      }),
      authenticatedRequest(passenger),
      res,
    );

    assert.equal(result.nextCalled, false);
    assert.equal(state.statusCode, 503);
    assert.equal(readErrorEnvelope(state.body).code, "DEPENDENCY_UNAVAILABLE");
  });

  it("grants no bypass by default", async () => {
    const { res, state } = createResponse();
    const result = await invoke(
      ownedByPassenger(),
      authenticatedRequest(admin),
      res,
    );

    assert.equal(result.nextCalled, false);
    assert.equal(state.statusCode, 404);
  });

  it("grants the opt-in administrative bypass", async () => {
    const guard = requireOwnership({
      resolveOwnerUserId: () => passenger.userId,
      administrativeRoles: ["ADMIN"],
    });

    const adminRes = createResponse();
    const adminResult = await invoke(guard, authenticatedRequest(admin), adminRes.res);
    assert.equal(adminResult.nextCalled, true);

    // The bypass is exactly the listed role: an operator still gets 404.
    const operatorRes = createResponse();
    const operatorResult = await invoke(
      guard,
      authenticatedRequest(operator),
      operatorRes.res,
    );
    assert.equal(operatorResult.nextCalled, false);
    assert.equal(operatorRes.state.statusCode, 404);
  });

  it("rejects an administrative bypass naming an unknown role", () => {
    assert.throws(
      () =>
        requireOwnership({
          resolveOwnerUserId: () => null,
          administrativeRoles: ["ROOT" as UserRole],
        }),
      /unknown role/,
    );
  });
});

describe("isOwnedBy()", () => {
  it("matches only the exact owner", () => {
    assert.equal(isOwnedBy(passenger, passenger.userId), true);
    assert.equal(isOwnedBy(passenger, "user-other"), false);
    assert.equal(isOwnedBy(passenger, ""), false);
    assert.equal(isOwnedBy(passenger, null), false);
    assert.equal(isOwnedBy(undefined, passenger.userId), false);
  });
});
