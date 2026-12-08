/**
 * payment.routes.ts — Payments module — ROUTES (PLACEHOLDER)
 *
 * Layer:    routes
 * Module:   payments
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare the payments router and delegate each request to the controller.
 *   Mount points only. No validation, no business rules, no database access.
 *
 * HTTP surface (mount point: apps/api/src/http/router.ts, planned)
 *   POST /bookings/{id}/payment   | session + owner         | API-PAY-01 | Idempotency-Key required | 10/10 min/user
 *   GET  /bookings/{id}/payments  | session + owner         | API-PAY-02
 *   POST /webhooks/payment        | provider HMAC signature | API-PAY-03 | no session, no CSRF, 300/min/provider
 *
 * Middleware order (design intent, not implemented)
 *   - Session resolution and role gate apply to the two owner routes only.
 *   - The webhook route must bypass cookie authentication and CSRF origin
 *     checks, and must receive the raw request body for HMAC verification.
 *   - Rate limiting is applied per route group, never inside the controller.
 *
 * Depends on
 *   payment.controller, session middleware, rate-limit middleware,
 *   request-id middleware, central error handler
 *
 * Must not
 *   - validate input, compute amounts, or touch Prisma
 *   - register itself; mounting is centralised in the HTTP router
 *
 * Rules: SEC-006, SEC-009, SEC-012, SEC-015
 * Open: OQ-025, ADR-0010 (proposed)
 * Contract: docs/10-api/README.md §7
 * Registry: docs/10-api/endpoint-registry.md
 */

import { Router } from "express";
import paymentController from "./payment.controller.ts";

export const paymentRouter = Router();

paymentRouter.get('/', paymentController.getAllPayments);

