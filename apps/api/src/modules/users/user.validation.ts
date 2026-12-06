/**
 * user.validation.ts — Users module — VALIDATION (PLACEHOLDER)
 *
 * Layer:    validation
 * Module:   users
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Zod schemas for profile, admin list, role-change, and status-change input.
 *   Update-profile accepts only `name` (2–100) and `phone` (7–20, digits and
 *   `+ -`); `email` and `role` are rejected. Admin list bounds `limit`, caps
 *   `q` length, and allowlists `role` and `status`. Role and status bodies use
 *   the approved enums, and `reason` is required for status changes.
 *
 * HTTP surface (declared in apps/api/src/http/router.ts)
 *   GET   /users/me            | authenticated | API-USR-01
 *   PATCH /users/me            | authenticated | API-USR-02
 *   GET   /admin/users         | ADMIN         | API-ADM-02
 *   PATCH /admin/users/{id}/role   | ADMIN     | API-ADM-03
 *   PATCH /admin/users/{id}/status | ADMIN     | API-ADM-04
 *
 * Must not
 *   - hold business rules such as the last-admin guard
 *   - decide HTTP status codes or error codes
 *   - treat a validated role as permission to change it
 *
 * Rules: SEC-005, SEC-008
 * Contract: docs/10-api/README.md §3, §8 (API-USR-02, API-ADM-02..04)
 * Registry: docs/10-api/endpoint-registry.md
 */
