# Architecture Diagrams

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** D1 — System architecture diagrams
- **Related:** [`../README.md`](../README.md), [`../../07-architecture/HLD.md`](../../07-architecture/HLD.md), [`../../07-architecture/LLD.md`](../../07-architecture/LLD.md)

> **Reuse policy.** Four of the ten required architecture views already exist in
> [`HLD.md`](../../07-architecture/HLD.md) and are not duplicated here. This page
> documents the inventory and provides the views that HLD does not contain.
> Duplicating a diagram creates two sources of truth that drift.

---

## 1. Inventory of D1 views

| # | Required view | Diagram ID | Location | Note |
| --- | --- | --- | --- | --- |
| 1 | System context | `D-ARCH-01` | this page §2 | Logical view of actors and systems |
| 2 | C4 Level 1 — Context | `D-ARCH-02` | [HLD §4](../../07-architecture/HLD.md#4-c4-level-1--system-context) | Reused |
| 3 | C4 Level 2 — Containers | `D-ARCH-03` | [HLD §5](../../07-architecture/HLD.md#5-c4-level-2--containers) | Reused |
| 4 | C4 Level 3 — Components | `D-ARCH-04` | [HLD §6](../../07-architecture/HLD.md#6-c4-level-3--components-of-the-api) | Reused |
| 5 | High-level architecture | `D-ARCH-05` | this page §3 | Tier view |
| 6 | Backend component | `D-ARCH-06` | this page §4 | Request pipeline and modules |
| 7 | Frontend architecture | `D-ARCH-07` | [HLD §8](../../07-architecture/HLD.md#8-frontend-architecture) | Reused |
| 8 | Infrastructure architecture | `D-ARCH-08` | this page §5 | Hosting and network |
| 9 | Deployment | `D-DEPLOY-01` | [`../deployment/README.md`](../deployment/README.md) | C4 deployment view |
| 10 | External service integration | `D-ARCH-09` | this page §6 | Sandbox payment only |

**Total D1 views: 10. Newly authored on this page: 5. Reused from HLD: 5.**

---

## 2. `D-ARCH-01` — System context (logical)

Purpose: show who uses the system and what crosses the system boundary, at a
level a non-engineer can read.

```mermaid
flowchart TB
    subgraph People["Human actors"]
        V["Public Visitor<br/>unauthenticated"]
        P["Passenger<br/>PASSENGER"]
        O["Railway Operator<br/>RAILWAY_OPERATOR"]
        A["Administrator<br/>ADMINISTRATOR"]
    end

    subgraph RC["RailConnect system boundary"]
        WEB["Web application<br/>Next.js"]
        API["REST API<br/>Express /api/v1"]
        DB[("PostgreSQL<br/>Neon")]
        SW["Sweeper<br/>hold expiry, reconciliation"]
    end

    SB["Sandbox payment<br/>internal mock"]
    HOST["Hosting<br/>Vercel, Render, Neon"]

    V -->|"browse, search"| WEB
    P -->|"search, hold, book, pay, ticket"| WEB
    O -->|"catalog, trips, manifests"| WEB
    A -->|"users, roles, policy, audit"| WEB

    WEB -->|"JSON over HTTPS"| API
    API -->|"SQL via Prisma"| DB
    SW -->|"expire, reconcile"| DB
    API -->|"create intent"| SB
    SB -->|"signed webhook"| API
    RC -.->|"runs on"| HOST
```

**Explanation.** The absence of a railway system is deliberate: RailConnect has
no integration with Bangladesh Railway and no real payment network. Both
absences are product requirements, not omissions.

**Traces:** `NFR-LEGAL-001`, `NFR-LEGAL-002`, `BR-PAYMENT-001`, `BR-RESERVATION-008`.

**Failure paths.** If the sandbox is unavailable, payment initiation returns
`503` and the hold remains until expiry. If the database is unavailable, the API
returns `503` with no partial writes. If the sweeper is down, lazy expiry on
write paths keeps inventory correct.

---

## 3. `D-ARCH-05` — High-level three-tier architecture

Purpose: show the tier boundaries and the direction of dependency.

```mermaid
flowchart TB
    subgraph T1["Presentation tier — stateless"]
        direction LR
        RSC["Server Components"]
        CC["Client Components"]
        UI["Tailwind + shadcn/ui"]
    end

    subgraph T2["Application tier — stateless"]
        direction LR
        MW["Middleware<br/>requestId, CORS, Helmet,<br/>rate limit, body limit"]
        RT["Routers"]
        VAL["Zod validation"]
        AZ["Authorization"]
        SVC["Domain services"]
        REPO["Data access"]
    end

    subgraph T3["Data tier — stateful"]
        PG[("PostgreSQL<br/>constraints are the final authority")]
    end

    T1 -->|"HTTPS JSON"| T2
    T2 -->|"parameterised SQL"| T3

    NOTE["Rule: no business rule in T1;<br/>no HTTP types in services;<br/>no business decision in REPO"]
    NOTE -.-> T1
    NOTE -.-> T2
```

**Explanation.** Dependencies point inward. The presentation tier may cache but
never decides price, role, ownership, availability, or payment status
(`AGENTS.md` §6.4).

**Traces:** `AGENTS.md` §6.3, §6.4; `NFR-MAINTAINABILITY-002`, `NFR-SECURITY-002`.

---

## 4. `D-ARCH-06` — Backend component diagram

Purpose: show the request pipeline, the module set, and the two cross-cutting
side channels (audit and error handling).

```mermaid
flowchart TB
    REQ["HTTP request"] --> MW["Middleware<br/>requestId, CORS, Helmet,<br/>rate limit, body limit"]
    MW --> RT["Router"]
    RT --> VAL["Zod schema"]
    VAL -->|invalid| ERR
    VAL --> AZ["Authorization<br/>authentication + permission + ownership"]
    AZ -->|denied| ERR

    AZ --> MODS

    subgraph MODS["Domain services"]
        direction LR
        M1["auth"]
        M2["users"]
        M3["catalog"]
        M4["scheduling"]
        M5["search"]
        M6["inventory"]
        M7["bookings"]
        M8["payments"]
        M9["tickets"]
        M10["admin"]
    end

    MODS --> TX["Transaction boundary<br/>owned by initiating service"]
    TX --> REPO["Prisma + reviewed raw SQL"]
    REPO --> PG[("PostgreSQL")]
    MODS -.->|"append-only"| AUD["audit"]
    AUD --> PG
    MODS -->|"typed domain error"| ERR["Central error handler<br/>safe contract, no stack traces"]
    ERR --> RES["HTTP response<br/>+ requestId"]
```

**Explanation.** Validation precedes authorization so a malformed request never
reaches a permission check. Audit is append-only and is written inside the same
transaction as the privileged action it records.

**Traces:** `AGENTS.md` §6.3, §12.4; `SEC-005`, `SEC-006`, `SEC-007`, `SEC-018`, `SEC-022`.

**Failure paths.** Validation failure → `400`. Authentication failure → `401`.
Permission failure → `403`, or `404` when revealing existence would leak data
(`SEC-007`). Business conflict → `409`. Business rule violation → `422`.
Dependency down → `503`.

---

## 5. `D-ARCH-08` — Infrastructure architecture

Purpose: show the deployed network topology and which connections are
TLS-protected.

```mermaid
flowchart TB
    subgraph Internet
        U["Users"]
    end

    subgraph Vercel["Vercel (edge + serverless)"]
        NX["Next.js App Router"]
    end

    subgraph Render["Render"]
        API["Express API<br/>stateless"]
        JOB["Scheduled job<br/>sweeper"]
    end

    subgraph Neon["Neon"]
        PGP[("Primary PostgreSQL")]
    end

    SB["Sandbox payment<br/>in-process module"]

    U -->|"HTTPS"| NX
    NX -->|"HTTPS JSON<br/>CORS allowlist"| API
    API -->|"TLS, pooled connection"| PGP
    JOB -->|"TLS"| PGP
    API -->|"in-process call"| SB
    SB -->|"HTTPS webhook<br/>HMAC signed"| API

    MIG["Migration runner<br/>direct connection"] -->|"TLS"| PGP
```

**Explanation.** The runtime uses a pooled connection; migrations use the direct
connection string (`DIRECT_URL`) because pooled connections do not support all
migration operations. The sandbox payment component is in-process, so its
"webhook" is an internal HTTPS call to the same API — realistic in shape, free of
external dependency.

**Traces:** `ADR-0012`, `AGENTS.md` §16; `SEC-009`, `SEC-021`.

**Trust boundaries.** Browser → Vercel: untrusted input. Vercel → Render:
cross-origin, requires CORS and CSRF controls. Render → Neon: trusted network
with credentials from the secret store. Sandbox → API: untrusted payload,
verified by signature.

---

## 6. `D-ARCH-09` — External service integration

Purpose: show every outbound dependency and what happens when it fails.

```mermaid
flowchart LR
    API["API"]

    subgraph Integrations["External integrations (all optional except the database)"]
        SB["Sandbox payment<br/>HMAC, replayable"]
        EMAIL["Email provider<br/>DEFERRED — not in MVP"]
        SMS["SMS gateway<br/>DEFERRED — not in MVP"]
        APM["APM / error tracking<br/>DEFERRED — logs only"]
    end

    API -->|"create intent"| SB
    SB -->|"signed event"| API
    API -.->|"OQ-010"| EMAIL
    API -.->|"OQ-026"| SMS
    API -.->|"OQ-030"| APM

    NO["No railway API.<br/>No real payment network.<br/>No analytics by default."]
    NO -.-> Integrations
```

**Explanation.** Only the sandbox integration is implemented in the MVP. The
dashed edges are documented deferrals, not stubs. There is no railway API
integration of any kind.

**Traces:** `OQ-010`, `OQ-026`, `OQ-030`, `NFR-PRIVACY-004`, `NFR-LEGAL-001`.

**Failure behaviour.**

| Integration | Down | Effect |
| --- | --- | --- |
| Sandbox | unavailable | Payment initiation `503`; hold expires normally |
| Email / SMS | not integrated | No effect; in-app notification record only |
| APM | not integrated | No effect; structured logs remain |

---

## 7. Consistency notes

- Every diagram uses the module names from `AGENTS.md` §6.2 and the terms from
  §7. No diagram invents a module.
- `Reservation` (the hold) and `Booking` are distinct in every diagram, matching
  the separate state machines.
- The database is drawn as the final authority wherever allocation appears.
