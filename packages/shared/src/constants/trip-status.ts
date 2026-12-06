/**
 * trip-status.ts — Trip status constants — PLACEHOLDER
 *
 * Layer:    shared/constants
 * Module:   shared (packages/shared)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare the trip lifecycle states from docs/07-architecture/LLD.md §8:
 *
 *     DRAFT       created, not sellable; hidden from public search
 *     PUBLISHED   inventory generated; searchable and bookable
 *     DEPARTED    service has started; no new bookings
 *     COMPLETED   service finished
 *     CANCELLED   service withdrawn; confirmed bookings need handling
 *
 * Depends on
 *   nothing
 *
 * Must not
 *   - add a state without a scheduling ADR
 *   - be used to imply that a trip's inventory is mutable after PUBLISHED;
 *     publication snapshots route, coaches, seats, and fares
 *     (BR-SCHEDULE-004)
 *   - allow the client to set a status; only an authorized operator route may
 *     request a transition, and the server validates it
 *
 * Notes
 *   Permitted transitions per docs/10-api/README.md §8:
 *     DRAFT -> PUBLISHED
 *     PUBLISHED -> CANCELLED (with approval)
 *     PUBLISHED -> DEPARTED
 *     DEPARTED -> COMPLETED
 *   Any other transition is `409 INVALID_STATE`.
 *
 * Contract: docs/07-architecture/LLD.md §8; docs/10-api/README.md §8;
 *           AGENTS.md §8 BR-001
 * Registry: docs/10-api/endpoint-registry.md
 */
