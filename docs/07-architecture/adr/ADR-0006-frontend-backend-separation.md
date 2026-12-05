# ADR-0006 — Separate frontend and backend deployments

- **Status:** Accepted
- **Date:** 2026-12-06
- **Deciders:** Project owner
- **Source:** `AGENTS.md` §3, §5, §6
- **Related:** [`ADR-0004`](ADR-0004-rest-api.md), [`ADR-0012`](ADR-0012-deployment.md)

## Context

The approved stack names Next.js on Vercel and Express on Render. The alternative
is a single Next.js application with route handlers replacing Express.

## Alternatives considered

| Alternative | Assessment |
| --- | --- |
| Next.js only, route handlers instead of Express | Simpler deployment, but contradicts the approved stack and removes Supertest/Express integration testing from the plan |
| Express serving the Next.js build | Operationally awkward on Vercel; loses edge caching |
| **Separate Next.js and Express deployments** | Adopted |

## Decision

The frontend and backend are separate deployables in separate origins,
communicating only over the versioned REST API.

## Rationale

- Matches the approved stack and hosting choices.
- Enforces the rule that the frontend never accesses the database.
- Allows the API to be tested independently with Supertest.
- Mirrors a realistic production topology for portfolio purposes.

## Consequences

**Positive**

- Clear trust boundary between browser and business logic.
- Independent scaling and deployment.
- Database credentials never reach the frontend.

**Negative**

- CORS, cookie domain, and CSRF configuration are required.
- Two deployments to operate.
- Slightly higher latency than in-process calls.

## Trade-offs

We accept cross-origin configuration overhead in exchange for a clean security
boundary and independent testability.
