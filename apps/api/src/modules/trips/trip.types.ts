/**
 * trip.types.ts — Trips module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   trips (scheduling)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare DTOs and domain types for trips, stops, fares, and the manifest.
 *   Types only; no runtime values and no Prisma models.
 *
 * Planned types
 *   TripStatus            'DRAFT' | 'PUBLISHED' | 'DEPARTED' | 'COMPLETED' | 'CANCELLED'
 *   TripStop              { id, stationId, sequence, arrivalAt, departureAt }
 *   TripFare              { travelClass, ratePerKmMinor, minimumFareMinor,
 *                           childMultiplierBp }  -- integer poisha, BDT
 *   TripDetail            { id, train, route, serviceDate, status, stops, fares }
 *   CreateTripInput       { trainId, routeId, serviceDate }
 *   ChangeTripStatusInput { tripId, status }
 *   TripManifestEntry     { passengerName, seatLabel, coachCode }  -- no contact data
 *   TripManifest          { tripId, entries }
 *
 * Notes
 *   - Money fields are integer minor units (poisha), never floats (BR-013).
 *   - TripStatus is a discriminated union for exhaustive transition handling.
 *   - trip_fares is a snapshot; it does not reference the live fare_rules table.
 *
 * Must not
 *   - include HTTP request/response framework types
 *   - include runtime helpers, enums with behaviour, or mock fixtures
 *
 * Rules: BR-001, BR-002, BR-013, BR-015
 * Contract: docs/10-api/README.md §4; docs/09-database/data-dictionary.md §3
 * Registry: docs/10-api/endpoint-registry.md
 */
