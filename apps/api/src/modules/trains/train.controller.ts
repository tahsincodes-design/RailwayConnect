/**
 * train.controller.ts — Trains module — CONTROLLER (PLACEHOLDER)
 *
 * Layer:    controller
 * Module:   trains
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Maps validated HTTP input to one trains service call and formats the
 *   standard envelope. Create returns 201 with the new train; update returns the
 *   updated train.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST  /admin/trains      | OPERATOR, ADMIN | API-CAT-05
 *   PATCH /admin/trains/{id} | OPERATOR, ADMIN | API-CAT-06
 *
 * Depends on
 *   train.service.ts, response envelope helper, central error handler
 *
 * Must not
 *   - hold business rules, transactions, or Prisma calls
 *   - treat an edit as permission to mutate a published trip
 *
 * Rules: SEC-005, SEC-018
 * Contract: docs/10-api/README.md §8 (API-CAT-05/06)
 * Registry: docs/10-api/endpoint-registry.md
 */
import type { Request, Response } from "express";
import trainService from "./train.service.ts";
export const getAllTrains = async (req: Request, res: Response) => {
    const trains = await trainService.loadAllTrains();
    res.send({data: trains})
}