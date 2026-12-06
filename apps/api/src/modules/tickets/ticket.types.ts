/**
 * ticket.types.ts — Tickets module — TYPES (PLACEHOLDER)
 *
 * Layer:    types
 * Module:   tickets
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Define DTOs and domain types for the tickets module. Type declarations only.
 *
 * Types (illustrative names, not implemented)
 *   - TicketStatus: ISSUED | VOID | USED | EXPIRED.
 *   - TicketFormat: html | json. PDF is deliberately absent until OQ-012.
 *   - TicketDTO: pnr, passengerName, seat, travelDate, status, and the fields
 *     required to render a printable document.
 *   - TicketVerificationResult: valid, pnr, passengerName, seat, travelDate.
 *   - TicketTokenClaims: the minimum claims needed to verify a token, with no
 *     personal data beyond what the operator must see.
 *
 * Conventions
 *   - Instants are ISO 8601 UTC strings at the transport boundary; the travel
 *     date is a local service date.
 *   - No payment data and no contact details in any ticket type.
 *
 * Must not
 *   - contain runtime code or validation schemas
 *   - model the token as an authorization credential
 *
 * Rules: SEC-019, SEC-020
 * Open: OQ-012, OQ-027
 * Contract: docs/10-api/README.md §7
 * Registry: docs/10-api/endpoint-registry.md
 */
