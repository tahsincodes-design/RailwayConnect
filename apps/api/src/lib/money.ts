/**
 * money.ts — Integer minor-unit money helpers — PLACEHOLDER
 *
 * Layer:    cross-cutting utility (pure)
 * Module:   platform (src/lib)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Provide pure helpers for BDT amounts expressed as integer poisha:
 *   addition, multiplication by an integer quantity, percentage application
 *   with an explicit rounding rule, comparison, and summing a fare breakdown.
 *   All arithmetic stays in integers. Formatting to "BDT 1,250.00" happens
 *   only at the display edge (ticket render, UI payload), never in the
 *   database or in a comparison.
 *
 *   Currency is always `BDT`; the minor unit is the poisha (1 BDT = 100
 *   poisha) (BR-013).
 *
 * Depends on
 *   nothing; no I/O, no database, no configuration
 *
 * Must not
 *   - use floating point for storage, transport, or comparison (BR-013)
 *   - round by truncating a percentage silently; the rounding rule must be
 *     explicit and tested
 *   - accept a client-supplied price, total, or discount (BR-014)
 *   - reject or produce a negative fare without a documented rule allowing it
 *     (AGENTS.md §8.5)
 *   - store or return a formatted string in a domain field
 *   - assume a currency other than BDT; a second currency needs an ADR
 *
 * Notes
 *   The fare model is NOT approved. No fare-model ADR exists: AGENTS.md §19
 *   numbers a fare-model decision as ADR-006, but the real ADR register uses
 *   ADR-0006 for frontend/backend separation and no fare ADR was written
 *   (docs/10-api/endpoint-registry.md §3 and §7, CF-12). Fare data lives in
 *   `fare_rules` and `trip_fares`; the formula is not defined by this file.
 *   The tier percentages used for refunds are configuration, not constants
 *   (BR-020).
 *
 * Contract: AGENTS.md §8 BR-013/BR-014, §8.5; docs/10-api/README.md §1
 * Registry: docs/10-api/endpoint-registry.md
 */
