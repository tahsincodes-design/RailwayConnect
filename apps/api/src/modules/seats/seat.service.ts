/**
 * seat.service.ts — Seats module — SERVICE (PLACEHOLDER)
 *
 * Layer:    service
 * Module:   seats
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Seat definitions within a coach: generate seats in one bounded batch,
 *   enforce label uniqueness per coach (BR-CATALOG-004), keep the coach's
 *   capacity consistent with its generated seats, and block deletion of a seat
 *   that has allocations. No orphan seats.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   POST /admin/coaches/{id}/seats | OPERATOR, ADMIN | API-CAT-08
 *
 * Transaction scope
 *   Seat generation inserts the whole batch and its audit row atomically; a
 *   partial batch is never persisted.
 *
 * Depends on
 *   seat.repository.ts, coaches module (coach existence and capacity), audit
 *   module
 *
 * Must not
 *   - parse HTTP or build responses
 *   - write coach, trip, or allocation tables
 *   - write another module's tables
 *
 * Rules: BR-CATALOG-004, AC-CATALOG-004b, SEC-022
 * Contract: docs/10-api/README.md §8 (API-CAT-08)
 * Registry: docs/10-api/endpoint-registry.md
 */
