/**
 * api-version.ts — API version constants — PLACEHOLDER
 *
 * Layer:    shared/api
 * Module:   shared (packages/shared)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare the current API version as documented constants:
 *     API_VERSION   = 'v1'
 *     API_BASE_PATH = '/api/v1'
 *   Both the API and the web client import these so a version bump happens in
 *   one place.
 *
 * Depends on
 *   nothing; browser-safe, no runtime-specific imports
 *
 * Must not
 *   - import Node-only modules or server secrets (AGENTS.md §12.5)
 *   - be derived at runtime from an environment variable, which would let a
 *     deployment silently change the contract
 *   - include a leading origin or host; the base path is relative
 *   - be duplicated as a literal in another module
 *
 * Notes
 *   Additive changes stay on v1. A breaking change introduces `/api/v2` as a
 *   new mount; it never mutates the meaning of a v1 operation
 *   (AGENTS.md §10.6, docs/10-api/README.md §1).
 *
 * Contract: AGENTS.md §10.1, §10.6; docs/10-api/README.md §1
 * Registry: docs/10-api/endpoint-registry.md
 */
