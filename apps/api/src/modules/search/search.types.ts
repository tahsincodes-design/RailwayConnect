/**
 * search.types.ts — Search module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   search
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare search query, response, and domain types. Types only.
 *
 * Planned types
 *   SearchSort            'departure' | 'duration' | 'fare'
 *   SearchQuery           { from, to, date, travelClass?, sort?, limit?, cursor? }
 *   ClassAvailability     { travelClass, fareMinor, available }  -- poisha, BDT
 *   TripSummary           { tripId, departureAt, arrivalAt, durationMinutes,
 *                           classes: ClassAvailability[] }
 *   SearchPage            { data: TripSummary[], meta: { nextCursor: string | null } }
 *   TripSegmentMatch      { originSequence, destinationSequence }
 *
 * Notes
 *   - fareMinor is an integer in poisha, computed server-side (BR-013, BR-014).
 *   - available is advisory and derived from segment-aware inventory.
 *   - Instants are ISO 8601 UTC in transport.
 *
 * Must not
 *   - include runtime code or mock search results
 *   - model a client-supplied price or availability
 *
 * Rules: BR-003, BR-013, BR-014
 * Contract: docs/10-api/README.md §4
 * Registry: docs/10-api/endpoint-registry.md
 */
