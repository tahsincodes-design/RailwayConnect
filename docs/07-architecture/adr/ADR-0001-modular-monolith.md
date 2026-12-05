# ADR-0001 — Modular monolith over microservices

- **Status:** Accepted
- **Date:** 2026-12-06
- **Deciders:** Project owner
- **Source:** `AGENTS.md` §6.1
- **Related:** [`../HLD.md`](../HLD.md), [`../LLD.md`](../LLD.md)

## Context

RailConnect has clearly separable domains — catalog, scheduling, inventory,
bookings, payments, tickets, audit. A microservice split is technically possible
but would require service discovery, network failure handling, distributed
transactions, and multiple deployments for a single-developer portfolio project.

## Alternatives considered

| Alternative | Assessment |
| --- | --- |
| Microservices per domain | Rejected. Distributed transactions across booking and payment would be far harder to make correct than the monolith's single database transaction |
| Serverless functions per endpoint | Rejected. Cold starts and per-function database connection limits complicate the exclusion-constraint design |
| Single-layer application with no module boundaries | Rejected. `AGENTS.md` §6.3 requires explicit module boundaries |
| **Modular monolith** | Adopted |

## Decision

One deployable Express API with explicit internal module boundaries, one Next.js
frontend, one PostgreSQL database.

## Rationale

- The hardest correctness problem — no overlapping seat allocation — is solved by
  a **single database transaction**. A monolith makes that trivial; microservices
  would require sagas or two-phase commit.
- Cross-module calls are in-process function calls, so there is no network
  failure mode between modules.
- A single developer can operate one API and one frontend.
- Module boundaries are still enforced in code, so a future split remains
  possible without a rewrite.

## Consequences

**Positive**

- Atomic booking and payment operations.
- Simple deployment and debugging.
- No distributed-systems failure modes.

**Negative**

- One deployment unit; a bad release affects everything.
- Module boundaries depend on discipline and review, not network isolation.
- Scaling is per-application, not per-module.

## Trade-offs

We accept weaker independent scalability and coarser failure isolation in
exchange for transactional correctness and operational simplicity. Given that
correctness of allocation is the project's central objective, this is the right
trade.
