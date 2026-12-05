# ADR-0012 — Deployment architecture

- **Status:** Accepted
- **Date:** 2026-12-06
- **Deciders:** Project owner
- **Source:** `AGENTS.md` §3, §16
- **Related:** [`ADR-0006`](ADR-0006-frontend-backend-separation.md), [`../../15-infrastructure/README.md`](../../15-infrastructure/README.md)

## Context

The approved stack names Vercel for the frontend, Render for the API, and Neon
for PostgreSQL. The deployment must be reproducible, cost nothing, and make the
cross-origin cookie and CORS configuration explicit rather than accidental.

## Alternatives considered

| Alternative | Assessment |
| --- | --- |
| Single platform for all three tiers | Simpler networking, but contradicts the approved stack and removes the cross-origin realism |
| Self-hosted VPS | Requires patching, TLS, backups, and monitoring — out of scope for a solo portfolio project |
| Docker Compose only, no hosted deployment | Good for local development, but the portfolio needs a public demo |
| **Vercel + Render + Neon as approved** | Adopted |

## Decision

| Tier | Platform | Notes |
| --- | --- | --- |
| Frontend | Vercel | Next.js App Router; `NEXT_PUBLIC_API_BASE_URL` points at Render |
| API | Render | Express; health endpoint; scheduled sweeper job |
| Database | Neon | PostgreSQL; pooled connection string for runtime, direct for migrations |

Cross-origin rules:

- `CORS_ALLOWED_ORIGINS` is an explicit allowlist containing only the deployed
  frontend origin and `http://localhost:3000`.
- Cookies are `HttpOnly`, `Secure` in production, `SameSite=None` only if a
  cross-site cookie is genuinely required; otherwise `Lax` with same-site
  proxying.
- State-changing cookie-authenticated requests are protected by a strict origin
  check (`SEC-012`).

Environments:

| Environment | Frontend | API | Database |
| --- | --- | --- | --- |
| Local | `next dev` | `tsx watch` | Local PostgreSQL |
| Test | none | Supertest | Disposable PostgreSQL |
| Demo | Vercel | Render | Neon |

## Rationale

- Matches the approved stack exactly.
- Free tiers satisfy `BO-006`.
- Neon's branching and pooling suit a demo with occasional traffic.
- The cross-origin setup is a realistic constraint that forces correct CORS,
  cookie, and CSRF handling.

## Consequences

**Positive**

- Zero hosting cost.
- Realistic topology for a portfolio.
- Independent deploy and rollback per tier.

**Negative**

- Cold starts on Render free tier.
- Neon free tier has connection and storage limits.
- Cross-origin cookies are the most error-prone part of the setup.
- No staging tier on free plans; the demo environment doubles as staging.

## Trade-offs

We accept cold starts and a missing staging tier in exchange for zero cost and a
topology that mirrors production.

## Rollback

- Frontend: Vercel instant rollback to the previous deployment.
- API: Render redeploy of the previous commit.
- Database: migrations are forward-only; a failed migration is fixed with a new
  forward migration. Destructive rollback requires owner approval.
