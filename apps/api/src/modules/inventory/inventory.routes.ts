/**
 * inventory.routes.ts — Inventory module — ROUTES (PLACEHOLDER)
 *
 * Layer:    routes
 * Module:   inventory
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Declare the inventory read router and delegate to the controller. The router
 *   is mounted centrally in apps/api/src/http/router.ts under /api/v1.
 *
 * Mount points
 *   GET /trips/{id}/seat-map | public | API-INV-01 | segment seat availability
 *
 *   Reserved, NOT registered: GET /trips/{id}/availability appears in LLD §10
 *   but is not one of the 43 contract paths. Do not register it without a
 *   contract change.
 *
 * Must not
 *   - validate input, apply business rules, or touch Prisma
 *   - accept a seat status, hold, or allocation from the client
 *
 * Depends on
 *   inventory.controller.ts
 *
 * Rules: BR-004, BR-005; SEC-005
 * Contract: docs/10-api/README.md §2, §5; docs/07-architecture/LLD.md §10
 * Registry: docs/10-api/endpoint-registry.md
 */
