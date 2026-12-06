/**
 * inventory.types.ts — Inventory module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   inventory
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare seat-map and segment types. Types only.
 *
 * Planned types
 *   SeatStatus       'FREE' | 'TAKEN'  -- presentation only, derived server-side
 *   SeatMapSeat      { id, label, accessible, status }
 *   SeatMapCoach     { code, travelClass, seats: SeatMapSeat[] }
 *   SeatMap          { tripId, from, to, coaches: SeatMapCoach[] }
 *   Segment          { originSequence, destinationSequence }  -- half-open [origin, destination)
 *   AllocationState  'HELD' | 'CONFIRMED' | 'RELEASED' | 'COMPLETED'
 *
 * Notes
 *   - SeatStatus is not the allocation state; a TAKEN seat may be HELD or
 *     CONFIRMED behind the scenes.
 *   - The stop range is half-open; there is no inclusive-bound variant.
 *   - The seat map is advisory and may change before hold creation.
 *
 * Must not
 *   - include runtime code, Prisma models, or mock seat maps
 *   - expose allocation ids or booking ownership through the public seat map
 *
 * Rules: BR-004, BR-005
 * Contract: docs/10-api/README.md §5; docs/09-database/seat-inventory.md §1
 * Registry: docs/10-api/endpoint-registry.md
 */
