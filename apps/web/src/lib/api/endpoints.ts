/**
 * endpoints.ts — path template registry re-export (PLACEHOLDER)
 *
 * Layer:    api service (client) — path templates only
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   The single client-side source of endpoint path templates. Intended to
 *   re-export the templates defined in
 *   packages/shared/src/api/endpoint-paths.ts, so the frontend and the API
 *   agree on one literal string per operation.
 *
 *   Rule: a component or service never hardcodes a path string. It imports a
 *   template from here and passes it to client.ts. A path typed inline in a
 *   feature file is a defect.
 *
 * Source of truth (read this before editing anything here)
 *   - docs/10-api/endpoint-registry.md is the human-readable registry: module
 *     ownership, route file, mount point, and operation IDs.
 *   - docs/10-api/README.md §2 (47 operations across 43 paths) and
 *     docs/10-api/openapi.yaml remain the wire contract. If the registry and
 *     the contract disagree on a path, method, role, or status, the contract
 *     wins and the registry is defective.
 *   - packages/shared/src/api/endpoint-paths.ts is the planned single source of
 *     the literal templates. It is a placeholder today, and the shared package
 *     is not yet approved as a scaffold (AGENTS.md §5, §15.2).
 *
 * Coverage note
 *   46 of the 47 catalogue operations are assigned to exactly one service file
 *   in apps/web/src/lib/api/. The one exception is API-PAY-03
 *   (POST /webhooks/payment), which is provider-only and must never be called
 *   from the browser.
 *   The 12 catalog and scheduling writes used by pages P-17…P-20 live in
 *   catalog.api.ts (API-CAT-03…API-CAT-10) and scheduling.api.ts
 *   (API-SCH-01…API-SCH-04).
 *
 * Must not
 *   - contain a request implementation, React code, or business rules
 *   - contain the provider-only webhook path, which must never be reachable
 *     from the browser
 *   - contain the deferred password-recovery paths (OQ-010)
 *
 * Contract: docs/10-api/README.md §2
 * Registry: docs/10-api/endpoint-registry.md
 * Page map: docs/12-ui-ux/page-api-map.md
 */
