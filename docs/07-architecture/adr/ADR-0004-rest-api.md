# ADR-0004 — REST API under `/api/v1`

- **Status:** Accepted
- **Date:** 2026-12-06
- **Deciders:** Project owner
- **Source:** `AGENTS.md` §10
- **Related:** [`../../10-api/README.md`](../../10-api/README.md)

## Context

The frontend and backend are separately deployed and must communicate over a
stable contract. The contract must be testable with Supertest, documented in
OpenAPI, and simple enough for a single developer.

## Alternatives considered

| Alternative | Assessment |
| --- | --- |
| GraphQL | Rejected. Adds schema and resolver complexity, plus query-depth abuse risk, without a demonstrated need |
| tRPC | Rejected. Couples the frontend to backend types, undermining the separate-deployment boundary |
| Server Actions only | Rejected. Not suitable for an independently deployed API or for operator and webhook clients |
| **REST + OpenAPI** | Adopted |

## Decision

A versioned REST API under `/api/v1`, JSON bodies, `camelCase` fields, ISO 8601
UTC instants, documented in OpenAPI 3.1.

## Rationale

- HTTP semantics map naturally onto the resource model (trips, holds, bookings,
  payments, tickets).
- Supertest integration tests are straightforward.
- Webhooks are naturally HTTP endpoints.
- OpenAPI provides a machine-readable contract.

## Consequences

**Positive**

- Simple, cacheable, well-understood.
- Independent evolution of frontend and backend.
- Testable at the HTTP boundary.

**Negative**

- Over-fetching and under-fetching for complex screens; may require composite
  endpoints.
- Multiple round trips for dashboards.
- Versioning discipline required for breaking changes.

## Trade-offs

We accept possible over-fetching in exchange for a contract that is easy to test,
document, and reason about under concurrency.
