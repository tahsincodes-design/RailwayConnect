/**
 * routes/index.ts — /api/v1 module mounting
 *
 * Layer:    http (composition)
 * Module:   platform (src/http)
 * Status:   Implemented for the three currently executable modules.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Mount module routers under /api/v1 and declare the guards that protect
 *   them. This is the only place where a prefix, a router, and a permission
 *   are bound together; the full planned table lives in src/http/router.ts.
 *
 * Mount table (only what is executable today)
 *   /trains       GET  public catalog read                 API-CAT-02 (read-only)
 *   /availability GET  liveness keep-alive                 public
 *   /payments     GET  authenticate + ADMIN                admin-only
 *   /auth/*            mounted earlier in app.ts           API-AUTH-01..04
 *
 * Why /payments is ADMIN-only
 *   The handler returns every payment row across all bookings
 *   (`SELECT * FROM payments`) and has no ownership scope. The permission
 *   matrix gives passengers their own payments only, operators no payment
 *   access, and administrators payment reconciliation
 *   (docs/03-user-roles-and-permissions.md §2, §4). Until an owner-scoped
 *   `/bookings/{id}/payments` exists (API-PAY-02), the only safe posture is
 *   administrator-only. Denying is correct; exposing it is not.
 *
 * Must not
 *   - contain a handler, a business rule, a query, or an inline role check
 *   - mount a route without an explicit permission decision (deny by default)
 *   - mount the auth router here; app.ts mounts it before the JSON parser
 *   - protect a public read (stations, schedules, search) with a session guard
 *
 * Rules: SEC-006, SEC-008, SEC-022
 * Contract: AGENTS.md §6.3, §10; docs/03-user-roles-and-permissions.md §2
 * Registry: docs/10-api/endpoint-registry.md
 */

import { Router } from "express";

import { authenticate } from "../http/middleware/authenticate.middleware.ts";
import { requireRoles } from "../http/middleware/authorize.middleware.ts";
import { availabilityRouter } from "../modules/availablity/availability.route.ts";
import { paymentRouter } from "../modules/payments/payment.routes.ts";
import { trainRouter } from "../modules/trains/train.routes.ts";

const router = Router();

// Public catalog and liveness: no session is required, and none is read.
router.use('/trains', trainRouter);
router.use('/availability', availabilityRouter);

// Sensitive: cross-booking payment data. Administrator only.
router.use('/payments', authenticate(), requireRoles("ADMIN"), paymentRouter);

export default router;
