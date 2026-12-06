/**
 * time.ts — UTC instants and Asia/Dhaka display — PLACEHOLDER
 *
 * Layer:    cross-cutting utility (pure)
 * Module:   platform (src/lib)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Keep the two time concepts separate and make the boundary explicit:
 *
 *   1. Instant — an absolute moment, stored as `timestamptz` in UTC, carried
 *      as an ISO 8601 UTC string in transport
 *      (e.g. 2026-12-06T18:30:00.000Z).
 *   2. Service date — a calendar date in the operating zone, stored as a
 *      date, used for trips, search horizons, and cutoffs. It is not an
 *      instant and must never be derived by slicing an ISO string.
 *
 *   Display and operational cutoffs are expressed in the IANA zone
 *   `Asia/Dhaka` (BR-019). Overnight journeys carry a per-stop day offset so
 *   arrival can be on a later service date.
 *
 * Depends on
 *   the platform Intl / Temporal-capable date support only; no date library
 *   until one is chosen and approved (AGENTS.md §8.5)
 *
 * Must not
 *   - hardcode a +06:00 offset; always resolve the IANA zone (BR-019)
 *   - store or compare local wall-clock time
 *   - use client time for hold expiry or cancellation cutoffs; the server
 *     clock is authoritative (BR-007, BR-008)
 *   - rely on the process default timezone; configure it explicitly
 *   - convert a service date to an instant without an explicit stop time and
 *     zone
 *
 * Notes
 *   Bangladesh has no daylight saving, but the zone is still resolved through
 *   IANA rather than assumed. Tests must control the clock with fake timers
 *   and must not depend on the machine timezone (AGENTS.md §13.3).
 *
 * Contract: AGENTS.md §8 BR-019, §8.5, §10.1; docs/10-api/README.md §1
 * Registry: docs/10-api/endpoint-registry.md
 */
