/**
 * cursor-pagination.ts — Cursor pagination contract — PLACEHOLDER
 *
 * Layer:    http/responses
 * Module:   platform (src/http)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define the one pagination contract used by every growing collection
 *   (bookings, payments, notifications, audit, admin lists):
 *     - `?limit` default 20, hard maximum 100, always capped server-side
 *     - `?cursor` an opaque base64 value; the client must not parse it
 *     - `?sort` restricted to an allowlist per endpoint; an unknown sort is
 *       `400`, never passed to the ORM
 *     - response `meta.nextCursor` is `null` on the last page
 *   Encode and decode the cursor in one place so the format can change
 *   without breaking clients.
 *
 * Depends on
 *   src/http/errors/domain-error.ts (400 on invalid cursor or sort)
 *
 * Must not
 *   - accept an arbitrary field name as a sort or filter
 *   - pass a client cursor string into a query without validating and
 *     decoding it
 *   - use offset pagination for the collections the contract lists as
 *     cursor-based
 *   - reveal an internal id sequence through the cursor
 *   - allow `limit` above 100 or a negative value
 *   - treat an invalid cursor as an empty page
 *
 * Notes
 *   Cursor encoding and the default page size are open decisions in
 *   docs/10-api/README.md §10 (`M-11`). The defaults above are the documented
 *   ones in §1.5; the encoding format is not decided here.
 *
 * Contract: AGENTS.md §10.4; docs/10-api/README.md §1.5, §10
 * Registry: docs/10-api/endpoint-registry.md
 */
