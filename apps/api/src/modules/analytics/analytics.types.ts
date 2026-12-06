/**
 * analytics.types.ts — Analytics module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   analytics
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define aggregate DTOs for the analytics module. Type declarations only.
 *
 * Types (illustrative names, not implemented)
 *   - AnalyticsSummary: the aggregate response. Its fields are undecided; the
 *     contract calls it "aggregate metrics" without enumerating them.
 *   - MetricValue: an integer count or an integer amount in poisha. No float.
 *   - SummaryWindow: an optional time window, only if the contract later allows
 *     one.
 *
 * Conventions
 *   - Counts are non-negative integers.
 *   - Money is an integer count of poisha with currency BDT.
 *   - No passenger identifier, name, email, or phone appears in any type.
 *
 * Must not
 *   - contain runtime code or validation schemas
 *   - model a per-passenger record
 *
 * Rules: BR-013, SEC-020
 * Contract: docs/10-api/README.md §2, §8
 * Registry: docs/10-api/endpoint-registry.md
 */
