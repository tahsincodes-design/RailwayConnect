/**
 * ticket.validation.ts — Tickets module — VALIDATION (PLACEHOLDER)
 *
 * Layer:    validation
 * Module:   tickets
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define strict Zod schemas for ticket requests. Unknown fields are rejected
 *   (SEC-005). No business rules and no status decisions.
 *
 * Schemas to define (names illustrative, not implemented)
 *   - bookingId path parameter: UUID.
 *   - download query: format allowlist of html and json only. PDF is not
 *     permitted until OQ-012 is decided.
 *   - verify body: token string, length-bounded, no other fields accepted.
 *
 * Notes
 *   - Token format and signature checking belong to the service; this layer only
 *     enforces shape and bounds.
 *   - The token must never appear in a validation error message.
 *
 * Depends on
 *   Zod, shared primitive schemas in packages/shared where practical
 *
 * Must not
 *   - decide whether a token is valid or a booking is CONFIRMED
 *   - accept an arbitrary format string
 *
 * Rules: SEC-005, SEC-018
 * Open: OQ-012, OQ-027
 * Contract: docs/10-api/README.md §7
 * Registry: docs/10-api/endpoint-registry.md
 */
