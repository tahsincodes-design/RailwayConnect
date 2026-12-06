/**
 * success-envelope.ts — Success response shapes — PLACEHOLDER
 *
 * Layer:    http/responses
 * Module:   platform (src/http)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define the two success shapes every controller must return:
 *
 *     Single resource
 *       { "data": { ... } }
 *
 *     Collection
 *       { "data": [ ... ], "meta": { "nextCursor": "..." | null } }
 *
 *   A `204` response carries no body and therefore no envelope. `meta` may
 *   carry only documented pagination fields.
 *
 * Depends on
 *   src/http/responses/cursor-pagination.ts (meta shape)
 *
 * Must not
 *   - wrap an error in a success envelope
 *   - return a bare array or a bare object without the envelope
 *   - return password hashes, session tokens, provider secrets, or another
 *     passenger's data inside `data`
 *   - include `meta` on a single-resource response
 *   - expose internal fields (database column names, internal ids the
 *     contract does not list)
 *
 * Notes
 *   The mirror of these shapes for the browser lives in
 *   packages/shared/src/api/success-envelope.ts.
 *
 * Contract: AGENTS.md §10.2; docs/10-api/README.md §1.1
 * Registry: docs/10-api/endpoint-registry.md
 */
