/**
 * money.ts — Pure integer money helpers (shared) — PLACEHOLDER
 *
 * Layer:    shared/domain (pure)
 * Module:   shared (packages/shared)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Browser-safe, I/O-free helpers for BDT amounts in integer poisha:
 *   add, multiply by an integer quantity, apply a percentage with an explicit
 *   rounding rule, compare, and sum a breakdown. Formatting to a display
 *   string happens only at the render edge.
 *
 *   BDT minor unit is the poisha: 1 BDT = 100 poisha (BR-013).
 *
 * Depends on
 *   nothing; no database, no environment, no Node-only module
 *
 * Must not
 *   - use floating point for storage, transport, or comparison (BR-013)
 *   - perform I/O, read configuration, or call the API
 *   - accept a client-supplied price or total (BR-014)
 *   - hide a rounding decision; the rule must be explicit and identical on
 *     both sides
 *   - be the authoritative fare calculator; the server computes the fare, the
 *     client only displays it (BR-014, BR-015)
 *
 * Notes
 *   The server-side counterpart lives at apps/api/src/lib/money.ts. Both must
 *   implement the same rounding rule; a divergence is a defect.
 *
 * Contract: AGENTS.md §8 BR-013/BR-014, §8.5, §12.5
 * Registry: docs/10-api/endpoint-registry.md
 */
