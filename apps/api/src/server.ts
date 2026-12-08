/**
 * app.ts — Express application assembly — PLACEHOLDER
 *
 * Layer:    application assembly (composition root)
 * Module:   platform (src)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Compose the HTTP pipeline in a fixed, documented order and export the
 *   assembled application. Intended order, outermost first:
 *     1. request-id            (correlation id, echoed as X-Request-Id)
 *     2. security-headers      (Helmet, CSP, HSTS, nosniff, frame-deny)
 *     3. cors                  (explicit allowlist, credentials only for it)
 *     4. body-limit + parser   (JSON only, size bounded per route class)
 *     5. request-logger        (structured, redacted, after the id exists)
 *     6. csrf-origin           (cookie-authenticated state changes only;
 *                               webhook path exempt and signature-verified)
 *     7. /api/v1 router mount  (src/http/router.ts)
 *     8. not-found             (404 in the documented error envelope)
 *     9. error-handler         (central, last, typed domain error mapping)
 *
 * Depends on
 *   src/http/router.ts
 *   src/http/middleware/*.middleware.ts
 *   src/http/errors/domain-error.ts
 *   src/lib/logger.ts
 *
 * Must not
 *   - contain business rules, price calculation, availability checks, or
 *     ownership decisions (AGENTS.md §6.3)
 *   - trust X-Forwarded-For or any proxy header unless the proxy is
 *     configured and trusted (AGENTS.md §12.4)
 *   - register an error handler before the routes, or a catch-all before the
 *     router, or any middleware will be unreachable
 *   - mount CORS with `*` while credentials are enabled (SEC-009)
 *   - log request bodies by default (SEC-019)
 *
 * Notes
 *   The webhook route is server-to-server: it is exempt from CSRF and CORS
 *   but is authenticated by HMAC signature (SEC-015).
 *
 * Contract: AGENTS.md §9, §10.2, §12.4; docs/10-api/README.md §1, §9;
 *           docs/07-architecture/LLD.md §20
 * Registry: docs/10-api/endpoint-registry.md
 */

import "dotenv/config";
import app from "./app.ts";
import { connectDB } from "./config/db.ts";

const PORT = Number(process.env.PORT || 9000);

const startServer = async () => {
    try {
        // Connect PostgreSQL
        await connectDB();

        // Start Express server
        app.listen(PORT, () => {
            console.log(
                `Server running on http://localhost:${PORT}`
            );
        });
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();