/**
 * ticket.repository.ts — Tickets module — REPOSITORY (PLACEHOLDER)
 *
 * Layer:    repository
 * Module:   tickets
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Prisma access to this module's own table only: tickets.
 *
 * Owned table
 *   tickets   UNIQUE(booking_id); token; token_key_id; status
 *             (ISSUED | VOID | USED | EXPIRED); issued_at; used_at
 *
 * Boundary constraints
 *   - Booking state and booking ownership are read through the bookings service
 *     interface, never by joining the bookings table here.
 *   - The token and its key id are stored, never logged. Key material lives in
 *     configuration, not in this table.
 *
 * Failure handling
 *   - A unique violation on booking_id means a ticket already exists; return the
 *     existing ticket instead of issuing a second one.
 *
 * Must not
 *   - expose a delete path; a ticket is voided by status, not removed
 *   - select or return the token to a caller that has not passed the ownership
 *     check in the service
 *
 * Rules: SEC-016, SEC-019
 * Open: OQ-012 (format), OQ-027 (token design)
 * Contract: docs/10-api/README.md §7
 * Registry: docs/10-api/endpoint-registry.md
 */
