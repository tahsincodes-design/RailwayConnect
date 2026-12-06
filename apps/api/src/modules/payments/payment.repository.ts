/**
 * payment.repository.ts — Payments module — REPOSITORY (PLACEHOLDER)
 *
 * Layer:    repository
 * Module:   payments
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Prisma access to this module's own tables only: payments and payment_events.
 *
 * Owned tables
 *   payments         FK booking_id; CHECK(amount_minor > 0); at most one
 *                    SUCCEEDED payment per booking (partial unique index)
 *   payment_events   UNIQUE(provider, provider_event_id); append-only
 *
 * Boundary constraints
 *   - The booking status transition belongs to the bookings module and is
 *     requested through its service inside the caller's transaction. This
 *     repository never writes the bookings table.
 *   - Setting payments.status to REFUNDED is performed here only on behalf of
 *     the refunds service, which owns the refund decision.
 *   - idempotency_keys is not assigned to this module by the approved scope.
 *     Payment initiation depends on it, so its owning component is unresolved
 *     and must be confirmed before implementation.
 *
 * Failure handling
 *   - A unique violation on (provider, provider_event_id) means a duplicate
 *     event: return the stored outcome instead of inserting or transitioning.
 *   - Serialization and deadlock failures are retried only under a bounded,
 *     documented policy; no unbounded retry loop.
 *
 * Must not
 *   - store card data, PAN, CVV, full provider payloads, or secrets
 *   - expose update or delete paths for payment_events
 *   - query or join another module's tables
 *
 * Rules: BR-010, BR-013, SEC-014, SEC-016
 * Open: OQ-025, ADR-0010 (proposed)
 * Contract: docs/10-api/README.md §7
 * Registry: docs/10-api/endpoint-registry.md
 */
