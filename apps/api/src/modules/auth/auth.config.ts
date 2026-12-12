/**
 * auth.config.ts — Auth module — Better Auth configuration
 *
 * Layer:    configuration
 * Module:   auth
 * Status:   Implemented (M04 — email/password authentication foundation)
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   Build the single Better Auth authority for the API process:
 *     - email/password only (no social providers, no plugins)
 *     - Better Auth's default password hashing (no custom crypto)
 *     - PostgreSQL-backed sessions through the existing pg Pool
 *     - UUID identifiers matching the applied 0001_auth_foundation migration
 *     - HttpOnly, SameSite=Lax cookies, Secure in production
 *     - an explicit trusted-origin allowlist
 *
 * The database trigger in 0001_auth_foundation.sql creates a PASSENGER/ACTIVE
 * profile for every new auth user and rejects role/status changes made outside
 * the audited administrative path. The hooks below are defense-in-depth only;
 * they are not a substitute for the database guard.
 *
 * Depends on
 *   apps/api/src/config/db.ts (existing pg Pool)
 *   better-auth@1.7.30
 *
 * Must not
 *   - add `role` to Better Auth's user model or additionalFields
 *   - use a default or placeholder secret
 *   - log a secret, a cookie, a token, or a password
 *   - use a wildcard origin together with credentials
 *
 * Rules: SEC-002, SEC-003, SEC-008, SEC-011, SEC-013, SEC-019
 * Contract: docs/10-api/README.md §1.8, docs/13-security/README.md §2
 * Registry: docs/10-api/endpoint-registry.md
 */

import "dotenv/config";

import { betterAuth } from "better-auth";

import pool from "../../config/db.ts";

const AUTH_BASE_PATH = "/api/v1/auth";
const MINIMUM_SECRET_LENGTH = 32;
const SESSION_EXPIRES_IN_SECONDS = 60 * 60 * 24 * 7;
const SESSION_UPDATE_AGE_SECONDS = 60 * 60 * 24;
const SIGN_UP_RATE_LIMIT = { window: 60 * 60, max: 5 };
const SIGN_IN_RATE_LIMIT = { window: 60 * 15, max: 10 };

function requireAuthSecret(): string {
  const secret = process.env.BETTER_AUTH_SECRET?.trim();

  if (!secret) {
    throw new Error(
      "BETTER_AUTH_SECRET is missing. Set it in apps/api/.env; never commit it.",
    );
  }

  if (secret.length < MINIMUM_SECRET_LENGTH) {
    throw new Error(
      `BETTER_AUTH_SECRET must be at least ${MINIMUM_SECRET_LENGTH} characters.`,
    );
  }

  return secret;
}

/** Treats an empty or whitespace-only variable as absent. */
function firstNonEmpty(...values: (string | undefined)[]): string | undefined {
  for (const value of values) {
    const trimmed = value?.trim();

    if (trimmed) {
      return trimmed;
    }
  }

  return undefined;
}

function readPort(): number {
  const raw = firstNonEmpty(process.env.PORT, process.env.API_PORT) ?? "9000";
  const port = Number(raw);

  if (!Number.isInteger(port) || port <= 0) {
    throw new Error("PORT or API_PORT must be a positive integer.");
  }

  return port;
}

function parseAbsoluteOrigin(value: string, variableName: string): string {
  try {
    const parsed = new URL(value);

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("unsupported protocol");
    }

    return parsed.origin;
  } catch {
    // Never echo the value: it may contain a credential or internal host.
    throw new Error(`${variableName} must contain an absolute http(s) URL.`);
  }
}

function splitList(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function readConfiguredOrigin(value: string, variableName: string): string {
  const origin = parseAbsoluteOrigin(value, variableName);

  if (origin === "null") {
    throw new Error(`${variableName} must be an absolute http(s) URL.`);
  }

  return origin;
}

const authBaseURL = parseAbsoluteOrigin(
  firstNonEmpty(process.env.BETTER_AUTH_URL, process.env.API_BASE_URL) ??
    `http://localhost:${readPort()}`,
  "BETTER_AUTH_URL/API_BASE_URL",
);

const isProduction = process.env.NODE_ENV === "production";

const trustedOriginSet = new Set<string>([authBaseURL]);

for (const value of splitList(process.env.BETTER_AUTH_TRUSTED_ORIGINS)) {
  trustedOriginSet.add(
    readConfiguredOrigin(value, "BETTER_AUTH_TRUSTED_ORIGINS"),
  );
}

for (const value of splitList(process.env.CORS_ALLOWED_ORIGINS)) {
  trustedOriginSet.add(readConfiguredOrigin(value, "CORS_ALLOWED_ORIGINS"));
}

for (const value of splitList(process.env.WEB_ORIGIN)) {
  trustedOriginSet.add(readConfiguredOrigin(value, "WEB_ORIGIN"));
}

for (const value of splitList(process.env.FRONTEND_URL)) {
  trustedOriginSet.add(readConfiguredOrigin(value, "FRONTEND_URL"));
}

// Local development needs the web app origin. Production must configure its
// own allowlist explicitly; it never receives an implicit localhost entry.
if (!isProduction && trustedOriginSet.size === 1) {
  trustedOriginSet.add("http://localhost:3000");
}

export const authTrustedOrigins: readonly string[] = [
  ...trustedOriginSet,
];

export const authBasePath = AUTH_BASE_PATH;
export const authBaseUrl = authBaseURL;

export const auth = betterAuth({
  appName: process.env.APP_NAME?.trim() || "RailConnect",
  baseURL: authBaseURL,
  basePath: AUTH_BASE_PATH,
  secret: requireAuthSecret(),

  // The existing pg Pool is a supported PostgreSQL database for Better Auth's
  // Kysely adapter. Sessions are stored in public.session, not in the browser.
  database: pool,

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
    autoSignIn: true,
    // No custom hash/verify: Better Auth's supported algorithm is mandatory.
  },

  session: {
    expiresIn: SESSION_EXPIRES_IN_SECONDS,
    updateAge: SESSION_UPDATE_AGE_SECONDS,
    // Always read the authoritative session row; do not turn the cookie into a
    // second, revocable-only-at-expiry authority.
    cookieCache: { enabled: false },
  },

  advanced: {
    // The applied migration stores UUID primary keys with gen_random_uuid().
    // Without this, Better Auth writes text ids that PostgreSQL rejects.
    database: { generateId: "uuid" },
    cookiePrefix: "railconnect",
    useSecureCookies: isProduction,
    defaultCookieAttributes: {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
    },
  },

  trustedOrigins: [...authTrustedOrigins],

  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: {
      "/sign-up/email": SIGN_UP_RATE_LIMIT,
      "/sign-in/email": SIGN_IN_RATE_LIMIT,
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // The public API rejects `role`/`status` with a strict schema. This
          // hook makes sure a direct call to the native Better Auth endpoint
          // cannot smuggle either field into the user insert.
          const data = { ...user };
          delete (data as Record<string, unknown>).role;
          delete (data as Record<string, unknown>).status;
          return { data };
        },
      },
      update: {
        before: async (user) => {
          const data = { ...user };
          delete (data as Record<string, unknown>).role;
          delete (data as Record<string, unknown>).status;
          return { data };
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const result = await pool.query<{ status: string }>(
            `SELECT status
               FROM public.user_profiles
              WHERE user_id = $1`,
            [session.userId],
          );

          // A missing profile is an invariant violation. Let the request fail
          // closed at the session/principal check rather than inventing one.
          const profile = result.rows[0];

          if (!profile) {
            return true;
          }

          return profile.status !== "DISABLED";
        },
      },
    },
  },
});
