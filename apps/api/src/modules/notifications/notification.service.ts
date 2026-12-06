/**
 * notification.service.ts — Notifications module — SERVICE (PLACEHOLDER)
 *
 * Layer:    service
 * Module:   notifications
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Record in-app notifications and expose a user's own notifications. No
 *   outbound channel exists in the MVP.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts, planned)
 *   GET   /users/me/notifications      | owner | API-USR-03
 *   PATCH /users/me/notifications/{id} | owner | API-USR-04
 *
 * Business rules
 *   - In-app only. No email, SMS, push, or webhook delivery in the MVP
 *     (OQ-026). No queue or background job may be introduced without approval.
 *   - A notification is created by a domain outcome: booking confirmed, trip
 *     cancelled, refund issued. Other services call this module's interface;
 *     they never insert notification rows themselves.
 *   - Access is owner-only. Ownership is applied in the query, not by fetching
 *     and comparing (SEC-007).
 *   - Marking an already-read notification as read is a no-op success.
 *   - Payload content is minimal and never contains tokens, secrets, or
 *     unnecessary personal data.
 *
 * Transaction scope
 *   Creation is a single insert and may join the caller's transaction. Whether
 *   a notification is written before or after the triggering commit is
 *   undecided, because no event or outbox mechanism is approved.
 *
 * Depends on
 *   notification.repository, bookings, refunds, scheduling (trip cancellation)
 *
 * Must not
 *   - send email or SMS
 *   - expose another user's notification or its existence
 *   - log notification payloads
 *
 * Rules: SEC-007, SEC-019, SEC-020
 * Open: OQ-026
 * Contract: docs/10-api/README.md §3
 * Registry: docs/10-api/endpoint-registry.md
 */
