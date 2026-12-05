# High-Level Design (HLD)

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Owner:** Project owner
- **Phase:** C1 — System architecture
- **Related:** [`LLD.md`](LLD.md), [`adr/README.md`](adr/README.md), [`../08-diagrams/README.md`](../08-diagrams/README.md), [`../09-database/README.md`](../09-database/README.md)

> Architecture style is fixed by `AGENTS.md` §6.1: **modular monolith**. This
> document does not reopen that decision; see [ADR-0001](adr/ADR-0001-modular-monolith.md).

---

## 1. System overview

RailConnect is a three-tier web application for simulated railway ticket
booking. It consists of a Next.js frontend, a stateless Express REST API, and a
PostgreSQL database, plus an internal sandbox payment component.

The API is the single source of truth for availability, fare, ownership, role,
and payment status. The frontend may cache but never decides these values
(`AGENTS.md` §6.4).

---

## 2. System boundaries

### 2.1 Inside the boundary

| Capability | Owner |
| --- | --- |
| Journey search and schedule browsing | `search` module |
| Catalog: stations, trains, routes, coaches, seats | `catalog` module |
| Trip scheduling and lifecycle | `scheduling` module |
| Segment availability, holds, allocations | `inventory` module |
| Booking lifecycle, PNR, fare snapshot | `bookings` module |
| Sandbox payments, webhooks, reconciliation | `payments` module |
| Digital tickets and verification | `tickets` module |
| Identity, sessions, roles | `auth` module (Better Auth) |
| Operator and administrator tooling | `admin` module |
| Append-only audit records | `audit` module |

### 2.2 Outside the boundary

| External element | Relationship |
| --- | --- |
| Bangladesh Railway | **None.** No integration, no affiliation, no data exchange |
| Real payment networks | **None.** Sandbox only |
| Email / SMS providers | **None in MVP** (`OQ-010`, `OQ-026`) |
| Third-party analytics | **None by default** (`NFR-PRIVACY-004`) |

---

## 3. External actors

| Actor | Type | Interacts with |
| --- | --- | --- |
| Public visitor | Human | Public catalog, search, registration |
| Passenger | Human, authenticated | Search, holds, bookings, payments, tickets, profile |
| Railway Operator | Human, authenticated | Catalog, trips, inventory, manifests, ticket verification |
| Administrator | Human, authenticated | Users, roles, fares, policies, audit, reconciliation |
| Sandbox payment component | System | Payment intents and signed events |
| Scheduler / sweeper | System | Hold expiry and reconciliation jobs |

Role definitions are canonical in [`../03-user-roles-and-permissions.md`](../03-user-roles-and-permissions.md).

---

## 4. C4 Level 1 — System context

**Diagram ID:** `D-ARCH-02`

```mermaid
C4Context
    title System Context — RailConnect

    Person(visitor, "Public Visitor", "Browses schedules without an account")
    Person(passenger, "Passenger", "Searches, books, pays, holds a ticket")
    Person(operator, "Railway Operator", "Manages catalog, trips, inventory")
    Person(admin, "Administrator", "Manages users, roles, policies, audit")

    System(railconnect, "RailConnect", "Simulated railway booking platform")

    System_Ext(sandbox, "Sandbox Payment", "Simulated provider, signed events")
    System_Ext(hosting, "Hosting Platform", "Vercel, Render, Neon")

    Rel(visitor, railconnect, "Searches schedules", "HTTPS")
    Rel(passenger, railconnect, "Books and pays", "HTTPS")
    Rel(operator, railconnect, "Operates trips", "HTTPS")
    Rel(admin, railconnect, "Administers platform", "HTTPS")
    Rel(railconnect, sandbox, "Creates intents, receives events", "HTTPS")
    Rel(railconnect, hosting, "Runs on", "Platform")

    UpdateLayoutConfig($c4ShapeInRow="4", $c4BoundaryInRow="1")
```

**Explanation.** Four human actors and two systems. The absence of a real
railway system is intentional and legally significant.

**Traces:** `NFR-LEGAL-001`, `NFR-LEGAL-002`, `BR-PAYMENT-001`.

---

## 5. C4 Level 2 — Containers

**Diagram ID:** `D-ARCH-03`

```mermaid
C4Container
    title Container Diagram — RailConnect

    Person(passenger, "Passenger")
    Person(operator, "Railway Operator")
    Person(admin, "Administrator")

    Container(web, "Web Application", "Next.js App Router, TypeScript", "Server and client components, accessible UI")
    Container(api, "REST API", "Node.js, Express, TypeScript", "Business rules, authorization, orchestration")
    Container(sweeper, "Sweeper", "Node process or scheduled job", "Hold expiry and reconciliation")
    ContainerDb(db, "Database", "PostgreSQL", "Catalog, inventory, bookings, payments, tickets, audit")

    System_Ext(sandbox, "Sandbox Payment", "Signed payment events")

    Rel(passenger, web, "Uses", "HTTPS")
    Rel(operator, web, "Uses", "HTTPS")
    Rel(admin, web, "Uses", "HTTPS")
    Rel(web, api, "Calls", "JSON over HTTPS")
    Rel(api, db, "Reads and writes", "SQL via Prisma")
    Rel(sweeper, db, "Expires holds, reconciles", "SQL")
    Rel(api, sandbox, "Creates intent", "HTTPS")
    Rel(sandbox, api, "Posts signed event", "HTTPS webhook")

    UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

**Explanation.** The sweeper is drawn separately because `AGENTS.md` §6.5
requires time-based work not to depend on a user request. Whether it is a
separate process, a scheduled job, or an in-process interval is `OQ-024`-adjacent
and recorded in ADR-0008.

**Traces:** `AGENTS.md` §6.5, `FR-INVENTORY-004`, `BR-RESERVATION-008`.

---

## 6. C4 Level 3 — Components of the API

**Diagram ID:** `D-ARCH-04`

```mermaid
flowchart TB
    subgraph API["REST API (Express, /api/v1)"]
        MW["Middleware<br/>requestId, CORS, Helmet,<br/>rate limit, body limit, auth"]
        RT["Routers<br/>parse HTTP only"]
        VAL["Validation<br/>Zod schemas"]
        AUTHZ["Authorization<br/>role + ownership"]
        subgraph SVC["Services (business rules)"]
            S1["auth"]
            S2["users"]
            S3["catalog"]
            S4["scheduling"]
            S5["search"]
            S6["inventory"]
            S7["bookings"]
            S8["payments"]
            S9["tickets"]
            S10["admin"]
            S11["audit"]
        end
        ERR["Central error handler<br/>safe error contract"]
        REPO["Data access<br/>Prisma + reviewed raw SQL"]
    end

    DB[("PostgreSQL")]
    MW --> RT --> VAL --> AUTHZ --> SVC
    SVC --> REPO --> DB
    SVC --> ERR
    S11 -.-> DB
```

**Explanation.** Requests flow strictly inward: HTTP → validation →
authorization → service → data access. Services never call each other's tables;
cross-module calls go through the owning service interface (`AGENTS.md` §6.3).

**Traces:** `AGENTS.md` §6.3, §12.4; `NFR-SECURITY-002`.

---

## 7. Three-tier architecture

| Tier | Responsibility | Technology | Stateless? |
| --- | --- | --- | --- |
| Presentation | Rendering, interaction, client caching | Next.js App Router, Tailwind, shadcn/ui | Yes (server components) |
| Application | Business rules, authorization, transactions | Express, TypeScript, Zod | Yes |
| Data | Persistence and constraints | PostgreSQL, Prisma | N/A |

No business rule may live in the presentation tier. `AGENTS.md` §6.4: the
frontend is never a source of truth for price, role, ownership, availability, or
payment status.

---

## 8. Frontend architecture

**Diagram ID:** `D-ARCH-07`

```mermaid
flowchart LR
    subgraph Browser
        RSC["Server Components<br/>default"]
        CC["Client Components<br/>'use client' only when needed"]
        TQ["TanStack Query<br/>server-state cache"]
        RHF["React Hook Form + Zod"]
    end
    API["REST API /api/v1"]
    RSC -->|fetch on server| API
    CC -->|fetch on client| API
    CC --> TQ
    CC --> RHF
    RHF -->|validated payload| API
```

| Concern | Decision |
| --- | --- |
| Default rendering | React Server Components |
| Client state | TanStack Query for server state; no global store |
| Forms | React Hook Form with Zod resolvers |
| Styling | Tailwind tokens; shadcn/ui primitives |
| Icons | Lucide React |
| Auth | Session cookie; server verifies on every protected call |
| Secrets | Never in `NEXT_PUBLIC_*` |

**Traces:** `AGENTS.md` §12.3; `NFR-USABILITY-004`, `NFR-SECURITY-003`.

---

## 9. Backend architecture

### 9.1 Layering

```text
route / controller  ->  validation  ->  service / use case  ->  data access
```

| Layer | Allowed to | Forbidden |
| --- | --- | --- |
| Route | Parse HTTP, apply middleware, delegate | Business logic, direct Prisma calls |
| Validation | Parse and reject input with Zod | Database access |
| Service | Business rules, transactions, authorization on domain state | HTTP types |
| Data access | Prisma queries, reviewed raw SQL | Business decisions |

### 9.2 Module dependency rule

```mermaid
flowchart TD
    A["auth"] --> U["users"]
    U --> B["bookings"]
    B --> I["inventory"]
    B --> P["payments"]
    P --> T["tickets"]
    S["search"] --> C["catalog"]
    S --> SC["scheduling"]
    I --> SC
    AD["admin"] --> U
    AD --> C
    AD --> P
    AU["audit"] -.->|append-only| ALL["all modules"]
```

Arrows mean "may call the owning service interface". A module may never write
directly to another module's tables (`AGENTS.md` §6.3).

**Traces:** `NFR-MAINTAINABILITY-002`.

---

## 10. Database architecture

| Concern | Decision | Source |
| --- | --- | --- |
| Engine | PostgreSQL only | `AGENTS.md` §11 |
| Access | Prisma for CRUD; reviewed raw SQL for constraints Prisma cannot express | `AGENTS.md` §11 |
| Seat overlap | Exclusion constraint with `btree_gist` and `int4range` | `AGENTS.md` §8.2 |
| Money | Integer poisha, currency `BDT` | `AGENTS.md` §8.5 |
| Time | `timestamptz` UTC; local service date separate | `AGENTS.md` §8.5 |
| Migrations | Committed; `migrate deploy` in deployed environments | `AGENTS.md` §11 |

Full design: [`../09-database/README.md`](../09-database/README.md).

---

## 11. Authentication architecture

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant W as Next.js
    participant A as Express API
    participant BA as Better Auth
    participant DB as PostgreSQL

    B->>W: Submit credentials
    W->>A: POST /api/v1/auth/login
    A->>BA: Verify credentials
    BA->>DB: Load account, verify hash
    DB-->>BA: Account row
    BA-->>A: Session + cookie
    A-->>B: Set-Cookie (HttpOnly, Secure, SameSite) + profile
    B->>W: Request protected page
    W->>A: GET /api/v1/bookings (cookie)
    A->>BA: Resolve session
    BA->>DB: Session + role lookup
    DB-->>BA: Session, role
    BA-->>A: Authenticated principal
    A->>A: Authorize role + ownership
    A-->>W: 200 data
```

| Property | Requirement |
| --- | --- |
| Auth authority | One authority; no split sessions (`OQ-023`-adjacent, ADR-0005) |
| Role source | Database, every decision (`BR-AUTH-002`) |
| Cookie | `HttpOnly`, `Secure` in production, `SameSite` appropriate |
| Revocation | Server-side session revocation supported |
| Password | Better Auth hashing; no custom cryptography |

**Open:** exact Express integration surface (`RISK-004`).

---

## 12. Payment architecture

```mermaid
flowchart LR
    P["Passenger"] -->|1. initiate| API["API: payments"]
    API -->|2. create intent<br/>amount from server| SB["Sandbox provider"]
    SB -->|3. signed event| WH["API: webhook"]
    WH -->|4. verify signature,<br/>timestamp, amount,<br/>currency, reference| V{"Valid?"}
    V -->|no| REJ["Reject + log<br/>no state change"]
    V -->|yes| IDEM{"Event ID<br/>seen?"}
    IDEM -->|yes| DUP["Return prior outcome"]
    IDEM -->|no| TX["Transaction:<br/>insert event,<br/>confirm or reconcile"]
    TX -->|hold valid| OK["Booking CONFIRMED<br/>ticket generated"]
    TX -->|hold expired| REC["Reconcile:<br/>rebook if free,<br/>else refund or review"]
```

**Non-negotiable:** a frontend success redirect is never proof of payment
(`BR-PAYMENT-003`). Duplicate events return the prior outcome
(`BR-PAYMENT-006`).

**Traces:** `FR-PAYMENT-001`–`FR-PAYMENT-005`, `NFR-SECURITY-007`.

---

## 13. Notification architecture

**Out of MVP.** `OQ-026` defers outbound email and SMS. The `notifications`
table exists to record in-app events (booking confirmed, trip cancelled,
refund issued) so a future channel can be added without a schema change.

```mermaid
flowchart LR
    EV["Domain event<br/>booking.confirmed, trip.cancelled, refund.issued"] --> N["notifications table<br/>in-app record"]
    N --> UI["Passenger dashboard"]
    N -.->|deferred| EXT["Email / SMS provider"]
```

**Traces:** `OQ-010`, `OQ-026`.

---

## 14. Ticket generation architecture

```mermaid
flowchart LR
    C["Booking CONFIRMED"] --> G["tickets service"]
    G --> SNAP["Ticket snapshot<br/>PNR, passenger, seat, fare"]
    G --> TOK["HMAC-SHA256 token<br/>versioned key id"]
    SNAP --> DB[("tickets")]
    TOK --> DB
    DB --> R["Printable HTML view"]
    DB --> V["Operator verification<br/>signature + live status"]
```

| Property | Requirement |
| --- | --- |
| Generation | Only for `CONFIRMED` bookings (`BR-TICKET-001`) |
| Idempotency | One ticket per booking (`UNIQUE(booking_id)`) |
| Token | Tamper-evident; identifies the ticket, grants no access (`OQ-027`) |
| Validity | Derived from booking and trip status, not the snapshot alone |

---

## 15. Module communication

| Pattern | Rule |
| --- | --- |
| Synchronous in-process calls | Default. Service interface only |
| Database transactions | Owned by the initiating service |
| Cross-module writes | Forbidden; call the owner |
| Events | Not used in MVP (no queue, no Redis) |
| Background work | Sweeper, not request-triggered |

`AGENTS.md` §6.1 forbids queues and event buses without demonstrated need.

---

## 16. External service integrations

| Service | Direction | Auth | Failure behaviour |
| --- | --- | --- | --- |
| Sandbox payment | Outbound intent, inbound webhook | HMAC signature + timestamp | Reject, log, no state change; retry only for transient errors |
| Vercel | Hosting | Platform | Static failure; no data loss |
| Render | API hosting | Platform | Cold start; API unavailable |
| Neon | Database | Connection string in secret store | API returns `503`; no partial writes |

No other integrations exist. There is no railway API.

---

## 17. Infrastructure architecture

```mermaid
flowchart TB
    U["Users"] -->|HTTPS| V["Vercel<br/>Next.js"]
    V -->|HTTPS JSON| R["Render<br/>Express API"]
    R -->|TLS| N[("Neon<br/>PostgreSQL")]
    SCH["Render scheduled job<br/>sweeper"] -->|TLS| N
    SB["Sandbox payment"] -->|webhook| R
```

| Environment | Frontend | API | Database |
| --- | --- | --- | --- |
| Local | `next dev` | `tsx watch` | Local PostgreSQL |
| Test | None | Supertest against app | Disposable PostgreSQL |
| Demo | Vercel | Render | Neon |

Full detail: [`../15-infrastructure/README.md`](../15-infrastructure/README.md).

---

## 18. Architectural constraints

| ID | Constraint |
| --- | --- |
| `AC-001` | One API deployment; no microservices |
| `AC-002` | API stateless except the database |
| `AC-003` | No Redis, queue, or event bus in the MVP |
| `AC-004` | Database enforces seat-overlap |
| `AC-005` | Frontend never decides price, role, ownership, availability, payment status |
| `AC-006` | All money is integer poisha |
| `AC-007` | All instants stored UTC |
| `AC-008` | One auth authority |
| `AC-009` | Every protected endpoint checks authentication, permission, and ownership |
| `AC-010` | No real payment credentials or passenger data |

---

## 19. Scalability considerations

| Dimension | MVP position | Growth path |
| --- | --- | --- |
| API | Stateless, horizontally scalable | Add instances behind the platform |
| Database | Single primary | Read replica for search if measured |
| Search | Indexed queries on small dataset | Materialised availability summary |
| Holds | Row-level locking | Partition by service date |
| Sweeper | Single scheduled job | Idempotent; safe to run concurrently |
| Caching | None | Redis only with a measured need (`ADR-0011`) |

No caching layer is introduced speculatively (`AGENTS.md` §2.2).

---

## 20. Failure boundaries

| Failure | Blast radius | Behaviour |
| --- | --- | --- |
| Sandbox unavailable | Payment initiation only | `503`; hold remains until expiry |
| Database unavailable | Whole API | `503`; no partial writes |
| Sweeper down | Stale holds persist | Lazy expiry on every write path keeps inventory correct |
| Frontend down | UI only | API unaffected |
| Auth unavailable | Protected routes | `401`/`503`; public search still works |
| Webhook replay | Payment module | Idempotent; prior outcome returned |
| Deadlock | One transaction | Bounded retry, then `409` |

The critical property: **no single failure can produce an overlapping
allocation**, because the database is the final authority.

---

## 21. Related documents

- [`LLD.md`](LLD.md) — module-level design
- [`adr/README.md`](adr/README.md) — decision records
- [`../08-diagrams/README.md`](../08-diagrams/README.md) — diagram gallery
- [`../09-database/README.md`](../09-database/README.md) — data design
- [`../10-api/README.md`](../10-api/README.md) — API contracts
- [`../13-security/README.md`](../13-security/README.md) — security architecture
