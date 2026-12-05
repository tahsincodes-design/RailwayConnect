# UML Diagrams

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** D2 — UML diagrams
- **Related:** [`../README.md`](../README.md), [`../sequence/README.md`](../sequence/README.md), [`../state-machines/README.md`](../state-machines/README.md)

> Sequence diagrams and state machines are UML too, but they live in their own
> directories because there are many of them. This page covers the structural
> and behavioural views: use case, class, activity, component, deployment.

---

## 1. Inventory

| # | Required view | Diagram ID | Location | Notation |
| --- | --- | --- | --- | --- |
| 1 | Use case diagram | `D-UML-01` | §2 | PlantUML |
| 2 | Domain class diagram | `D-UML-02` | §3 | Mermaid `classDiagram` |
| 3 | Activity diagram | `D-UML-03` | §4 | Mermaid `flowchart` |
| 4 | Component diagram | `D-UML-04` | §5 | Mermaid `flowchart` |
| 5 | Deployment diagram | `D-UML-05` | §6 | Mermaid `flowchart` |
| 6 | Sequence diagrams (14) | `D-SEQ-01`…`14` | [`../sequence/`](../sequence/README.md) | Mermaid `sequenceDiagram` |
| 7 | State machines (7) | `D-STATE-01`…`07` | [`../state-machines/`](../state-machines/README.md) | Mermaid `stateDiagram-v2` |

**Why PlantUML for the use case diagram:** Mermaid has no native use-case
diagram type. Rendering actors as flowchart nodes would misrepresent the
notation. PlantUML is used only where Mermaid is inadequate, per the milestone
brief.

---

## 2. `D-UML-01` — Use case diagram

Purpose: show which actor may invoke which use case, across all three roles.

```plantuml
@startuml
left to right direction
skinparam packageStyle rectangle
skinparam actorStyle awesome

actor "Public Visitor" as V
actor "Passenger" as P
actor "Railway Operator" as O
actor "Administrator" as A

rectangle "RailConnect" {
  usecase "UC-001\nRegister account" as U1
  usecase "UC-002\nLog in" as U2
  usecase "UC-003\nSearch journeys" as U3
  usecase "UC-004\nView trip details" as U4
  usecase "UC-005\nSelect seats" as U5
  usecase "UC-006\nHold seats" as U6
  usecase "UC-007\nCreate booking" as U7
  usecase "UC-008\nPay (sandbox)" as U8
  usecase "UC-009\nView digital ticket" as U9
  usecase "UC-010\nCancel booking" as U10
  usecase "UC-011\nManage own bookings" as U11
  usecase "UC-012\nManage catalog and trips" as U12
  usecase "UC-013\nVerify ticket" as U13
  usecase "UC-014\nAdminister users and policy" as U14
}

V --> U1
V --> U2
V --> U3
V --> U4

P --> U3
P --> U4
P --> U5
P --> U6
P --> U7
P --> U8
P --> U9
P --> U10
P --> U11

O --> U12
O --> U13
O --> U3

A --> U14
A --> U12
A --> U13

U6 .> U5 : <<include>>
U7 .> U6 : <<include>>
U8 .> U7 : <<include>>
U9 .> U8 : <<include>>
U10 .> U9 : <<extend>>

note right of U14
  Administrator does NOT book
  as a passenger (OQ-017).
end note
@enduml
```

**Explanation.** Four actors, fourteen use cases. `UC-006` includes `UC-005`
because a hold requires a seat selection; `UC-008` includes `UC-007` because
payment requires a booking. `UC-010` extends `UC-009` because cancellation is an
optional variation of holding a ticket.

**Traces:** `UC-001`–`UC-014` in [`../../04-use-cases-and-user-stories.md`](../../04-use-cases-and-user-stories.md); `AC-AUTHZ-001`–`AC-AUTHZ-015`.

**Failure paths.** A use case invoked by an unauthorised actor is rejected
server-side with `403`, or `404` where existence itself is sensitive. The
diagram shows *permission*, not *availability* — a passenger may be permitted to
cancel yet still be refused by the cancellation window.

---

## 3. `D-UML-02` — Domain class diagram

Purpose: show the domain entities, their key attributes, and their cardinalities.

```mermaid
classDiagram
    direction TB

    class User {
        +UUID id
        +string email
        +string name
        +Role role
        +UserStatus status
        +datetime createdAt
    }

    class Station {
        +UUID id
        +string code
        +string name
        +boolean active
    }

    class Train {
        +UUID id
        +string trainNumber
        +string name
        +boolean active
    }

    class Route {
        +UUID id
        +string name
        +int version
    }

    class RouteStop {
        +UUID id
        +int sequence
        +int arrivalOffsetMin
        +int departureOffsetMin
        +int dayOffset
    }

    class Trip {
        +UUID id
        +date serviceDate
        +TripStatus status
        +datetime departureAt
        +datetime arrivalAt
    }

    class Coach {
        +UUID id
        +string code
        +CoachClass travelClass
        +int capacity
    }

    class Seat {
        +UUID id
        +string label
        +int row
        +int column
        +boolean accessible
    }

    class Reservation {
        +UUID id
        +ReservationStatus status
        +datetime expiresAt
        +datetime createdAt
    }

    class SeatAllocation {
        +UUID id
        +int originStopSequence
        +int destinationStopSequence
        +AllocationStatus status
        +datetime expiresAt
    }

    class Booking {
        +UUID id
        +string pnr
        +BookingStatus status
        +int totalMinor
        +string currency
        +datetime createdAt
    }

    class Passenger {
        +UUID id
        +string fullName
        +int age
        +PassengerType type
    }

    class BookingSeat {
        +UUID id
        +int fareMinor
    }

    class Payment {
        +UUID id
        +int amountMinor
        +string currency
        +PaymentStatus status
        +string providerReference
    }

    class PaymentEvent {
        +UUID id
        +string providerEventId
        +string eventType
        +datetime occurredAt
    }

    class Ticket {
        +UUID id
        +string token
        +datetime issuedAt
        +TicketStatus status
    }

    class Refund {
        +UUID id
        +int amountMinor
        +RefundStatus status
        +string reason
    }

    class AuditLog {
        +UUID id
        +string action
        +string targetType
        +string outcome
        +datetime occurredAt
    }

    User "1" --> "0..*" Booking : owns
    User "1" --> "0..*" Reservation : creates
    Station "1" --> "0..*" RouteStop : appears in
    Route "1" --> "2..*" RouteStop : ordered
    Train "1" --> "1..*" Coach : has
    Coach "1" --> "1..*" Seat : contains
    Train "1" --> "0..*" Trip : scheduled as
    Route "1" --> "0..*" Trip : followed by
    Trip "1" --> "0..*" SeatAllocation : inventory
    Seat "1" --> "0..*" SeatAllocation : allocated as
    Reservation "1" --> "1..*" SeatAllocation : holds
    Reservation "1" --> "0..1" Booking : converts to
    Booking "1" --> "1..*" Passenger : carries
    Booking "1" --> "1..*" BookingSeat : prices
    SeatAllocation "1" --> "0..1" BookingSeat : confirmed by
    Booking "1" --> "0..*" Payment : paid by
    Payment "1" --> "0..*" PaymentEvent : recorded from
    Booking "1" --> "0..1" Ticket : issued as
    Payment "1" --> "0..*" Refund : refunded by
    User "1" --> "0..*" AuditLog : actor of
```

**Explanation.** `Train` and `Trip` are separate: a trip is one dated run with
its own inventory (`BR-SCHEDULE-001`). `Reservation` is the hold; `Booking` is
the commercial record. `SeatAllocation` is the join between a seat and a stop
range, and is the row the exclusion constraint protects.

**Traces:** `BR-CATALOG-*`, `BR-SCHEDULE-*`, `BR-RESERVATION-*`, `BR-BOOKING-*`, `BR-PAYMENT-*`, `BR-TICKET-*`.

**Deliberate omissions.** Better Auth's `account`, `session`, and `verification`
tables are owned by Better Auth and are **not** remodelled here; `User` is the
application profile that references them. See [`../../09-database/README.md`](../../09-database/README.md) §4.

---

## 4. `D-UML-03` — Activity diagram: booking a journey

Purpose: show the end-to-end activity flow with decision points.

```mermaid
flowchart TD
    START(["Passenger wants to travel"]) --> SEARCH["Search journeys<br/>origin, destination, date"]
    SEARCH --> RESULTS{"Trips found?"}
    RESULTS -->|no| EMPTY["Show empty state<br/>suggest nearby dates"]
    EMPTY --> SEARCH
    RESULTS -->|yes| SELECT["Select trip and segment"]
    SELECT --> AVAIL["Check segment availability"]
    AVAIL --> FREE{"Seats free?"}
    FREE -->|no| WAITLIST["Show alternatives<br/>other trips or classes"]
    WAITLIST --> SELECT
    FREE -->|yes| PICK["Select seats"]
    PICK --> HOLD["Create hold<br/>atomic, expires_at = now + hold"]
    HOLD --> HELD{"Hold created?"}
    HELD -->|"409 seat taken"| PICK
    HELD -->|yes| DETAILS["Enter passenger details"]
    DETAILS --> VALID{"Valid?"}
    VALID -->|no| DETAILS
    VALID -->|yes| BOOK["Create booking<br/>PENDING_PAYMENT + PNR"]
    BOOK --> PAY["Initiate sandbox payment"]
    PAY --> VERIFY{"Payment verified?"}
    VERIFY -->|"no / failed"| FAILED["Show failure<br/>hold still valid until expiry"]
    FAILED --> RETRY{"Retry before expiry?"}
    RETRY -->|yes| PAY
    RETRY -->|no| EXPIRE["Hold expires<br/>seats released"]
    VERIFY -->|yes| CONFIRM["Confirm booking<br/>CONFIRMED"]
    CONFIRM --> TICKET["Generate ticket<br/>signed token"]
    TICKET --> DONE(["Passenger has a digital ticket"])
    EXPIRE --> DONE2(["Booking EXPIRED"])
```

**Explanation.** The hold is created **before** passenger details are collected,
so the seats are protected while the form is filled. A failed payment does not
immediately release the seats; the hold's own expiry governs that, which avoids
a race between payment retry and release.

**Traces:** `UC-003`–`UC-009`, `FR-SEARCH-001`, `FR-INVENTORY-004`, `FR-BOOKING-001`, `FR-PAYMENT-002`, `BR-RESERVATION-007`.

**Failure paths.** No trips → empty state. No seats → alternatives. `409` on hold
→ reselect. Invalid details → re-prompt. Payment failure → retry until expiry.
Expiry → `EXPIRED` and seats released.

---

## 5. `D-UML-04` — Component diagram

Purpose: show deployable components and their provided/required interfaces.

```mermaid
flowchart LR
    subgraph FE["Web Application (Next.js)"]
        PAGES["Pages and layouts"]
        FORMS["Forms + Zod resolvers"]
        QUERY["TanStack Query cache"]
        APICLIENT["API client<br/>fetch wrapper"]
    end

    subgraph BE["REST API (Express)"]
        HTTP["HTTP interface<br/>/api/v1"]
        AUTHC["Auth component"]
        BOOKC["Booking component"]
        INVC["Inventory component"]
        PAYC["Payment component"]
        TICKC["Ticket component"]
        ADMINC["Admin component"]
        AUDC["Audit component"]
    end

    subgraph DATA["Data"]
        PRISMA["Prisma client"]
        PG[("PostgreSQL")]
    end

    PAGES --> FORMS
    PAGES --> QUERY
    FORMS --> APICLIENT
    QUERY --> APICLIENT
    APICLIENT -->|"JSON/HTTPS"| HTTP

    HTTP --> AUTHC
    HTTP --> BOOKC
    HTTP --> INVC
    HTTP --> PAYC
    HTTP --> TICKC
    HTTP --> ADMINC
    BOOKC --> INVC
    BOOKC --> PAYC
    PAYC --> TICKC
    ADMINC --> AUDC
    AUTHC --> AUDC

    AUTHC --> PRISMA
    BOOKC --> PRISMA
    INVC --> PRISMA
    PAYC --> PRISMA
    TICKC --> PRISMA
    ADMINC --> PRISMA
    AUDC --> PRISMA
    PRISMA --> PG
```

**Explanation.** Provided interface: `HTTP /api/v1` (JSON). Required interfaces:
PostgreSQL over Prisma. Internal components communicate through service
interfaces, never through each other's tables.

**Traces:** `AGENTS.md` §6.2, §6.3; `NFR-MAINTAINABILITY-002`.

---

## 6. `D-UML-05` — Deployment diagram

Purpose: show physical nodes, artifacts, and communication paths. The C4
deployment view is in [`../deployment/README.md`](../deployment/README.md); this
is the UML-style view.

```mermaid
flowchart TB
    subgraph Client["«device» User device"]
        BROWSER["«artifact» Browser<br/>HTML, JS, CSS"]
    end

    subgraph VercelNode["«node» Vercel"]
        NEXTAPP["«artifact» Next.js build"]
    end

    subgraph RenderNode["«node» Render"]
        EXPRESS["«artifact» Express API"]
        SWEEPER["«artifact» Sweeper job"]
    end

    subgraph NeonNode["«node» Neon"]
        PGDB[("«artifact» PostgreSQL<br/>+ btree_gist")]
    end

    BROWSER -->|"HTTPS 443"| NEXTAPP
    NEXTAPP -->|"HTTPS 443 JSON"| EXPRESS
    EXPRESS -->|"TLS 5432 pooled"| PGDB
    SWEEPER -->|"TLS 5432"| PGDB
```

**Explanation.** Three hosting nodes plus the client device. No node holds
session state except the database. The sweeper is a separate artifact because
`AGENTS.md` §6.5 forbids relying on a user request for time-based work.

**Traces:** `ADR-0012`, `AGENTS.md` §6.5; `NFR-AVAILABILITY-002`.

---

## 7. Notation notes

- PlantUML blocks are fenced as `plantuml` and render on GitHub via the
  PlantUML integration; where unavailable they remain readable source.
- Mermaid `classDiagram` is used for the domain model because it renders
  natively on GitHub and supports cardinality labels.
- Activity is drawn as a Mermaid flowchart with explicit decision diamonds;
  UML activity semantics (fork/join) are not needed for a single-actor flow.
