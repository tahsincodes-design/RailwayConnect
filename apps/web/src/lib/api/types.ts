/**
 * types.ts — client-facing DTO aliases (PLACEHOLDER)
 *
 * Layer:    api service (client) — transport types
 * Status:   Placeholder. Comments only. No executable code, no public surface.
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   The single place the web app names the DTOs it consumes. Each alias is
 *   sourced from packages/shared (Zod schemas with inferred types) so the
 *   request and response shapes are defined once and validated at the boundary.
 *   This file adds no fields of its own.
 *
 *   Shapes it must name, per docs/10-api/README.md §3–§8
 *     - principal: userId, email, name, role
 *     - user profile: id, name, email, role, phone, createdAt
 *     - notification, station, trip detail with stops
 *       and fares, search result with classes,
 *       seat map with coaches and seats, hold with
 *       serverNow and expiresAt, booking summary and
 *       detail, payment, ticket, refund, admin user,
 *       audit entry, config, analytics summary
 *
 *   Conventions it must respect
 *     - money: integer poisha plus currency "BDT" (BR-013)
 *     - instants: ISO 8601 UTC strings in transport (BR-019)
 *     - ids: UUID v4 strings
 *     - collection meta: nextCursor is opaque or null
 *     - role: PASSENGER | RAILWAY_OPERATOR | ADMINISTRATOR, read from the
 *       server and never accepted from client input (SEC-008)
 *
 *   Until packages/shared exists (AGENTS.md §5, §15.2), these aliases cannot be
 *   declared. Do not hand-write a parallel copy of the DTOs here: a second
 *   definition will drift from the API contract.
 *
 * Must not
 *   - define server-only types: Prisma models, database rows, password hashes,
 *     session tokens, provider event payloads, or internal audit columns
 *   - widen a field to `any`, or cast unvalidated JSON into a trusted type
 *   - add client-only derived fields such as a computed total or availability
 *     (BR-014)
 *   - contain React code, components, or a client-component directive
 *
 * Contract: docs/10-api/README.md §1, §3–§8
 * Page map: docs/12-ui-ux/page-api-map.md
 */
