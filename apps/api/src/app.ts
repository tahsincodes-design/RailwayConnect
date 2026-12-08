/**
 * main.ts — Process bootstrap — PLACEHOLDER
 *
 * Layer:    entry point (process)
 * Module:   platform (src)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   The single place that starts a process, in this order:
 *     1. Load and validate the environment exactly once (src/config/env.ts).
 *        A validation failure terminates the process with a safe, secret-free
 *        message and a non-zero exit code (SEC-002, SEC-003, AGENTS.md §16).
 *     2. Build the Express application (src/app.ts) and listen on API_PORT.
 *     3. Register graceful shutdown for SIGTERM and SIGINT: stop accepting new
 *        connections, allow in-flight requests a bounded grace period to
 *        finish, disconnect the Prisma client, then exit.
 *     4. Register handlers for unhandled rejections and uncaught exceptions
 *        that log the cause and terminate, rather than continuing in an
 *        unknown state.
 *
 * Depends on
 *   src/config/env.ts
 *   src/app.ts
 *   src/db/prisma.client.ts
 *   src/lib/logger.ts
 *
 * Must not
 *   - contain route definitions, middleware wiring, or business rules; those
 *     belong to src/app.ts and the module services (AGENTS.md §6.3)
 *   - print environment values, connection strings, or secrets (SEC-003)
 *   - start a background job, queue, or scheduler; hold expiry and
 *     reconciliation need an approved mechanism first (AGENTS.md §6.5)
 *   - call process.exit() from inside request handling
 *   - hold state that a second API instance would not also have
 *     (AGENTS.md §6.4)
 *
 * Notes
 *   The API is stateless apart from PostgreSQL. Shutdown must be idempotent:
 *   two signals in quick succession must not double-close the pool.
 *
 * Contract: AGENTS.md §6.3, §6.4, §12.4, §16; docs/07-architecture/LLD.md §20
 * Registry: docs/10-api/endpoint-registry.md
 */
import express, {
  type Express,
  type Request,
  type Response,
} from "express";

import cors from "cors";
import dotenv from "dotenv";
import router from "./routes/index.ts";
import pool from "./config/db.ts";

dotenv.config();

const app: Express = express();

// Middleware
app.use(
  cors({
    origin:
      process.env.FRONTEND_URL ||
      "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Existing API routes
app.use("/api/v1", router);

// Root route
app.get("/", (req: Request, res: Response) => {
  res.send("RailwayConnect server is running!");
});

// PostgreSQL testing route
app.get("/db-test", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT current_database(), NOW()"
    );

    res.json({
      success: true,
      message: "Database is connected!",
      data: result.rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

export default app;