/**
 * admin.types.ts — Administration module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   admin
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define DTOs and domain types for the administration module. Type
 *   declarations only.
 *
 * Types (illustrative names, not implemented)
 *   - AppConfig: seatHoldMinutes, maxSeatsPerBooking, refundTiers.
 *   - ConfigVersion: id, key, value, version, effectiveFrom, createdBy,
 *     createdAt.
 *   - ConfigPatch: the optional fields accepted by PATCH /admin/config.
 *   - DashboardSummary: an operational projection. Its exact fields are not
 *     specified by the contract and must not be invented here.
 *
 * Conventions
 *   - Money is an integer count of poisha with currency BDT. No float.
 *   - Instants are ISO 8601 UTC strings at the transport boundary.
 *   - refundTiers is a percentage snapshot model, not a live calculation.
 *
 * Must not
 *   - contain runtime code or validation schemas
 *   - include passenger-level personal data in a dashboard type
 *
 * Rules: BR-013, BR-020
 * Open: OQ-001, OQ-002, OQ-005
 * Contract: docs/10-api/README.md §8
 * Registry: docs/10-api/endpoint-registry.md
 */
