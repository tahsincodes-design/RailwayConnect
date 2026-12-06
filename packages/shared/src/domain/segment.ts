/**
 * segment.ts — Half-open stop-range overlap predicate — PLACEHOLDER
 *
 * Layer:    shared/domain (pure)
 * Module:   shared (packages/shared)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define the pure predicate that decides whether two stop ranges on the
 *   same trip overlap, using half-open intervals `[origin, destination)` and
 *   stop sequences:
 *
 *     overlaps(a, b) := a.origin < b.destination && b.origin < a.destination
 *
 *   Consequences that must be covered by tests:
 *     - `A -> D` = [1,4) and `B -> E` = [2,5) overlap; they cannot share a seat.
 *     - `A -> B` = [1,2) and `B -> C` = [2,3) do NOT overlap; the same seat
 *       may be reused immediately, subject to any turnaround policy.
 *     - A valid segment requires origin < destination on the same trip.
 *
 * Depends on
 *   nothing; pure arithmetic on integers
 *
 * Must not
 *   - be treated as the final arbiter. The database exclusion constraint is
 *     authoritative (BR-005); this function exists for UX and pre-checks
 *   - use closed intervals; an adjacent segment must not be reported as
 *     overlapping
 *   - compare station names instead of stop sequence (BR-002)
 *   - encode a turnaround or cleaning buffer as an implicit rule; that is a
 *     separate, documented policy decision
 *   - assume stop sequences start at 0 or at 1; both must be handled by
 *     relative comparison
 *
 * Notes
 *   Any application-level check can lose a race; hold and booking creation
 *   must still rely on the constraint inside a transaction (BR-004, BR-006).
 *   Concurrency behaviour must be tested against real PostgreSQL, not mocks
 *   (AGENTS.md §13.3).
 *
 * Contract: AGENTS.md §7.2, §8 BR-002/BR-004/BR-005, §8.2;
 *           docs/09-database/seat-inventory.md; docs/11-algorithms/README.md
 * Registry: docs/10-api/endpoint-registry.md
 */
