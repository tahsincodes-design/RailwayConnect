/**
 * booking.service.ts — Bookings module — SERVICE (PLACEHOLDER)
 *
 * Layer:    service
 * Module:   bookings
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Convert a valid hold into a PENDING_PAYMENT booking with a server-generated
 *   PNR and a fare snapshot; read bookings with ownership scoping.
 *
 * Business rules
 *   - One hold converts to at most one booking (UNIQUE(reservation_id)).
 *   - Passenger count must equal seat count; age 0..120; type ADULT or CHILD.
 *   - PNR is generated on the server, unique, non-sequential, and contains no
 *     personal data (BR-012). A PNR collision retries the whole operation
 *     outside the transaction (PostgreSQL aborts the transaction on 23505).
 *   - Total is computed from the fares service and stored as a snapshot on the
 *     booking; it does not change retroactively (BR-015).
 *   - The booking starts PENDING_PAYMENT; only the server transitions state
 *     (BR-017). Confirmed bookings are never hard-deleted (BR-018).
 *   - A passenger may read only their own bookings; a foreign id returns 404,
 *     not 403 (SEC-007, BR-016).
 *   - Admin oversight requires OPERATOR/ADMIN read from server-side state.
 *
 * Trust boundary
 *   A client-supplied price, total, discount, role, ownership, PNR, or payment
 *   status is ignored (BR-014, SEC-008). A frontend success signal is not proof
 *   of payment.
 *
 * Transaction boundary
 *   createBooking owns one transaction. The transaction and locking strategy is
 *   NOT approved (OQ-024, OQ-025; ADR-0007 proposed). Reservation and allocation
 *   mutations go through their owning services; do not write those tables here.
 *
 * Must not
 *   - parse HTTP
 *   - write reservations, seat_allocations, payments, tickets, or refunds
 *
 * Rules: BR-012, BR-014, BR-015, BR-016, BR-017, BR-018; SEC-007, SEC-008
 * Open: OQ-024, OQ-025 (locking/atomicity not approved); ADR-0007 proposed
 * Contract: docs/10-api/README.md §6; docs/07-architecture/LLD.md §12
 * Registry: docs/10-api/endpoint-registry.md
 */
