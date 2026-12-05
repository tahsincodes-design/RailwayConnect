# Deployment Diagrams

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** D1 — Deployment view
- **Related:** [`../architecture/README.md`](../architecture/README.md), [`../../15-infrastructure/README.md`](../../15-infrastructure/README.md), [`../../07-architecture/adr/ADR-0012-deployment.md`](../../07-architecture/adr/ADR-0012-deployment.md)

---

## 1. `D-DEPLOY-01` — C4 deployment view

```mermaid
C4Deployment
    title Deployment — RailConnect demo environment

    Deployment_Node(user, "User device", "Any modern browser") {
        Container(browser, "Browser", "HTML, CSS, JS", "Renders the interface")
    }

    Deployment_Node(vercel, "Vercel", "Free tier") {
        Container(next, "Next.js application", "Next.js App Router", "Server and client components")
    }

    Deployment_Node(render, "Render", "Free tier") {
        Container(api, "Express API", "Node.js, TypeScript", "REST /api/v1")
        Container(sweeper, "Sweeper job", "Scheduled process", "Hold expiry and reconciliation")
    }

    Deployment_Node(neon, "Neon", "Free tier PostgreSQL") {
        ContainerDb(pg, "PostgreSQL", "PostgreSQL 16+", "btree_gist required")
    }

    Rel(browser, next, "HTTPS")
    Rel(next, api, "HTTPS JSON, CORS allowlist")
    Rel(api, pg, "TLS, pooled connection")
    Rel(sweeper, pg, "TLS")
```

**Explanation.** Four nodes. The browser never reaches the database. The sweeper
shares the database with the API but not its process, so a crashed API does not
stop expiry.

**Traces:** `ADR-0012`, `AGENTS.md` §6.5, `NFR-AVAILABILITY-002`.

---

## 2. `D-DEPLOY-02` — Deployment workflow

```mermaid
flowchart LR
    A["Merge to main"] --> B["CI: lint, typecheck, unit, integration"]
    B --> C{"All green?"}
    C -->|no| X["Block merge / notify"]
    C -->|yes| D["Vercel builds frontend"]
    C -->|yes| E["Render builds API"]
    D --> F["Vercel preview or production"]
    E --> G{"Migration pending?"}
    G -->|yes| H["Run prisma migrate deploy<br/>using DIRECT_URL"]
    G -->|no| I["Start API"]
    H --> I
    I --> J["Health check /healthz"]
    J --> K{"Healthy?"}
    K -->|no| L["Rollback to previous deploy"]
    K -->|yes| M["Deployment complete"]
    F --> M
```

**Explanation.** Migrations run before the new API instance serves traffic. A
failed health check triggers rollback of the application, not of the migration —
migrations are forward-only (`AGENTS.md` §11).

**Traces:** `ADR-0012`, `15-infrastructure/README.md` §7.

**Failure path.** A migration that fails leaves the previous API version running
against the previous schema; the failed migration must be fixed forward.
