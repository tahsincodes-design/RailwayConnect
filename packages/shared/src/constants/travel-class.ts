/**
 * travel-class.ts — Travel class constants — PLACEHOLDER
 *
 * Layer:    shared/constants
 * Module:   shared (packages/shared)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Provide the shared home for travel class identifiers referenced by the
 *   fare model and by coach definitions.
 *
 *   The class list is defined by the fare model and the seeded `fare_rules`;
 *   do not hardcode it here. No fare-model ADR exists yet: AGENTS.md §19
 *   numbers one as ADR-006, but the real register uses ADR-0006 for
 *   frontend/backend separation (docs/10-api/endpoint-registry.md CF-12).
 *
 * Depends on
 *   nothing at this stage; the values will be generated from the fare model
 *   and the seeded `fare_rules`
 *
 * Must not
 *   - invent class identifiers before the fare model is approved
 *   - duplicate a class list that lives in the seed or in `fare_rules`
 *   - be treated as a price source; fares are computed server-side (BR-014)
 *   - be used as a client-supplied price selector
 *
 * Notes
 *   Example values appear only in documentation prose (for instance
 *   `SNIGDHA` in a search example in docs/10-api/README.md §4). An example is
 *   not a schema decision and must not be promoted into this file.
 *
 * Contract: AGENTS.md §8 BR-014; docs/10-api/README.md §4
 * Open: fare model has no ADR (AGENTS.md §19 ADR-006 is unrecorded)
 * Registry: docs/10-api/endpoint-registry.md
 */
