/**
 * endpoint-paths.ts — Path template constants — PLACEHOLDER
 *
 * Layer:    shared/api
 * Module:   shared (packages/shared)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   The single executable home for path templates used by the API and the web
 *   client, e.g. a bookings collection template and a booking detail template
 *   built from API_BASE_PATH.
 *
 *   SOURCE OF TRUTH
 *     The canonical, human-readable registry is intended to be
 *     `docs/10-api/endpoint-registry.md` §5. That document does not exist yet.
 *     Until it does, `docs/10-api/README.md` §2 (the 47-operation catalogue)
 *     and `docs/10-api/openapi.yaml` (43 path templates) are canonical.
 *     This file must be GENERATED from that registry, never hand-maintained
 *     as a second source of truth.
 *
 * Depends on
 *   ./api-version.ts (API_BASE_PATH)
 *
 * Must not
 *   - duplicate the full 47-operation list as hand-written literals
 *   - contain a path that does not appear in the canonical registry
 *   - contain request or response schemas
 *   - import Node-only modules; this file ships to the browser
 *   - encode authorization or role information
 *
 * Notes
 *   Two path templates are duplicated by design across modules
 *   (`/admin/users`, `/admin/trains`, …). The registry records which module
 *   owns each one; this file must not.
 *
 * Contract: AGENTS.md §10.1, §12.5; docs/10-api/README.md §2
 * Registry: docs/10-api/endpoint-registry.md
 */
