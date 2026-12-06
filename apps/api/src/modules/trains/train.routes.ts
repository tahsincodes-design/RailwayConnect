/**
 * train.routes.ts — Trains module — ROUTES (PLACEHOLDER)
 *
 * Layer:    routes
 * Module:   trains
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 * Naming:   `routes` here = railway route master data (table `routes`). Express
 *           router assembly lives in `apps/api/src/http/router.ts`.
 *
 * Responsibility
 *   Declares the trains router and delegates each request to the trains
 *   controller. Both registered routes are operator/administrator writes.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST  /admin/trains      | OPERATOR, ADMIN | API-CAT-05
 *   PATCH /admin/trains/{id} | OPERATOR, ADMIN | API-CAT-06
 *
 * Reserved (NOT registered)
 *   GET /trains appears in LLD §4 but is not in the 43-path contract. It is
 *   reserved and must stay unregistered until an endpoint ID and contract exist.
 *
 * Depends on
 *   train.controller.ts, authentication middleware, role-guard middleware
 *
 * Must not
 *   - validate input, hold business rules, or touch the database
 *   - mount itself; mounting is centralised in apps/api/src/http/router.ts
 *
 * Rules: BR-CATALOG-002, BR-SCHEDULE-004, SEC-006, SEC-008, SEC-022
 * Contract: docs/10-api/README.md §2, §8 (API-CAT-05/06)
 * Registry: docs/10-api/endpoint-registry.md
 */
import {Router} from "express";
import * as trainController from "./train.controller.ts";

export const trainRouter = Router();

trainRouter.get('/', trainController.getAllTrains); 
