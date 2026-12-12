/**
 * app.ts — Express application assembly
 *
 * Layer:    application assembly (composition root)
 * Module:   platform (src)
 * Status:   Implemented for the M04 auth foundation; the rest of the pipeline
 *           remains as previously scaffolded.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Compose the HTTP pipeline in a fixed, documented order. Order matters:
 *
 *     1. CORS with an explicit credential-safe allowlist.
 *     2. The application auth router at /api/v1/auth. It applies a scoped JSON
 *        parser to its own routes only.
 *     3. Better Auth's native handler at /api/v1/auth/*. It must see the raw
 *        request stream, so it is mounted BEFORE the global body parsers.
 *     4. Global JSON and URL-encoded parsers.
 *     5. The existing /api/v1 router and the root/database diagnostics.
 *
 *   Better Auth owns credential verification, password hashing, session rows,
 *   CSRF origin checks, rate limiting, and cookie writing. The application
 *   auth router only adds strict input validation and the safe response
 *   envelope, so there is exactly one implementation of each security control.
 *
 * Depends on
 *   better-auth/node (toNodeHandler)
 *   src/modules/auth/auth.config.ts
 *   src/modules/auth/auth.routes.ts
 *   src/routes/index.ts
 *   src/config/db.ts
 *
 * Must not
 *   - mount express.json() before Better Auth's handler
 *   - use `*` as a CORS origin while credentials are enabled (SEC-009)
 *   - trust X-Forwarded-For or any proxy header unless the proxy is trusted
 *   - log request bodies, cookies, tokens, or credentials (SEC-019)
 *
 * Contract: AGENTS.md §9, §10.2, §12.4; docs/10-api/README.md §1, §9;
 *           docs/13-security/README.md §2
 * Registry: docs/10-api/endpoint-registry.md
 */

import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import dotenv from "dotenv";
import express, { type Express, type Request, type Response } from "express";
import { randomUUID } from "node:crypto";

import pool from "./config/db.ts";
import { auth, authBasePath, authTrustedOrigins } from "./modules/auth/auth.config.ts";
import { authRouter } from "./modules/auth/auth.routes.ts";
import router from "./routes/index.ts";

dotenv.config();

const app: Express = express();

// A wildcard would be incompatible with credentialed requests. Requests with
// no Origin (server-to-server, curl, same-origin) are allowed; a browser origin
// must be on the explicit allowlist. Better Auth independently validates the
// Origin/Referer of cookie-authenticated state changes.
const allowedOrigins = new Set<string>(authTrustedOrigins);

app.disable("x-powered-by");

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }

      callback(null, allowedOrigins.has(origin));
    },
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Request-Id",
      "Idempotency-Key",
    ],
    exposedHeaders: [
      "X-Request-Id",
      "RateLimit-Limit",
      "RateLimit-Remaining",
      "RateLimit-Reset",
      "Retry-After",
    ],
    maxAge: 600,
  }),
);

// CORS alone only hides the response; it does not stop a state-changing
// request from executing. Reject an unlisted browser Origin outright. Requests
// with no Origin (curl, server-to-server webhooks, same-origin) are allowed and
// are still authenticated by the route itself.
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

app.use((req: Request, res: Response, next) => {
  const origin = req.get("origin");

  if (origin && !SAFE_METHODS.has(req.method) && !allowedOrigins.has(origin)) {
    const requestId = randomUUID();
    res.setHeader("X-Request-Id", requestId);
    res.status(403).json({
      error: {
        code: "FORBIDDEN",
        message: "This origin is not allowed to perform that action.",
        requestId,
      },
    });
    return;
  }

  next();
});

// 1. Application auth surface. The parser below is scoped to this router; it
//    never reads the native Better Auth routes.
app.use(authBasePath, authRouter);

// 2. Better Auth native endpoints. Mounted before the global parsers so the
//    request stream is still readable.
app.all(`${authBasePath}/*splat`, toNodeHandler(auth));

// 3. Global parsers for the rest of the API.
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "100kb" }));

// Existing API routes
app.use("/api/v1", router);

// Root route
app.get("/", (_req: Request, res: Response) => {
  res.send("RailwayConnect server is running!");
});

// PostgreSQL connectivity check. Safe output only: no connection string.
app.get("/db-test", async (_req: Request, res: Response) => {
  try {
    const result = await pool.query("SELECT current_database(), NOW()");

    res.json({
      success: true,
      message: "Database is connected!",
      data: result.rows[0],
    });
  } catch {
    res.status(503).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

export default app;
