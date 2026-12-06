/**
 * prisma.client.ts — Single Prisma client instance — PLACEHOLDER
 *
 * Layer:    data access (client lifecycle only)
 * Module:   platform (src/db)
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Own exactly one Prisma client for the process, created from the pooled
 *   runtime connection string (DATABASE_URL, not the migration-only
 *   DIRECT_URL). Expose it to repositories, expose its lifecycle
 *   (connect / disconnect) to the bootstrap and shutdown path, and nothing
 *   else.
 *
 * Depends on
 *   src/config/env.ts (validated connection configuration)
 *
 * Must not
 *   - contain queries, model definitions, schema, or migrations; those live
 *     in module repositories and prisma/migrations (AGENTS.md §6.3, §11)
 *   - construct more than one client, including per request or per module
 *   - log the connection string, its host, or its parameters (SEC-003)
 *   - be imported by the web application; the API is the only component that
 *     talks to PostgreSQL (AGENTS.md §5)
 *   - use the migration credential at runtime (SEC-021)
 *   - enable query logging that could include parameter values in
 *     environments with real-looking data
 *
 * Notes
 *   Serialization and unique-constraint failures must be handled explicitly
 *   and, where retried, retried only with a bounded attempt count
 *   (AGENTS.md §12.4). Connection exhaustion on a serverless-style deployer is
 *   a known operational risk to be documented before M13.
 *
 * Contract: AGENTS.md §5, §11, §12.4, §16; docs/13-security/README.md §8
 * Registry: docs/10-api/endpoint-registry.md
 */
