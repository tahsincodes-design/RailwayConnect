/**
 * auth.routes.ts — Auth module — ROUTES
 *
 * Layer:    routes
 * Module:   auth
 * Status:   Implemented (M04 — email/password authentication foundation)
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   Declares the application-owned auth router for the four documented
 *   endpoints. Registration, login, logout, and session resolution all delegate
 *   to auth.controller.ts; Better Auth's own native endpoints stay available
 *   beside this router under the same base path.
 *
 *   The JSON parser is scoped to this router only. The global parser in app.ts
 *   runs after Better Auth's raw-body handler, so it cannot consume the stream
 *   that Better Auth needs.
 *
 * HTTP surface (mounted early in apps/api/src/app.ts)
 *   POST /auth/register | public        | API-AUTH-01
 *   POST /auth/login    | public        | API-AUTH-02
 *   POST /auth/logout   | authenticated | API-AUTH-03
 *   GET  /auth/session  | authenticated | API-AUTH-04
 *
 * Deferred (NOT registered)
 *   POST /auth/forgot-password and POST /auth/reset-password are deferred by
 *   OQ-010 and must not appear on this router.
 *
 * Depends on
 *   auth.controller.ts
 *
 * Must not
 *   - validate input, hold business rules, or touch the database
 *   - mount itself; mounting is centralised in apps/api/src/app.ts
 *
 * Rules: BR-AUTH-001, BR-AUTH-008, SEC-005, SEC-010, SEC-011
 * Contract: docs/10-api/README.md §2, §3 (API-AUTH-01..04)
 * Registry: docs/10-api/endpoint-registry.md
 */

import { Router, json } from "express";

import * as authController from "./auth.controller.ts";

export const authRouter: Router = Router();

const authJsonBody = json({ limit: "10kb", strict: true });

authRouter.post("/register", authJsonBody, authController.register);
authRouter.post("/login", authJsonBody, authController.login);
authRouter.post("/logout", authController.logout);
authRouter.get("/session", authController.session);
