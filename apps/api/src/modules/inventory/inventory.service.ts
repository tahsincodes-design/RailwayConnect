/**
 * inventory.service.ts — Inventory module — SERVICE (PLACEHOLDER)
 *
 * Layer:    service
 * Module:   inventory
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Report segment-based seat availability for a published trip. This is the
 *   read side of allocation truth; the write side belongs to the reservations
 *   module.
 *
 * Business rules
 *   - Availability is segment-based, not a single number per trip.
 *   - Stop ranges are half-open [origin, destination).
 *   - Two ranges overlap when
 *       existing.origin < requested.destination && requested.origin < existing.destination
 *     (BR-004). Adjacent ranges such as [1,3) and [3,4) do not overlap.
 *   - A seat is free for [from, to) when no CONFIRMED allocation overlaps and
 *     no unexpired HELD allocation overlaps. An expired hold is ignored by the
 *     query predicate (`status = HELD AND expires_at > now()`), so it cannot
 *     block availability even before a sweeper runs (BR-008).
 *   - The seat map is advisory. The PostgreSQL exclusion constraint on
 *     seat_allocations is the final arbiter; this service never claims a seat
 *     (BR-005).
 *   - Only PUBLISHED trips are visible; draft or cancelled -> 404.
 *
 * Transaction boundary
 *   One read transaction. This module performs no write to seat_allocations:
 *   expired holds are filtered out by the predicate, not released here.
 *   Releasing a stale hold is a write owned by the reservations module (hold
 *   creation) and by the expiry sweeper. This rule is proposed and needs owner
 *   ratification (OQ-024, OQ-025; ADR-0009 proposed, not accepted); it follows
 *   AGENTS.md §6.3, which forbids a module writing another module's tables.
 *
 * Must not
 *   - parse HTTP
 *   - create, confirm, or release a hold on behalf of a user
 *   - update seat_allocations, even to release an expired hold
 *   - treat application overlap checks as authoritative
 *
 * Rules: BR-002, BR-004, BR-005, BR-008; SEC-005
 * Open: OQ-024 (isolation/locking not approved); ADR-0009 proposed, not accepted
 * Contract: docs/10-api/README.md §5; docs/09-database/seat-inventory.md §3
 * Registry: docs/10-api/endpoint-registry.md
 */
