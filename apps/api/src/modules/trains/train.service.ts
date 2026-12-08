/**
 * train.service.ts — Trains module — SERVICE (PLACEHOLDER)
 *
 * Layer:    service
 * Module:   trains
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Reusable train master data: create and update with a unique train number.
 *   A train is not a trip; editing a train never mutates a published trip
 *   (BR-SCHEDULE-004). Deactivating a train that has future published trips is
 *   refused with a conflict rather than silently applied.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST  /admin/trains      | OPERATOR, ADMIN | API-CAT-05
 *   PATCH /admin/trains/{id} | OPERATOR, ADMIN | API-CAT-06
 *
 * Transaction scope
 *   Create and update are single-row writes; the privileged write and its audit
 *   row commit together.
 *
 * Depends on
 *   train.repository.ts, audit module
 *
 * Must not
 *   - parse HTTP or build responses
 *   - copy or mutate trip, coach, seat, or fare snapshots
 *   - write another module's tables
 *
 * Rules: BR-CATALOG-002, BR-SCHEDULE-004, SEC-022
 * Contract: docs/10-api/README.md §8 (API-CAT-05/06)
 * Registry: docs/10-api/endpoint-registry.md
 */

import pool from "../../config/db.ts";
import { getAllTrains } from "./route.ts";
import type { Train } from "./train.model.ts";

const loadAllTrains = async (): Promise<Train[]> => {
    const result = await pool.query<Train>("SELECT * FROM trains");

    return result.rows;
}

export default {
    loadAllTrains
}
