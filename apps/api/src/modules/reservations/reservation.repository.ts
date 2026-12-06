/**
 * reservation.repository.ts — Reservations module — REPOSITORY (PLACEHOLDER)
 *
 * Layer:    repository
 * Module:   reservations
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Prisma access to the hold tables: reservations and seat_allocations.
 *   Reads and writes both, always inside the caller's transaction.
 *
 * Access paths
 *   - insert reservations (user, trip, origin, destination, ACTIVE, expiresAt)
 *   - insert one seat_allocations row per seat, all in the same transaction
 *   - read a reservation by id scoped to the owning user
 *   - release allocations: HELD -> RELEASED with released_at
 *   - stale release for a stop range, in the same transaction as the insert
 *
 * Shared-table note
 *   seat_allocations is written only by this module (hold insert, confirm,
 *   release, and stale release during hold creation). The inventory module
 *   reads it and filters expired holds in its query predicate rather than
 *   releasing them; the bookings module confirms allocations through this
 *   module's service, never by writing the table. This keeps a single writer
 *   and honours AGENTS.md §6.3.
 *   PROPOSED, NOT APPROVED: ADR-0009 is Proposed and OQ-024/OQ-025 are open, so
 *   the owner must ratify this single-writer rule before implementation.
 *
 * Must not
 *   - persist a partial seat set (BR-006)
 *   - hard-delete allocations; RELEASED rows are history (AGENTS.md §8.2)
 *   - write bookings, passengers, booking_seats, tickets, or refunds
 *
 * Rules: BR-004, BR-005, BR-006, BR-008; SEC-016
 * Open: OQ-024, OQ-025; ADR-0007, ADR-0009 proposed
 * Contract: docs/09-database/data-dictionary.md §4; docs/09-database/seat-inventory.md §4
 * Registry: docs/10-api/endpoint-registry.md
 */
