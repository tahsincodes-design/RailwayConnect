/**
 * fare.types.ts — Fares module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   fares
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare fare input and output types. Types only.
 *
 * Planned types
 *   TravelClass        allowlisted class enum (value set defined by catalog)
 *   PassengerType      'ADULT' | 'CHILD'
 *   FareSnapshotInput  { travelClass, ratePerKmMinor, minimumFareMinor,
 *                        childMultiplierBp, distanceKm }
 *   FareRequest        { tripId, travelClass, originSequence,
 *                        destinationSequence, passengerType }
 *   FareBreakdown      { fareMinor, currency: 'BDT', travelClass, passengerType }
 *
 * Notes
 *   - All money and rate fields are integers; distance is a non-negative number
 *     used only inside integer rounding.
 *   - No client-supplied price field exists anywhere in these types.
 *
 * Must not
 *   - include runtime code, Prisma models, or mock fares
 *
 * Rules: BR-013, BR-014, BR-015
 * Contract: docs/11-algorithms/README.md §6
 * Registry: docs/10-api/endpoint-registry.md
 */
