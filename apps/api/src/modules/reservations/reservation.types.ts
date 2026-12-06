/**
 * reservation.types.ts — Reservations module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   reservations
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare hold and allocation types. Types only.
 *
 * Planned types
 *   HoldStatus          'ACTIVE' | 'CONVERTED' | 'EXPIRED' | 'RELEASED'
 *   AllocationState     'HELD' | 'CONFIRMED' | 'RELEASED' | 'COMPLETED'
 *   Hold                { id, tripId, from, to, status, expiresAt, seats }
 *   HoldSeat            { seatId, label }
 *   HoldCountdown       { expiresAt, serverNow }  -- client clock is not trusted
 *   CreateHoldInput     { tripId, from, to, seatIds }
 *   ReleaseHoldResult   { released: true }
 *
 * Notes
 *   - HoldStatus is the reservation lifecycle; AllocationState is the separate
 *     allocation lifecycle. Keep the two unions distinct.
 *   - Stop ranges are half-open [origin, destination).
 *   - expiresAt is always server-generated; no type accepts a client expiry.
 *
 * Must not
 *   - include runtime code, Prisma models, or mock holds
 *
 * Rules: BR-004, BR-007
 * Contract: docs/10-api/README.md §5; docs/09-database/data-dictionary.md §4
 * Registry: docs/10-api/endpoint-registry.md
 */
