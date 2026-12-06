/**
 * coach.service.ts — Coaches module — SERVICE (PLACEHOLDER)
 *
 * Layer:    service
 * Module:   coaches
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Coach definitions, travel class, capacity, and layout. Enforces a unique
 *   coach code within a train and that capacity equals the number of generated
 *   seats (AC-CATALOG-004b). Changing a layout after a trip is published creates
 *   a new version and never mutates the trip (BR-SCHEDULE-004).
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST /admin/trains/{id}/coaches | OPERATOR, ADMIN | API-CAT-07
 *
 * Transaction scope
 *   The coach row and its audit row commit together. Seat generation is the
 *   seats module's responsibility and is not performed here.
 *
 * Depends on
 *   coach.repository.ts, trains module (train existence), audit module
 *
 * Must not
 *   - parse HTTP or build responses
 *   - generate or write seats
 *   - write another module's tables
 *
 * Rules: AC-CATALOG-004b, BR-SCHEDULE-004, SEC-022
 * Contract: docs/10-api/README.md §8 (API-CAT-07)
 * Registry: docs/10-api/endpoint-registry.md
 */
