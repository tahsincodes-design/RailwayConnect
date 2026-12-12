/**
 * express-request.d.ts — Express request augmentation — TYPES ONLY
 *
 * Layer:    http/types
 * Module:   platform (src/http)
 * Status:   Implemented (M04 — authentication/authorization middleware)
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   Augment the Express `Request` so the verified caller is typed everywhere:
 *
 *     req.auth // RequestAuth | undefined
 *
 *   `auth` is optional because most routers (public catalog, search, auth
 *   register/login) legitimately run without a principal. It is populated
 *   only by authenticate.middleware.ts, and a handler that needs it must
 *   narrow with `requireRequestAuth(req)` rather than a non-null assertion
 *   (AGENTS.md §12.1).
 *
 * Must not
 *   - add a mutable, client-influenced field to the request
 *   - be populated anywhere other than the authentication middleware
 *   - carry a session token, cookie, password hash, or provider payload
 *
 * Contract: AGENTS.md §4, §9 SEC-008, §12.1
 * Registry: docs/10-api/endpoint-registry.md
 */

import type { RequestAuth } from "../middleware/authenticate.middleware.ts";

declare global {
  namespace Express {
    interface Request {
      /**
       * Verified caller. Set only by authenticate.middleware.ts. The value is
       * frozen; the property itself is assignable so the middleware can set
       * it without a cast.
       */
      auth?: RequestAuth;
    }
  }
}

export {};
