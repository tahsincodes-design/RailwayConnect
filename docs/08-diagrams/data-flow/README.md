# Data Flow Diagrams

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** D3 — Data flow diagrams
- **Related:** [`../README.md`](../README.md), [`../../09-database/README.md`](../../09-database/README.md), [`../../13-security/threat-model.md`](../../13-security/threat-model.md)

> Notation: Mermaid flowcharts. Rectangles are **external entities**, rounded
> nodes are **processes**, cylinder nodes are **data stores**. `subgraph` blocks
> are **trust boundaries**, labelled explicitly.

---

## 1. Inventory

| Level | Diagram ID | Scope |
| --- | --- | --- |
| 0 | `D-DFD-00` | Whole system as one process |
| 1 | `D-DFD-01` | Major processes |
| 2 | `D-DFD-02` | Ticket booking |
| 2 | `D-DFD-03` | Payment processing |
| 2 | `D-DFD-04` | Seat reservation |
| 2 | `D-DFD-05` | Cancellation and refund |

---

## 2. `D-DFD-00` — Context (Level 0)

```mermaid
flowchart LR
    V["Public Visitor"]
    P["Passenger"]
    O["Railway Operator"]
    A["Administrator"]
    SB["Sandbox payment"]

    P0(["0<br/>RailConnect"])

    V -->|"search criteria"| P0
    P0 -->|"trip results"| V
    P -->|"credentials, hold, booking, payment request"| P0
    P0 -->|"session, availability, PNR, ticket"| P
    O -->|"catalog and trip changes"| P0
    P0 -->|"manifests, verification results"| O
    A -->|"role and policy changes"| P0
    P0 -->|"audit views, dashboards"| A
    P0 -->|"payment intent"| SB
    SB -->|"signed payment event"| P0
```

**Explanation.** The system has exactly one external system interface: the
sandbox payment component. There is no railway system interface.

**Traces:** `NFR-LEGAL-001`, `BR-PAYMENT-001`.

---

## 3. `D-DFD-01` — Level 1, major processes

```mermaid
flowchart TB
    V["Public Visitor"]
    P["Passenger"]
    O["Operator"]
    A["Administrator"]
    SB["Sandbox payment"]

    subgraph TB1["Trust boundary: public internet"]
        P1(["1<br/>Authenticate"])
        P2(["2<br/>Search journeys"])
    end

    subgraph TB2["Trust boundary: authenticated application"]
        P3(["3<br/>Manage seat holds"])
        P4(["4<br/>Create and manage bookings"])
        P5(["5<br/>Process payments"])
        P6(["6<br/>Issue and verify tickets"])
        P7(["7<br/>Administer catalog and trips"])
        P8(["8<br/>Administer users and policy"])
    end

    D1[("users")]
    D2[("catalog<br/>stations, trains, routes")]
    D3[("trips and inventory")]
    D4[("reservations and allocations")]
    D5[("bookings and passengers")]
    D6[("payments and events")]
    D7[("tickets")]
    D8[("audit_logs")]

    V --> P2
    P --> P1
    P1 --> D1
    P2 --> D2
    P2 --> D3
    P --> P3
    P3 --> D4
    P3 --> D3
    P --> P4
    P4 --> D5
    P4 --> D4
    P4 --> D3
    P5 --> D6
    P5 --> D5
    P5 --> SB
    SB --> P5
    P5 --> P6
    P6 --> D7
    P6 --> D5
    O --> P7
    P7 --> D2
    P7 --> D3
    A --> P8
    P8 --> D1
    P8 --> D8
    P3 --> D8
    P5 --> D8
```

**Explanation.** Authentication is the only process reachable without a session.
Every other process sits behind the authenticated boundary. Audit receives from
every privileged process, not only from `P8`.

**Traces:** `SEC-006`, `SEC-022`, `BR-AUTH-002`.

---

## 4. `D-DFD-02` — Level 2, ticket booking

```mermaid
flowchart LR
    P["Passenger"]
    SB["Sandbox payment"]

    subgraph TB["Trust boundary: authenticated"]
        B1(["2.1<br/>Validate request"])
        B2(["2.2<br/>Recheck availability"])
        B3(["2.3<br/>Create hold"])
        B4(["2.4<br/>Create booking + PNR"])
        B5(["2.5<br/>Request payment"])
        B6(["2.6<br/>Confirm on verified event"])
        B7(["2.7<br/>Generate ticket"])
    end

    D3[("trips")]
    D4[("seat_allocations")]
    D5[("bookings")]
    D7[("tickets")]

    P -->|"trip, segment, seats, passengers"| B1
    B1 -->|"valid"| B2
    B2 --> D4
    B2 -->|"free"| B3
    B3 -->|"insert HELD rows"| D4
    B3 -->|"hold id"| P
    P -->|"hold id + passengers"| B4
    B4 --> D5
    B4 -->|"PNR"| P
    B4 --> B5
    B5 --> SB
    SB -->|"signed success"| B6
    B6 -->|"verify + conditional transition"| D5
    B6 -->|"release stale holds"| D4
    B6 --> B7
    B7 --> D7
    D3 --> B2
```

**Explanation.** Availability is rechecked inside the same transaction that
creates the hold; a check performed earlier by the UI is advisory only.

**Traces:** `FR-INVENTORY-004`, `FR-INVENTORY-005`, `FR-BOOKING-001`, `FR-BOOKING-003`, `FR-PAYMENT-002`, `BR-RESERVATION-005`.

**Failure path.** If `B2` finds no free seat, the flow returns `409` and no rows
are written.

---

## 5. `D-DFD-03` — Level 2, payment processing

```mermaid
flowchart TB
    SB["Sandbox payment"]
    P["Passenger"]

    subgraph TB["Trust boundary: webhook ingress"]
        V1(["3.1<br/>Verify signature and timestamp"])
        V2(["3.2<br/>Check event uniqueness"])
        V3(["3.3<br/>Validate amount, currency, reference"])
        V4(["3.4<br/>Load booking state"])
        V5(["3.5<br/>Decide transition"])
        V6(["3.6<br/>Commit transition + event"])
        V7(["3.7<br/>Record rejection"])
    end

    D6[("payments, payment_events")]
    D5[("bookings")]
    D8[("audit_logs")]

    P -->|"initiate"| D6
    SB -->|"event payload + signature"| V1
    V1 -->|"invalid"| V7
    V1 -->|"valid"| V2
    V2 -->|"duplicate"| V6
    V2 -->|"new"| V3
    V3 -->|"mismatch"| V7
    V3 -->|"match"| V4
    V4 --> D5
    V4 --> V5
    V5 -->|"hold valid"| V6
    V5 -->|"hold expired"| V6
    V6 --> D6
    V6 --> D5
    V6 --> D8
    V7 --> D8
```

**Explanation.** A duplicate event is routed to `V6`, which returns the
previously recorded outcome rather than performing a second transition. An
expired hold is still committed, but to `PAYMENT_REVIEW`, never to `CONFIRMED`
over another booking.

**Traces:** `BR-PAYMENT-004`, `BR-PAYMENT-006`, `BR-PAYMENT-007`, `SEC-015`.

**Trust boundary note.** The webhook payload is fully untrusted
(`SEC-026`); nothing is read from it before the signature check except the
signature and timestamp themselves.

---

## 6. `D-DFD-04` — Level 2, seat reservation

```mermaid
flowchart TB
    P["Passenger"]

    subgraph TB["Trust boundary: authenticated"]
        R1(["4.1<br/>Validate segment"])
        R2(["4.2<br/>Begin transaction"])
        R3(["4.3<br/>Release stale holds<br/>for range"])
        R4(["4.4<br/>Attempt allocation insert"])
        R5(["4.5<br/>Handle exclusion violation"])
        R6(["4.6<br/>Commit"])
        R7(["4.7<br/>Rollback"])
    end

    D4[("seat_allocations<br/>EXCLUDE USING gist")]
    D8[("audit_logs")]

    P -->|"trip, from, to, seats"| R1
    R1 -->|"invalid segment"| R7
    R1 -->|"valid"| R2
    R2 --> R3
    R3 --> D4
    R3 --> R4
    R4 -->|"no overlap"| R6
    R4 -->|"23P01 exclusion_violation"| R5
    R5 -->|"409 SEAT_UNAVAILABLE"| R7
    R6 --> D4
    R6 -->|"hold created"| P
    R7 -->|"no partial rows"| P
    R6 --> D8
```

**Explanation.** The exclusion constraint is the decision point, not an
application check. `R3` exists because the partial predicate does not exclude
expired-but-unswept holds.

**Traces:** `BR-RESERVATION-004`, `BR-RESERVATION-005`, `BR-RESERVATION-008`, `AC-INVENTORY-005e`.

---

## 7. `D-DFD-05` — Level 2, cancellation and refund

```mermaid
flowchart TB
    P["Passenger"]
    A["Administrator"]

    subgraph TB["Trust boundary: authenticated"]
        C1(["5.1<br/>Authorize and load booking"])
        C2(["5.2<br/>Check cancellation policy"])
        C3(["5.3<br/>Release allocations"])
        C4(["5.4<br/>Invalidate ticket"])
        C5(["5.5<br/>Compute refund tier"])
        C6(["5.6<br/>Record refund"])
        C7(["5.7<br/>Commit"])
        C8(["5.8<br/>Reject with reason"])
    end

    D5[("bookings")]
    D4[("seat_allocations")]
    D7[("tickets")]
    D6[("payments, refunds")]
    D8[("audit_logs")]

    P -->|"cancel request"| C1
    A -->|"cancel on behalf"| C1
    C1 --> D5
    C1 -->|"not owner / not found"| C8
    C1 --> C2
    C2 -->|"outside window"| C8
    C2 -->|"allowed"| C3
    C3 --> D4
    C3 --> C4
    C4 --> D7
    C4 --> C5
    C5 --> C6
    C6 --> D6
    C6 --> C7
    C7 --> D5
    C7 --> D8
    C8 --> D8
```

**Explanation.** Seat release, ticket invalidation, refund record, booking status,
and audit are one transaction. A repeated cancellation must not create a second
refund, which is enforced by a partial unique index on successful refunds.

**Traces:** `FR-CANCEL-001`, `FR-REFUND-001`, `BR-BOOKING-018`, `BR-PAYMENT-009`.

**Failure path.** A refund failure does not roll back the cancellation; it moves
the refund to `FAILED` and the booking to a review state, preserving the audit
trail.
