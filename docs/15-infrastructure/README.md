# Infrastructure and DevOps Plan

- **Status:** Approved (design) / **Proposed** (provider choices)
- **Last updated:** 2026-12-06
- **Phase:** K — Infrastructure
- **Related:** [`../07-architecture/adr/ADR-0012-deployment.md`](../07-architecture/adr/ADR-0012-deployment.md), [`../07-architecture/HLD.md`](../07-architecture/HLD.md), [`../08-diagrams/deployment/README.md`](../08-diagrams/deployment/README.md), [`AGENTS.md`](../../AGENTS.md) §3

> Nothing is provisioned. No account, project, database, or pipeline exists. Every
> hostname below is a placeholder.

---

## 1. Environments

| Environment | Frontend | API | Database | Purpose | Data |
| --- | --- | --- | --- | --- | --- |
| Local | `localhost:3000` | `localhost:4000` | Local PostgreSQL | Development | Synthetic |
| Test | none | in-process (Supertest) | Disposable PostgreSQL | Automated tests | Synthetic |
| Preview | Vercel preview URL | Render preview (optional) | Neon branch | Pull-request review | Synthetic |
| Demo | Vercel production | Render web service | Neon production branch | Portfolio demo | Synthetic |

**Rules**

- Development and tests never point at the demo database (`SEC-025`).
- Preview environments are optional in the MVP; if enabled they use a Neon
  branch, never the demo branch.
- No environment uses real passenger data (`BR-DATA-003`).

---

## 2. Topology

```mermaid
flowchart TB
    subgraph Client
        B["Browser"]
    end

    subgraph Vercel["Vercel (edge + serverless)"]
        NX["Next.js App Router<br/>RSC + client components"]
    end

    subgraph Render["Render (single region)"]
        API["Express API<br/>Node LTS"]
        JOB["Scheduled job<br/>hold sweeper"]
    end

    subgraph Neon["Neon (managed PostgreSQL)"]
        POOL[("Pooled connection<br/>DATABASE_URL")]
        DIRECT[("Direct connection<br/>DIRECT_URL")]
    end

    GH["GitHub repository"]

    B -->|"HTTPS"| NX
    NX -->|"HTTPS JSON + cookie"| API
    API -->|"TLS, pooled"| POOL
    JOB -->|"TLS, pooled"| POOL
    GH -->|"build hook"| NX
    GH -->|"deploy hook"| API
    DIRECT -.->|"migrations only"| API

    NOTE["Single API instance at MVP scale.<br/>No Redis, no queue, no second region."]
    NOTE -.-> Render
```

### 2.1 Why this shape

| Choice | Reason | ADR |
| --- | --- | --- |
| Next.js on Vercel | Native App Router support, preview deployments | `ADR-0012` |
| Express on Render | Simple long-running Node process; supports a scheduled job | `ADR-0012` |
| Neon PostgreSQL | Managed, branching for preview, pooled connections | `ADR-0002` |
| No Redis | No measured need; rate limiting is in-process | `ADR-0011` |
| One region | Demo scale; latency to Bangladesh is acceptable for a portfolio | `RISK-015` |

---

## 3. Configuration

All configuration comes from environment variables. Each app owns its
environment files: `apps/api/.env` and `apps/web/.env` are local and ignored by
Git, and their adjacent `.env.example` files hold empty placeholders only
(`SEC-004`).

| Variable | Scope | Secret | Notes |
| --- | --- | --- | --- |
| `NODE_ENV` | API, web | No | `development` / `test` / `production` |
| `APP_NAME` | API, web | No | `RailConnect` |
| `APP_BASE_URL` | API | No | Public API origin |
| `WEB_ORIGIN` | API | No | Public web origin, used for CORS |
| `NEXT_PUBLIC_AUTH_URL` | Web | No | Public API origin for the auth client |
| `NEXT_PUBLIC_API_URL` | Web | No | Versioned API URL |
| `NEXT_PUBLIC_API_BASE_URL` | Web | No | Documented alias, safe to ship |
| `API_PORT` | API | No | Local only |
| `CORS_ALLOWED_ORIGINS` | API | No | Comma-separated allowlist |
| `DB_HOST` | API | No | Current pg pool host |
| `DB_PORT` | API | No | Current pg pool port |
| `DB_USER` | API | No | Current pg pool user |
| `DB_PASSWORD` | API | **Yes** | Current pg pool password |
| `DB_NAME` | API | No | Current pg pool database |
| `DATABASE_URL` | API | **Yes** | Reserved for the Prisma/Neon migration path |
| `DIRECT_URL` | API, migrations | **Yes** | Reserved for direct migrations |
| `BETTER_AUTH_SECRET` | API | **Yes** | Rotatable |
| `BETTER_AUTH_URL` | API | No | Auth base URL |
| `BETTER_AUTH_TRUSTED_ORIGINS` | API | No | Explicit list |
| `SEAT_HOLD_DURATION_MINUTES` | API | No | Seed value; runtime value lives in `config_versions` |
| `MAX_SEATS_PER_BOOKING` | API | No | Seed value |
| `PAYMENT_PROVIDER` | API | No | `sandbox` |
| `PAYMENT_SANDBOX_API_KEY` | API | **Yes** | Sandbox only |
| `PAYMENT_WEBHOOK_SECRET` | API | **Yes** | HMAC key |
| `REDIS_URL` | API | **Yes** | Unused until approved (`ADR-0011`) |

**Validation.** A Zod schema validates the environment at startup and fails fast
with a message that names the missing variable but never prints its value.

---

## 4. Build and release pipeline

```mermaid
flowchart LR
    DEV["Developer push"] --> PR["Pull request"]
    PR --> CI["CI: lint, typecheck,<br/>unit, integration,<br/>migration apply, secret scan"]
    CI -->|"fail"| STOP["Blocked"]
    CI -->|"pass"| REV["Human review"]
    REV -->|"approve"| MERGE["Merge to main"]
    MERGE --> BE["Build API image"]
    MERGE --> BF["Build web"]
    BE --> MIG["Run prisma migrate deploy"]
    MIG -->|"success"| DEPAPI["Deploy API to Render"]
    MIG -->|"failure"| HALT["Stop; keep previous release"]
    BF --> DEPWEB["Deploy web to Vercel"]
    DEPAPI --> SMOKE["Smoke test: health, search,<br/>one sandbox booking"]
    DEPWEB --> SMOKE
    SMOKE -->|"pass"| LIVE["Live"]
    SMOKE -->|"fail"| RB["Rollback"]
```

| Stage | Gate |
| --- | --- |
| Lint / typecheck | Blocking |
| Unit + integration | Blocking |
| Migration apply on an empty database | Blocking |
| Constraint existence check | Blocking |
| Secret scan | Blocking |
| E2E critical paths | Blocking on pull request |
| `npm audit` high/critical | Advisory, then blocking |
| Smoke test after deploy | Blocking; triggers rollback |

**Migrations run before the new API instance receives traffic.** A migration that
fails stops the release; the previous version stays live.

---

## 5. Database operations

| Operation | Command | Environment |
| --- | --- | --- |
| Create migration | `prisma migrate dev --name <name>` | Local |
| Apply in CI | `prisma migrate deploy` | Test, demo |
| Seed | `npm run db:seed` | Local, test, demo (idempotent) |
| Inspect | `prisma studio` | Local only |

**Forbidden.** `prisma db push` against any shared database (`AGENTS.md` §11).

### 5.1 Migration safety rules

- Every migration is reviewed and committed.
- Destructive changes (drop column, drop table, narrow a type) require a
  two-step release: add and backfill, then remove.
- The exclusion constraint migration is raw SQL and reviewed separately
  (`ADR-0009`).
- Migrations must be forward-fixable. There is no automatic down migration
  guarantee.
- A migration that acquires a long lock on a large table is split.

### 5.2 Backup and recovery

| Item | Status |
| --- | --- |
| Automated backup | Neon point-in-time recovery (provider feature) |
| Retention | **Undecided** — `OQ-028` |
| Restore drill | **Not performed** |
| RPO / RTO | **Undecided** — `OQ-028` |

Recorded as an open decision rather than assumed. No restore has been tested.

---

## 6. Scheduled work

| Job | Frequency | Mechanism | Failure behaviour |
| --- | --- | --- | --- |
| Hold sweeper | every 1–5 minutes | Render scheduled job invoking an internal endpoint | Logs a metric; correctness does not depend on it |
| Expiry reconciliation | hourly | Same | Flags anomalies for review |
| Idempotency key cleanup | daily | Same | Deletes keys past the retention window |

**Invariant.** No user-facing correctness depends on a scheduled job
(`AGENTS.md` §6.5). Every write path releases its own stale holds.

The internal endpoint requires a shared secret header and is not exposed through
CORS.

---

## 7. Observability

| Signal | Design | Status |
| --- | --- | --- |
| Structured logs | JSON with `requestId`, `route`, `status`, `durationMs` | Planned |
| Request ID | Generated or propagated; echoed in `X-Request-Id` | Planned |
| Error tracking | Provider not chosen (`OQ-030`) | **Open** |
| Metrics | Counters for holds, conflicts, payment outcomes | Planned |
| Health | `GET /health` (liveness), `GET /ready` (database reachable) | Planned |
| Uptime check | External ping on `/health` | Planned |
| Dashboards | Provider dashboards only; no custom stack | Planned |

**No third-party telemetry by default.** A dependency that phones home is
rejected (`AGENTS.md` §3.2).

**Redaction.** `Authorization`, `Cookie`, `Set-Cookie`, passwords, tokens, and
payment payloads are never logged (`SEC-019`).

---

## 8. Cost posture

| Service | Tier | Cost |
| --- | --- | --- |
| Vercel | Hobby | 0 |
| Render | Free web service | 0 |
| Neon | Free | 0 |
| Domain | Optional | Owner's choice |

**Consequences of free tiers** (stated, not hidden):

- The Render service sleeps after inactivity; the first request is slow.
- The free database has limited compute and storage.
- Cold starts make latency measurements meaningless (`RISK-015`).
- No SLA.

An exact cost model beyond "free tier" is an open decision (`OQ-031`).

---

## 9. Rollback

| Failure | Action |
| --- | --- |
| Bad web deploy | Vercel instant rollback to the previous deployment |
| Bad API deploy | Render rollback to the previous image |
| Bad migration (additive) | Forward fix; the old code tolerates the new column |
| Bad migration (destructive) | Restore from backup; requires the restore path to exist first |
| Payment webhook outage | Provider retries; events are idempotent |
| Database unavailable | API returns `503`; no partial writes |

**Rule.** Never roll back a schema by reverting a migration in production.
Roll back the application, then forward-fix the schema.

---

## 10. Runbook (planned)

| Scenario | First action | Then |
| --- | --- | --- |
| API returns `503` | Check the database connection and pool | Check Render logs by `requestId` |
| Holds not expiring | Check the sweeper job | Verify lazy release on the write path |
| Duplicate bookings reported | Query `bookings` for the same reservation | Check the exclusion constraint exists |
| Payment stuck in `PENDING` | Inspect `payment_events` | Replay the provider event |
| Seat map disagrees with hold result | Compare map query and constraint | Treat the constraint as authoritative |
| Suspected secret leak | Rotate `BETTER_AUTH_SECRET` and `PAYMENT_WEBHOOK_SECRET` | Invalidate sessions; review logs |

This runbook is a plan. It has not been exercised.

---

## 11. Infrastructure risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Free-tier cold start | Slow first request | Warm-up ping; documented limitation |
| Single API instance | Downtime during deploy | Rolling deploy by the platform; short window |
| No tested restore | Data loss on corruption | Resolve `OQ-028`; run a drill |
| In-process rate limits | Multiplied limit if scaled | Documented in `ADR-0011` |
| Neon connection limits | Pool exhaustion | Pooled connection string; bounded pool |
| Region far from users | Latency | Accepted for a demo |
