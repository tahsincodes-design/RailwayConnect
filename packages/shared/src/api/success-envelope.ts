/**
 * success-envelope.ts — Shared success DTO description — PLACEHOLDER
 *
 * Layer:    shared/api
 * Module:   shared (packages/shared)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Describe the two success envelope shapes that both sides must agree on:
 *
 *     Single resource   { data: T }
 *     Collection        { data: T[], meta: { nextCursor: string | null } }
 *
 *   and note that a `204` has no body at all.
 *
 * Depends on
 *   nothing; types only, no runtime behaviour
 *
 * Must not
 *   - describe an error shape; that lives in ./error-envelope.ts
 *   - include server-only fields, secrets, or internal identifiers
 *   - describe `meta` fields beyond the documented pagination fields
 *   - be a second, divergent definition of the server envelope
 *
 * Contract: AGENTS.md §10.2, §12.5; docs/10-api/README.md §1.1
 * Registry: docs/10-api/endpoint-registry.md
 */
