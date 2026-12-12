/**
 * auth.service.ts — Auth module — SERVICE
 *
 * Layer:    service
 * Module:   auth
 * Status:   Implemented (M04 — email/password authentication foundation)
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   Registration, login, logout, and session resolution. Every operation is
 *   delegated to Better Auth's own handler through an internal subrequest, so
 *   there is one password implementation, one CSRF origin check, one rate
 *   limiter, and one cookie writer. This layer only adds:
 *     - strict input already validated by the caller
 *     - the authoritative role/status read from public.user_profiles
 *     - a safe result type that never carries a token or password hash
 *
 * HTTP surface
 *   POST /auth/register | public        | API-AUTH-01
 *   POST /auth/login    | public        | API-AUTH-02
 *   POST /auth/logout   | authenticated | API-AUTH-03
 *   GET  /auth/session  | authenticated | API-AUTH-04
 *
 * Must not
 *   - implement custom password hashing (SEC-013)
 *   - accept a role, status, or ownership claim from the client (SEC-008)
 *   - log a token, cookie, or credential (SEC-019)
 *   - return a Better Auth token in a response body
 *
 * Rules: BR-AUTH-001, BR-AUTH-002, BR-AUTH-008, SEC-008, SEC-011, SEC-013
 * Contract: docs/10-api/README.md §3 (API-AUTH-01..04)
 * Registry: docs/10-api/endpoint-registry.md
 */

import {
  auth,
  authBasePath,
  authBaseUrl,
} from "./auth.config.ts";
import {
  deleteSessionByToken,
  findUserProfile,
} from "./auth.repository.ts";
import type {
  AuthOutcome,
  Principal,
  SafeUser,
} from "./auth.types.ts";
import type { LoginInput, RegisterInput } from "./auth.validation.ts";

type AuthMode = "register" | "login" | "logout" | "session";

type InternalUser = {
  id: string;
  name: string;
  email: string;
};

type InternalSession = {
  userId: string;
  token: string | null;
};

type MappedFailure = {
  status: number;
  code: string;
  message: string;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  return value as Record<string, unknown>;
}

function readString(
  record: Record<string, unknown> | null,
  key: string,
): string | null {
  const value = record?.[key];
  return typeof value === "string" && value.length > 0 ? value : null;
}

function readUser(payload: unknown): InternalUser | null {
  const record = asRecord(payload);
  const user = asRecord(record?.user);

  if (!user) {
    return null;
  }

  const id = readString(user, "id");
  const name = readString(user, "name");
  const email = readString(user, "email");

  if (!id || !name || !email) {
    return null;
  }

  return { id, name, email };
}

function readSession(payload: unknown): InternalSession | null {
  const record = asRecord(payload);
  const session = asRecord(record?.session);

  if (!session) {
    return null;
  }

  const userId = readString(session, "userId");

  if (!userId) {
    return null;
  }

  return {
    userId,
    token: readString(session, "token"),
  };
}

function readCookies(response: Response): string[] {
  if (typeof response.headers.getSetCookie === "function") {
    return response.headers.getSetCookie();
  }

  const single = response.headers.get("set-cookie");
  return single ? [single] : [];
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

/**
 * Runs Better Auth's own endpoint in-process. The incoming Origin and Cookie
 * headers are preserved, so its CSRF/origin and rate-limit middleware behave
 * exactly as they do for the native endpoint.
 */
async function callAuth(
  path: string,
  options: {
    method: "GET" | "POST";
    headers: Headers;
    body?: unknown;
  },
): Promise<Response> {
  const url = new URL(`${authBasePath}${path}`, authBaseUrl);
  const headers = new Headers(options.headers);

  // These belong to the outer request; the subrequest has a new body/stream.
  headers.delete("content-length");
  headers.delete("transfer-encoding");
  headers.delete("host");

  let body: string | undefined;

  if (options.body !== undefined) {
    headers.set("content-type", "application/json");
    body = JSON.stringify(options.body);
  } else {
    headers.delete("content-type");
  }

  return auth.handler(
    new Request(url, {
      method: options.method,
      headers,
      body,
    }),
  );
}

function mapFailure(status: number, mode: AuthMode): MappedFailure {
  if (status === 429) {
    return {
      status: 429,
      code: "RATE_LIMITED",
      message: "Too many attempts. Try again later.",
    };
  }

  if (status >= 500) {
    return {
      status: 503,
      code: "DEPENDENCY_UNAVAILABLE",
      message: "Authentication is temporarily unavailable.",
    };
  }

  if (status === 403) {
    return {
      status: 403,
      code: "FORBIDDEN",
      message: "This origin is not allowed to perform that action.",
    };
  }

  if (mode === "login" || mode === "session" || mode === "logout") {
    return {
      status: 401,
      code: "UNAUTHENTICATED",
      message: "Authentication failed.",
    };
  }

  if (status === 409 || status === 422) {
    return {
      status: 409,
      code: "DUPLICATE",
      message: "An account with this email already exists.",
    };
  }

  return {
    status: 400,
    code: "VALIDATION_FAILED",
    message: "The request is not valid.",
  };
}

function activeRoleOrNull(
  profile: Awaited<ReturnType<typeof findUserProfile>>,
): SafeUser["role"] | null {
  if (!profile || profile.status !== "ACTIVE") {
    return null;
  }

  return profile.role;
}

export async function register(
  input: RegisterInput,
  headers: Headers,
): Promise<AuthOutcome<SafeUser>> {
  const response = await callAuth("/sign-up/email", {
    method: "POST",
    headers,
    body: input,
  });
  const cookies = readCookies(response);
  const user = readUser(await readJson(response));

  if (!response.ok || !user) {
    return {
      ok: false,
      ...mapFailure(response.status, "register"),
      cookies,
    };
  }

  const profile = await findUserProfile(user.id);
  const role = activeRoleOrNull(profile);

  if (!role) {
    // The profile trigger is part of the same database, so this is an
    // invariant failure, not a reason to invent a role.
    return {
      ok: false,
      status: 503,
      code: "DEPENDENCY_UNAVAILABLE",
      message: "Authentication is temporarily unavailable.",
      cookies,
    };
  }

  return {
    ok: true,
    value: { ...user, role },
    cookies,
  };
}

export async function login(
  input: LoginInput,
  headers: Headers,
): Promise<AuthOutcome<SafeUser>> {
  const response = await callAuth("/sign-in/email", {
    method: "POST",
    headers,
    body: input,
  });
  const cookies = readCookies(response);
  const payload = await readJson(response);
  const user = readUser(payload);

  if (!response.ok || !user) {
    return {
      ok: false,
      ...mapFailure(response.status, "login"),
      cookies,
    };
  }

  const profile = await findUserProfile(user.id);
  const role = activeRoleOrNull(profile);

  if (!role) {
    // Do not hand a session cookie to a disabled or profile-less account.
    // The token is internal and is never returned or logged.
    const token = readString(asRecord(payload), "token");

    if (token) {
      await deleteSessionByToken(token);
    }

    return {
      ok: false,
      status: 401,
      code: "UNAUTHENTICATED",
      message: "Authentication failed.",
      cookies: [],
    };
  }

  return {
    ok: true,
    value: { ...user, role },
    cookies,
  };
}

export async function logout(
  headers: Headers,
): Promise<AuthOutcome<null>> {
  const currentResponse = await callAuth("/get-session", {
    method: "GET",
    headers,
  });
  const currentPayload = await readJson(currentResponse);

  if (!currentResponse.ok || !readSession(currentPayload)) {
    return {
      ok: false,
      status: 401,
      code: "UNAUTHENTICATED",
      message: "Authentication required.",
      cookies: readCookies(currentResponse),
    };
  }

  const response = await callAuth("/sign-out", {
    method: "POST",
    headers,
  });
  const cookies = readCookies(response);

  if (!response.ok) {
    return {
      ok: false,
      ...mapFailure(response.status, "logout"),
      cookies,
    };
  }

  return { ok: true, value: null, cookies };
}

export async function getPrincipal(
  headers: Headers,
): Promise<AuthOutcome<Principal>> {
  const response = await callAuth("/get-session", {
    method: "GET",
    headers,
  });
  const cookies = readCookies(response);
  const payload = await readJson(response);
  const user = readUser(payload);
  const session = readSession(payload);

  if (!response.ok || !user || !session) {
    return {
      ok: false,
      status: 401,
      code: "UNAUTHENTICATED",
      message: "Authentication required.",
      cookies,
    };
  }

  const profile = await findUserProfile(user.id);
  const role = activeRoleOrNull(profile);

  if (!role) {
    if (session.token) {
      await deleteSessionByToken(session.token);
    }

    return {
      ok: false,
      status: 401,
      code: "UNAUTHENTICATED",
      message: "Authentication required.",
      cookies: [],
    };
  }

  return {
    ok: true,
    value: {
      userId: user.id,
      email: user.email,
      name: user.name,
      role,
    },
    cookies,
  };
}
