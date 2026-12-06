/**
 * runtime-config.ts — Server-controlled operational configuration — PLACEHOLDER
 *
 * Layer:    configuration
 * Module:   platform (src/config) — values owned by the `admin` module
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Expose the *currently effective* operational configuration that is stored
 *   and versioned in the `config_versions` table and written through the
 *   `admin` module (API-ADM-06 / API-ADM-07). Values in scope:
 *     - seat hold duration (minutes, bounded 5–30)
 *     - maximum seats per booking (bounded 1–10)
 *     - refund tier percentages (schema owned by the refund policy ADR)
 *     - cancellation cutoff window
 *
 *   The API must never read these from a hardcoded constant or from the
 *   client (BR-020, BR-014). Configuration is versioned: a write creates a new
 *   version and new operations use it; historical records keep their snapshot.
 *
 * Depends on
 *   the `admin` module service interface (cross-module call, not its tables)
 *   src/db/prisma.client.ts is NOT used directly here (AGENTS.md §6.3)
 *
 * Must not
 *   - contain hardcoded fallback numbers that silently replace configuration
 *   - recompute or shorten the expiry of a hold that already exists: an
 *     existing hold keeps its stored `expires_at` (BR-007, BR-008)
 *   - accept a value from a request body, query, or header
 *   - write to `config_versions` directly; that is the `admin` module's table
 *   - cache indefinitely without a documented invalidation rule
 *
 * Notes
 *   A configuration change is a privileged action and is audited (SEC-022).
 *   The exact refund tier schema is unresolved (docs/10-api/README.md §10,
 *   OQ-005) and must not be invented here.
 *
 * Contract: AGENTS.md §8 BR-020/BR-007/BR-014; docs/10-api/README.md §8;
 *           docs/07-architecture/LLD.md §18
 * Registry: docs/10-api/endpoint-registry.md
 */
