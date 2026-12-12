/**
 * auth-chain.test.ts — End-to-end middleware chain over real HTTP
 *
 * Layer:    test
 * Module:   platform (authenticate + authorize middleware composition)
 * Status:   Implemented (M04)
 * Owner:    development/authentication-engineer
 *
 * Coverage
 *   - a real Express app, a real socket, and real `fetch` requests
 *   - authentication before authorization; 401 precedes 403
 *   - role enforcement across the three roles
 *   - escalation attempts through a header or body are ignored
 *   - a role change is visible on the very next request
 *   - ownership: own resource 200, foreign resource 404, admin bypass opt-in
 *   - the request id round-trips into the error envelope
 *
 * The session resolver is injected: Better Auth itself needs a migrated
 * PostgreSQL instance, and this suite deliberately runs without one. What is
 * verified here is the middleware chain, not Better Auth's session table.
 *
 * Rules: AGENTS.md §13.1, §13.2; SEC-006, SEC-007, SEC-008;
 *        AC-AUTHZ-001, AC-AUTHZ-002, AC-AUTHZ-005, AC-AUTHZ-010, AC-AUTHZ-012
 */

import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";

import express, { type Request, type Response as ExpressResponse } from "express";

import {
  authenticate,
  requireRequestAuth,
} from "../../src/http/middleware/authenticate.middleware.ts";
import { requireRoles, requireOwnership } from "../../src/http/middleware/authorize.middleware.ts";
import type {
  AuthOutcome,
  Principal,
} from "../../src/modules/auth/auth.types.ts";

const passenger: Principal = {
  userId: "user-passenger",
  email: "passenger@example.test",
  name: "Test Passenger",
  role: "PASSENGER",
};

const operator: Principal = {
  userId: "user-operator",
  email: "operator@example.test",
  name: "Test Operator",
  role: "OPERATOR",
};

const admin: Principal = {
  userId: "user-admin",
  email: "admin@example.test",
  name: "Test Admin",
  role: "ADMIN",
};

/** Stands in for Better Auth's session store. Mutated by the role-change test. */
const sessions = new Map<string, Principal>([
  ["sess-passenger", passenger],
  ["sess-operator", operator],
  ["sess-admin", admin],
]);

/** Stands in for a booking's owning user id. */
const bookingOwners = new Map<string, string>([
  ["bkg-own", passenger.userId],
  ["bkg-other", "user-someone-else"],
]);

const SESSION_COOKIE = /(?:^|;\s*)session=([^;]+)/;

async function resolvePrincipal(req: Request): Promise<AuthOutcome<Principal>> {
  const cookie = req.get("cookie") ?? "";
  const match = SESSION_COOKIE.exec(cookie);
  const principal = match?.[1] ? sessions.get(match[1]) : undefined;

  if (!principal) {
    return {
      ok: false,
      status: 401,
      code: "UNAUTHENTICATED",
      message: "Authentication required.",
      cookies: [],
    };
  }

  return { ok: true, value: principal, cookies: [] };
}

const app = express();

app.use(express.json());

function currentUser(req: Request, res: ExpressResponse): void {
  const auth = requireRequestAuth(req);
  res.status(200).json({ data: { userId: auth.userId, role: auth.role } });
}

const meGuard = [
  authenticate({ resolvePrincipal }),
  requireRoles("PASSENGER", "OPERATOR", "ADMIN"),
];

app.get("/api/v1/me", meGuard, currentUser);
app.post("/api/v1/me", meGuard, currentUser);

app.get(
  "/api/v1/admin/ping",
  authenticate({ resolvePrincipal }),
  requireRoles("ADMIN"),
  (req, res) => {
    res.status(200).json({ data: { ok: true, role: requireRequestAuth(req).role } });
  },
);

app.get(
  "/api/v1/bookings/:id",
  authenticate({ resolvePrincipal }),
  requireOwnership({
    resolveOwnerUserId: (req) =>
      bookingOwners.get(String(req.params.id ?? "")) ?? null,
    administrativeRoles: ["ADMIN"],
  }),
  (req, res) => {
    res.status(200).json({ data: { id: req.params.id } });
  },
);

let server: Server;
let baseUrl = "";

before(async () => {
  server = app.listen(0);
  await new Promise<void>((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  const address = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve) => {
    server.close(() => resolve());
  });
});

function get(path: string, headers: Record<string, string> = {}) {
  return fetch(`${baseUrl}${path}`, { headers });
}

async function readError(response: Response): Promise<{
  code: string;
  message: string;
  requestId: string;
}> {
  const body = (await response.json()) as { error: unknown };
  return body.error as { code: string; message: string; requestId: string };
}

describe("authentication over HTTP", () => {
  it("returns 401 without a session", async () => {
    const response = await get("/api/v1/me");

    assert.equal(response.status, 401);
    assert.equal((await readError(response)).code, "UNAUTHENTICATED");
    assert.equal(response.headers.get("cache-control"), "no-store");
  });

  it("returns 401 for a forged or revoked session", async () => {
    const response = await get("/api/v1/me", { cookie: "session=forged" });

    assert.equal(response.status, 401);
  });

  it("returns 200 and the verified role for a live session", async () => {
    const response = await get("/api/v1/me", { cookie: "session=sess-passenger" });
    const body = (await response.json()) as { data: { userId: string; role: string } };

    assert.equal(response.status, 200);
    assert.deepEqual(body.data, {
      userId: passenger.userId,
      role: "PASSENGER",
    });
  });

  it("ignores a client-supplied role header or body field", async () => {
    const response = await fetch(`${baseUrl}/api/v1/me`, {
      method: "POST",
      headers: {
        cookie: "session=sess-passenger",
        "x-role": "ADMIN",
        "x-user-id": "user-admin",
        "content-type": "application/json",
      },
      body: JSON.stringify({ role: "ADMIN", userId: "user-admin" }),
    });
    const body = (await response.json()) as { data: { role: string } };

    assert.equal(response.status, 200);
    assert.equal(body.data.role, "PASSENGER");
  });

  it("applies a role change on the next request", async () => {
    sessions.set("sess-mutable", passenger);

    const before_ = await get("/api/v1/admin/ping", { cookie: "session=sess-mutable" });
    assert.equal(before_.status, 403);

    sessions.set("sess-mutable", admin);

    const after_ = await get("/api/v1/admin/ping", { cookie: "session=sess-mutable" });
    assert.equal(after_.status, 200);

    sessions.delete("sess-mutable");
  });
});

describe("role enforcement over HTTP", () => {
  it("returns 403 for a passenger on an administrator route", async () => {
    const response = await get("/api/v1/admin/ping", {
      cookie: "session=sess-passenger",
    });

    assert.equal(response.status, 403);
    assert.equal((await readError(response)).code, "FORBIDDEN");
  });

  it("returns 403 for an operator on an administrator route", async () => {
    const response = await get("/api/v1/admin/ping", {
      cookie: "session=sess-operator",
    });

    assert.equal(response.status, 403);
  });

  it("returns 200 for an administrator", async () => {
    const response = await get("/api/v1/admin/ping", {
      cookie: "session=sess-admin",
    });

    assert.equal(response.status, 200);
  });
});

describe("ownership over HTTP", () => {
  it("returns 200 for the owner", async () => {
    const response = await get("/api/v1/bookings/bkg-own", {
      cookie: "session=sess-passenger",
    });

    assert.equal(response.status, 200);
  });

  it("returns 404 for another passenger's booking", async () => {
    const response = await get("/api/v1/bookings/bkg-other", {
      cookie: "session=sess-passenger",
    });

    assert.equal(response.status, 404);
    assert.equal((await readError(response)).code, "NOT_FOUND");
  });

  it("returns 404 for an unknown booking", async () => {
    const response = await get("/api/v1/bookings/bkg-missing", {
      cookie: "session=sess-passenger",
    });

    assert.equal(response.status, 404);
  });

  it("admits an administrator only because the route opted in", async () => {
    const response = await get("/api/v1/bookings/bkg-other", {
      cookie: "session=sess-admin",
    });

    assert.equal(response.status, 200);
  });
});

describe("request correlation", () => {
  it("echoes a safe inbound request id", async () => {
    const response = await get("/api/v1/me", {
      "x-request-id": "req-abc-123",
    });

    assert.equal(response.headers.get("x-request-id"), "req-abc-123");
    assert.equal((await readError(response)).requestId, "req-abc-123");
  });
});
