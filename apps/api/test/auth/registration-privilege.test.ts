/**
 * registration-privilege.test.ts — Registration cannot self-assign a role
 *
 * Layer:    test
 * Module:   auth (src/modules/auth/auth.validation.ts)
 * Status:   Implemented (role-protection milestone)
 * Owner:    development/authentication-engineer
 *
 * Coverage
 *   - POST /auth/register body rejects `role` and `status` as unknown fields
 *   - the strict schema rejects every privilege-like extra field, not just the
 *     two documented ones
 *   - a canonical body still parses and yields only name/email/password
 *   - the login schema is equally strict
 *
 * This proves the API boundary refuses a privilege escalation attempt before
 * Better Auth or the database is reached. The database trigger in
 * 0001_auth_foundation.sql is the final backstop.
 *
 * Rules: SEC-005, SEC-008, BR-014; AC-AUTHZ-004
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  loginSchema,
  registerSchema,
} from "../../src/modules/auth/auth.validation.ts";

const VALID_BODY = {
  name: "Test Passenger",
  email: "passenger@example.test",
  password: "correct horse battery staple",
};

describe("registerSchema", () => {
  it("accepts a canonical passenger registration body", () => {
    const parsed = registerSchema.parse(VALID_BODY);

    assert.deepEqual(Object.keys(parsed).sort(), ["email", "name", "password"]);
    assert.equal(parsed.email, "passenger@example.test");
  });

  it("rejects a client-supplied role", () => {
    for (const role of ["ADMIN", "OPERATOR", "PASSENGER"]) {
      const result = registerSchema.safeParse({ ...VALID_BODY, role });

      assert.equal(result.success, false, role);
    }
  });

  it("rejects a client-supplied status", () => {
    const result = registerSchema.safeParse({
      ...VALID_BODY,
      status: "ACTIVE",
    });

    assert.equal(result.success, false);
  });

  it("rejects arbitrary privilege-like fields", () => {
    for (const field of ["isAdmin", "permissions", "userId", "emailVerified"]) {
      const result = registerSchema.safeParse({
        ...VALID_BODY,
        [field]: true,
      });

      assert.equal(result.success, false, field);
    }
  });

  it("still rejects an invalid email and a short password", () => {
    assert.equal(
      registerSchema.safeParse({ ...VALID_BODY, email: "not-an-email" }).success,
      false,
    );
    assert.equal(
      registerSchema.safeParse({ ...VALID_BODY, password: "short" }).success,
      false,
    );
  });
});

describe("loginSchema", () => {
  it("rejects a client-supplied role", () => {
    const result = loginSchema.safeParse({
      email: VALID_BODY.email,
      password: VALID_BODY.password,
      role: "ADMIN",
    });

    assert.equal(result.success, false);
  });

  it("accepts the documented login body", () => {
    const result = loginSchema.safeParse({
      email: VALID_BODY.email,
      password: VALID_BODY.password,
    });

    assert.equal(result.success, true);
  });
});
