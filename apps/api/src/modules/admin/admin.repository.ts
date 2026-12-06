/**
 * admin.repository.ts — Administration module — REPOSITORY (PLACEHOLDER)
 *
 * Layer:    repository
 * Module:   admin
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Prisma access to this module's own table only: config_versions.
 *
 * Owned table
 *   config_versions   UNIQUE(key, version); key; value (jsonb); version;
 *                     effective_from; created_by; created_at
 *
 * Boundary constraints
 *   - A configuration change is an insert of a new version, never an update of
 *     an existing row.
 *   - The dashboard owns no table. This repository exposes no dashboard query;
 *     the aggregation is composed in the service from owning services.
 *   - created_by is taken from the authenticated principal, never from the
 *     request body.
 *
 * Notes
 *   - The set of configuration keys is not final (OQ-001, OQ-002). The table
 *     stores them as key/value rows, so validation belongs in the service.
 *
 * Must not
 *   - query bookings, payments, refunds, or any other module's table
 *   - delete a configuration version
 *
 * Rules: BR-020, SEC-016
 * Open: OQ-001, OQ-002
 * Contract: docs/10-api/README.md §8
 * Registry: docs/10-api/endpoint-registry.md
 */
