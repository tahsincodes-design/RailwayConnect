# Business Process Flowcharts

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** D4 — Business process flowcharts
- **Related:** [`../README.md`](../README.md), [`../../04-use-cases-and-user-stories.md`](../../04-use-cases-and-user-stories.md), [`../../02-software-requirements-specification.md`](../../02-software-requirements-specification.md)

> Thirty flows, numbered `D-FLOW-01`…`D-FLOW-30` in the order required by the
> milestone brief. Every flow shows its success path, its validation path, and
> its failure or exception path. Diamonds are decisions, `([...])` are start and
> end states.

---

## 1. `D-FLOW-01` — Passenger registration

**Traces:** `FR-AUTH-001`, `BR-AUTH-001`, `SEC-005`, `SEC-010`.

```mermaid
flowchart TD
    S(["Visitor opens registration"]) --> F["Submit name, email, password"]
    F --> V{"Zod validation passes?"}
    V -->|no| E1["400 with field errors"]
    E1 --> F
    V -->|yes| R{"Rate limit exceeded?"}
    R -->|yes| E2["429 Retry-After"]
    E2 --> S
    R -->|no| D{"Email already registered?"}
    D -->|yes| E3["409 generic message<br/>no account enumeration"]
    E3 --> F
    D -->|no| H["Hash password via Better Auth"]
    H --> C["Create account + profile<br/>role = PASSENGER, forced"]
    C --> OK["201 + session cookie"]
    OK --> END(["Passenger signed in"])
```

**Explanation.** The role is assigned by the server and any client-supplied role
is discarded. The duplicate-email response is deliberately generic to limit
account enumeration.

**Failure paths.** Validation `400`; rate limit `429`; duplicate `409`;
registration disabled `403`.

---

## 2. `D-FLOW-02` — Passenger login

**Traces:** `FR-AUTH-002`, `SEC-010`, `SEC-011`, `SEC-013`.

```mermaid
flowchart TD
    S(["Passenger submits credentials"]) --> V{"Schema valid?"}
    V -->|no| E1["400"]
    E1 --> S
    V -->|yes| R{"Attempts under threshold?"}
    R -->|no| L["429 with backoff"]
    L --> S
    R -->|yes| A{"Account exists and active?"}
    A -->|no| G["401 generic failure<br/>constant-time comparison"]
    G --> S
    A -->|yes| P{"Password verifies?"}
    P -->|no| COUNT["Increment failure counter"] --> G
    P -->|yes| RESET["Reset counter"]
    RESET --> SESS["Create server session<br/>HttpOnly, Secure, SameSite"]
    SESS --> OK["200 + safe principal"]
    OK --> END(["Authenticated"])
```

**Explanation.** Failure messages never distinguish "no such account" from "wrong
password". Session creation is server-side and revocable.

**Failure paths.** `400`, `429`, `401`. A disabled account with a live session is
rejected on the next protected request.

---

## 3. `D-FLOW-03` — Authentication and authorization

**Traces:** `SEC-006`, `SEC-007`, `SEC-008`, `BR-AUTH-002`.

```mermaid
flowchart TD
    S(["Request to protected endpoint"]) --> C{"Session cookie present?"}
    C -->|no| U["401 UNAUTHENTICATED"]
    C -->|yes| V{"Session valid and not revoked?"}
    V -->|no| U
    V -->|yes| ROLE["Load role from database<br/>never from the token or client"]
    ROLE --> PERM{"Role has permission<br/>for this action?"}
    PERM -->|no| F["403 FORBIDDEN<br/>or 404 if existence is sensitive"]
    PERM -->|yes| OWN{"Object-level ownership<br/>satisfied?"}
    OWN -->|no| F
    OWN -->|yes| OK["Delegate to service"]
    OK --> END(["Authorized"])
```

**Explanation.** Three independent gates: authenticated, permitted, owns the
object. Role comes from the database on every request, so a stale token cannot
carry a revoked role.

**Failure paths.** `401` and `403`/`404`. Denials on privileged routes are
audited.

---

## 4. `D-FLOW-04` — Role-based dashboard access

**Traces:** `FR-ADMIN-001`, `AC-AUTHZ-002`, `BR-AUTH-006`.

```mermaid
flowchart TD
    S(["Authenticated user opens dashboard"]) --> R{"Role?"}
    R -->|PASSENGER| P["Passenger dashboard<br/>own bookings and tickets"]
    R -->|RAILWAY_OPERATOR| O["Operator dashboard<br/>catalog, trips, manifests"]
    R -->|ADMINISTRATOR| A["Administrator dashboard<br/>users, policy, audit"]
    R -->|unknown| X["403 + audit"]
    P --> PCHK{"Ownership filter applied<br/>server-side?"}
    O --> OCHK{"Operator scope applied?"}
    A --> ACHK{"Administrator permission checked?"}
    PCHK -->|no| X
    OCHK -->|no| X
    ACHK -->|no| X
    PCHK -->|yes| OK["Render dashboard"]
    OCHK -->|yes| OK
    ACHK -->|yes| OK
    OK --> END(["Dashboard visible"])
```

**Explanation.** The dashboard is a rendering decision, not a security boundary.
Hiding a menu item is never the control; each data query is filtered server-side.

**Failure paths.** Unknown or escalated role → `403` and an audit record.

---

## 5. `D-FLOW-05` — Train search

**Traces:** `FR-SEARCH-001`, `FR-SEARCH-002`, `BR-SEARCH-001`.

```mermaid
flowchart TD
    S(["Passenger enters origin, destination, date"]) --> V{"Valid and distinct stations?<br/>Date within horizon?"}
    V -->|no| E["400 with field errors"]
    E --> S
    V -->|yes| Q["Query published trips<br/>origin.sequence < destination.sequence"]
    Q --> F["Filter cancelled and departed trips"]
    F --> AV["Compute availability per class"]
    AV --> FARE["Compute fare server-side"]
    FARE --> SORT["Apply allowlisted sort"]
    SORT --> N{"Any results?"}
    N -->|no| EMPTY["200 with empty data + suggestions"]
    N -->|yes| OK["200 with paginated results"]
    OK --> END(["Results displayed"])
    EMPTY --> END
```

**Explanation.** Origin and destination must map to distinct stops on the same
route with increasing sequence. Fare and availability are computed by the
server, never accepted from the client.

**Failure paths.** `400` for invalid input; `200` with an empty collection is not
an error.

---

## 6. `D-FLOW-06` — Route and trip matching

**Traces:** `BR-RESERVATION-002`, `BR-RESERVATION-003`, `FR-SEARCH-003`.

```mermaid
flowchart TD
    S(["Trip candidate set"]) --> A{"Origin station on route?"}
    A -->|no| DROP["Exclude trip"]
    A -->|yes| B{"Destination station on route?"}
    B -->|no| DROP
    B -->|yes| C{"origin.sequence < destination.sequence?"}
    C -->|no| DROP["Exclude: reversed or same stop"]
    C -->|yes| E{"Trip status PUBLISHED<br/>and service date matches?"}
    E -->|no| DROP
    E -->|yes| KEEP["Trip matches the segment"]
    DROP --> END(["Not offered"])
    KEEP --> END2(["Offered with segment bounds"])
```

**Explanation.** Matching is by stop sequence, not station name
(`BR-RESERVATION-002`). A trip that visits the stations in the wrong order is
excluded even though both names appear.

**Failure paths.** A same-station search is rejected at validation, not here.

---

## 7. `D-FLOW-07` — Seat availability checking

**Traces:** `FR-INVENTORY-004`, `BR-RESERVATION-004`, `BR-RESERVATION-008`.

```mermaid
flowchart TD
    S(["Availability request for trip and segment"]) --> V{"Published trip and valid segment?"}
    V -->|no| E["400 or 404"]
    V -->|yes| TX["Begin read transaction"]
    TX --> REL["Release expired holds<br/>for this stop range"]
    REL --> Q["Query allocations overlapping [from,to)"]
    Q --> FREE["Free seats = all seats minus<br/>HELD or CONFIRMED overlaps"]
    FREE --> OK["200 with seat map"]
    OK --> END(["Availability shown"])
```

**Explanation.** Availability excludes `RELEASED` rows and, critically, releases
expired holds before answering. Without that step a stale hold would appear as
occupied even though it can no longer be paid.

**Failure paths.** Invalid segment `400`; unknown trip `404`. Availability is
advisory: the authoritative check happens again at hold creation.

---

## 8. `D-FLOW-08` — Seat selection

**Traces:** `FR-INVENTORY-003`, `AC-INVENTORY-002a`, `NFR-USABILITY-002`.

```mermaid
flowchart TD
    S(["Seat map displayed"]) --> PICK["Passenger selects seats"]
    PICK --> C{"Count within limit?"}
    C -->|no| W["Show limit message"]
    W --> PICK
    C -->|yes| CLS{"All seats same class<br/>and same coach rule?"}
    CLS -->|no| W2["Explain class mixing rule"]
    W2 --> PICK
    CLS -->|yes| A11Y{"Accessible seat requested<br/>and available?"}
    A11Y -->|no| ALT["Offer accessible alternative"]
    ALT --> PICK
    A11Y -->|yes| OK["Selection confirmed locally"]
    OK --> HOLD["Proceed to hold"]
    HOLD --> END(["Seats ready to hold"])
```

**Explanation.** Selection is client-side and therefore untrusted. The limit and
class rules are revalidated at the hold endpoint.

**Failure paths.** Over-limit and mixed-class selections are blocked in the UI
and rejected again server-side.

---

## 9. `D-FLOW-09` — Temporary seat reservation

**Traces:** `FR-INVENTORY-005`, `BR-RESERVATION-005`, `BR-RESERVATION-007`, `AC-INVENTORY-005e`.

```mermaid
flowchart TD
    S(["POST /holds"]) --> A{"Authenticated?"}
    A -->|no| U["401"]
    A -->|yes| V{"Schema and seat count valid?"}
    V -->|no| B["400"]
    V -->|yes| TX["Begin transaction"]
    TX --> REL["Release expired holds for range"]
    REL --> INS["Insert HELD allocations<br/>expires_at = now + configured hold"]
    INS --> EX{"Exclusion violation 23P01?"}
    EX -->|yes| RB["Rollback"]
    RB --> C["409 SEAT_UNAVAILABLE"]
    EX -->|no| COM["Commit"]
    COM --> OK["201 with hold id and expiresAt"]
    OK --> END(["Seats held"])
    C --> END2(["Passenger reselects"])
```

**Explanation.** All seats are inserted in one transaction; a partial hold is
never persisted (`BR-RESERVATION-005`). The database decides, not a prior
availability read.

**Failure paths.** `401`, `400`, `409`. Expiry is server-controlled and cannot be
extended by the client.

---

## 10. `D-FLOW-10` — Reservation expiration

**Traces:** `FR-INVENTORY-006`, `BR-RESERVATION-008`, `BR-RESERVATION-007`.

```mermaid
flowchart TD
    S(["Trigger: write path or sweeper tick"]) --> Q["Select HELD allocations<br/>expires_at <= now()"]
    Q --> N{"Any rows?"}
    N -->|no| IDLE["No work"]
    N -->|yes| U["UPDATE status = RELEASED<br/>released_at = now()"]
    U --> A["Write audit or metric"]
    A --> OK["Seats reusable"]
    OK --> END(["Expiry complete"])
    IDLE --> END
```

**Explanation.** Expiry happens on every write path that could be blocked by a
stale hold, and the sweeper is a backstop. Correctness never depends on the
sweeper running.

**Failure paths.** A sweeper crash leaves stale rows; the next write path
releases them for its own range.

---

## 11. `D-FLOW-11` — Passenger information submission

**Traces:** `FR-BOOKING-002`, `OQ-008`, `SEC-020`.

```mermaid
flowchart TD
    S(["Passenger details form"]) --> F["Submit name, age, type, optional contact"]
    F --> V{"Schema valid?"}
    V -->|no| E["Field-level errors"]
    E --> F
    V -->|yes| N{"Passenger count equals seat count?"}
    N -->|no| E2["422 count mismatch"]
    E2 --> F
    N -->|yes| M{"Minimum data only?"}
    M -->|no| E3["Reject unsupported fields"]
    E3 --> F
    M -->|yes| OK["Details accepted"]
    OK --> B["Proceed to booking creation"]
    B --> END(["Ready to book"])
```

**Explanation.** Only the fields required to issue a ticket are collected: name,
age or date of birth, passenger type, and optional contact. No national ID, no
passport, no gender (`OQ-008`, `SEC-020`).

**Failure paths.** Validation `400`; count mismatch `422`; unknown fields
rejected by strict schema.

---

## 12. `D-FLOW-12` — Booking creation

**Traces:** `FR-BOOKING-001`, `FR-BOOKING-003`, `BR-RESERVATION-006`, `BR-BOOKING-012`.

```mermaid
flowchart TD
    S(["POST /bookings with Idempotency-Key"]) --> I{"Key seen with same body?"}
    I -->|"yes, same"| REPLAY["Return original response"]
    I -->|"yes, different"| CONF["409 idempotency mismatch"]
    I -->|no| V{"Hold owned and unexpired?"}
    V -->|no| E["409 HOLD_EXPIRED"]
    V -->|yes| TX["Begin transaction"]
    TX --> PNR["Generate PNR<br/>retry outside transaction on collision"]
    PNR --> SNAP["Snapshot fare per seat"]
    SNAP --> INS["Insert booking PENDING_PAYMENT,<br/>passengers, booking_seats"]
    INS --> LINK["Conditionally mark hold CONVERTED<br/>rowCount must be 1"]
    LINK --> OK2{"rowCount = 1?"}
    OK2 -->|no| RB["Rollback"]
    RB --> E
    OK2 -->|yes| COM["Commit"]
    COM --> OK["201 with booking id and PNR"]
    OK --> END(["Booking awaits payment"])
```

**Explanation.** The hold is converted with a conditional update so a hold
expiring mid-checkout cannot produce a booking with no seats. PNR collision retry
happens **outside** the transaction, because a unique violation aborts a
PostgreSQL transaction (`H-3`).

**Failure paths.** Idempotency mismatch `409`; expired hold `409`; passenger limit
`422`.

---

## 13. `D-FLOW-13` — Fare calculation

**Traces:** `FR-BOOKING-004`, `BR-BOOKING-013`, `BR-BOOKING-014`, `OQ-006`.

```mermaid
flowchart TD
    S(["Segment, class, passenger types"]) --> D["Distance = cumulative offset<br/>destination minus origin"]
    D --> BASE["Base fare = distance × rate per km<br/>for the class"]
    BASE --> MIN{"Below minimum fare?"}
    MIN -->|yes| MF["Apply minimum fare"]
    MIN -->|no| KEEP["Keep computed base"]
    MF --> CAT["Apply passenger category multiplier"]
    KEEP --> CAT
    CAT --> ROUND["Round to integer poisha<br/>half-up, documented"]
    ROUND --> SUM["Sum per-seat fares"]
    SUM --> SNAP["Return fare snapshot"]
    SNAP --> END(["Server-calculated total"])
```

**Explanation.** All arithmetic is in integer poisha; no floating point
(`BR-BOOKING-013`). The rounding rule must be fixed before implementation
because two reasonable rules give different totals.

**Failure paths.** Negative or zero fare is rejected unless a documented rule
allows it. A client-supplied price is ignored entirely.

---

## 14. `D-FLOW-14` — Payment initiation

**Traces:** `FR-PAYMENT-001`, `BR-PAYMENT-002`, `BR-PAYMENT-003`.

```mermaid
flowchart TD
    S(["POST /bookings/:id/payment"]) --> O{"Owner and PENDING_PAYMENT?"}
    O -->|no| E["404 or 409"]
    O -->|yes| A["Read server-computed amount<br/>from fare snapshot"]
    A --> I["Create payment PENDING<br/>idempotency key stored"]
    I --> SB["Create sandbox intent"]
    SB --> OK{"Intent created?"}
    OK -->|no| F["503, payment stays PENDING"]
    OK -->|yes| R["201 with payment reference<br/>and sandbox checkout URL"]
    R --> END(["Passenger redirected to sandbox"])
    F --> END2(["Passenger may retry"])
```

**Explanation.** The amount is never accepted from the client
(`BR-BOOKING-014`). A redirect to the sandbox is not proof of payment; only the
verified event is.

**Failure paths.** `404` for a foreign booking, `409` for a booking not awaiting
payment, `503` when the sandbox is unavailable.

---

## 15. `D-FLOW-15` — Payment verification

**Traces:** `FR-PAYMENT-002`, `SEC-015`, `BR-PAYMENT-004`.

```mermaid
flowchart TD
    S(["Webhook received"]) --> SIG{"Signature valid?"}
    SIG -->|no| REJ["401 + audit, no state change"]
    SIG -->|yes| TS{"Timestamp within tolerance?"}
    TS -->|no| REJ
    TS -->|yes| DUP{"Event ID already processed?"}
    DUP -->|yes| PRIOR["Return recorded outcome"]
    DUP -->|no| AMT{"Amount and currency match?"}
    AMT -->|no| REJ2["Reject + flag mismatch"]
    AMT -->|yes| REF{"Booking reference valid?"}
    REF -->|no| REJ2
    REF -->|yes| TX["Transaction: insert event,<br/>transition booking"]
    TX --> OK["200 acknowledged"]
    OK --> END(["Payment processed once"])
```

**Explanation.** Checks run in a fixed order so an unauthenticated payload is
never parsed for business data. Idempotency is checked before any mutation.

**Failure paths.** Invalid signature `401`; stale timestamp `401`; amount or
reference mismatch rejected and flagged, never accepted silently.

---

## 16. `D-FLOW-16` — Successful ticket confirmation

**Traces:** `FR-BOOKING-005`, `FR-TICKET-001`, `BR-BOOKING-009`.

```mermaid
flowchart TD
    S(["Verified success event"]) --> H{"Hold still valid?"}
    H -->|yes| C["Booking CONFIRMED"]
    H -->|no| R["Booking PAYMENT_REVIEW"]
    C --> AL["Allocations HELD to CONFIRMED"]
    AL --> T["Generate ticket<br/>snapshot + signed token"]
    T --> N["Write in-app notification"]
    N --> OK["200 with booking and ticket"]
    OK --> END(["Passenger has a ticket"])
    R --> REC["Reconcile: rebook if free,<br/>else refund or manual review"]
    REC --> END2(["Resolved or flagged"])
```

**Explanation.** Confirmation requires the hold to be valid **at confirmation
time**, not at payment initiation. A late success never silently overwrites
another booking.

**Failure paths.** Expired hold → `PAYMENT_REVIEW` (`BR-PAYMENT-007`).

---

## 17. `D-FLOW-17` — Failed payment handling

**Traces:** `FR-PAYMENT-003`, `BR-PAYMENT-005`.

```mermaid
flowchart TD
    S(["Failure event or sandbox decline"]) --> V{"Signature and event valid?"}
    V -->|no| REJ["Reject + audit"]
    V -->|yes| P["Payment FAILED"]
    P --> B["Booking stays PENDING_PAYMENT"]
    B --> H{"Hold still valid?"}
    H -->|yes| RETRY["Offer retry"]
    H -->|no| EXP["Booking EXPIRED, seats released"]
    RETRY --> END(["Passenger retries"])
    EXP --> END2(["Journey abandoned"])
```

**Explanation.** A failed payment does not release seats early; the hold's own
expiry governs. This avoids a race where a retry succeeds after the seats were
released.

**Failure paths.** Invalid event rejected; hold expiry handled by the normal
expiry path.

---

## 18. `D-FLOW-18` — Delayed payment handling

**Traces:** `BR-PAYMENT-007`, `FR-PAYMENT-004`, `RISK-002`.

```mermaid
flowchart TD
    S(["Success event arrives after expiry"]) --> V["Verify signature and amount"]
    V --> D{"Booking already EXPIRED?"}
    D -->|no| NORMAL["Normal confirmation path"]
    D -->|yes| FREE{"Inventory still available<br/>for the same segment?"}
    FREE -->|yes| REBOOK["Create replacement booking<br/>link to original payment"]
    FREE -->|no| REF["Record refund"]
    REBOOK --> C["CONFIRMED + ticket"]
    REF --> RV["REFUNDED or PAYMENT_REVIEW"]
    C --> END(["Resolved"])
    RV --> END2(["Resolved or flagged"])
```

**Explanation.** The system never revives the expired booking's allocations,
because they may already belong to someone else. It rebooks only if inventory is
free at that moment.

**Failure paths.** No inventory and refund failure → `PAYMENT_REVIEW` for manual
resolution, with the payment event retained.

---

## 19. `D-FLOW-19` — Duplicate payment webhook handling

**Traces:** `BR-PAYMENT-006`, `SEC-015`, `AC-PAYMENT-002c`.

```mermaid
flowchart TD
    S(["Event received"]) --> V["Verify signature and timestamp"]
    V --> L["SELECT payment_event<br/>by provider and event id"]
    L --> E{"Row exists?"}
    E -->|no| TX["Process in transaction"]
    TX --> I["INSERT event<br/>UNIQUE(provider, event_id)"]
    I --> C{"Insert succeeded?"}
    C -->|"no, 23505"| RACE["Concurrent duplicate"]
    RACE --> PRIOR["Return stored outcome"]
    C -->|yes| DO["Perform transition"]
    DO --> OK["200 outcome"]
    E -->|yes| PRIOR
    OK --> END(["Single effect"])
    PRIOR --> END
```

**Explanation.** The unique constraint, not a prior `SELECT`, is the real
protection. Two concurrent duplicates can both pass the `SELECT`; only one
`INSERT` succeeds.

**Failure paths.** A duplicate returns the recorded outcome, never a second
booking, charge, or ticket.

---

## 20. `D-FLOW-20` — Ticket generation

**Traces:** `FR-TICKET-001`, `BR-TICKET-001`, `OQ-027`.

```mermaid
flowchart TD
    S(["Booking CONFIRMED"]) --> E{"Ticket already exists?"}
    E -->|yes| RET["Return existing ticket<br/>UNIQUE(booking_id)"]
    E -->|no| SNAP["Snapshot PNR, passenger, seat,<br/>segment, fare, trip times"]
    SNAP --> TOK["Sign token: HMAC-SHA256<br/>payload + key id + issuedAt"]
    TOK --> INS["Insert ticket"]
    INS --> C{"Unique violation?"}
    C -->|yes| RET
    C -->|no| OK["201 with printable ticket"]
    OK --> END(["Ticket available"])
    RET --> END
```

**Explanation.** One ticket per booking, enforced by a unique constraint rather
than a check-then-insert. The token is tamper-evident but grants no access; the
download endpoint still checks ownership.

**Failure paths.** Concurrent generation returns the existing ticket. A cancelled
booking's ticket is invalidated, not deleted.

---

## 21. `D-FLOW-21` — PNR generation

**Traces:** `BR-BOOKING-012`, `OQ-009`, `H-3`.

```mermaid
flowchart TD
    S(["Need a PNR"]) --> G["Generate random 6–8 char<br/>Crockford Base32, non-sequential"]
    G --> Q["SELECT 1 FROM bookings WHERE pnr = candidate"]
    Q --> E{"Exists?"}
    E -->|no| USE["Use candidate"]
    E -->|yes| N{"Attempts < max?"}
    N -->|yes| G
    N -->|no| FAIL["500 PNR_GENERATION_FAILED<br/>alert"]
    USE --> INS["INSERT with UNIQUE(pnr)"]
    INS --> C{"Unique violation 23505?"}
    C -->|"yes, outside transaction"| RETRY["Retry the whole operation"]
    C -->|no| OK["PNR assigned"]
    OK --> END(["PNR issued"])
    RETRY --> G
```

**Explanation.** The pre-check reduces collisions; the unique constraint is the
guarantee. Retry must occur **outside** the transaction, because a unique
violation aborts it in PostgreSQL (`H-3`).

**Failure paths.** Exhausted attempts → `500` with an alert; never a duplicate
PNR.

---

## 22. `D-FLOW-22` — QR code verification

**Traces:** `FR-TICKET-003`, `BR-TICKET-003`, `OQ-012`, `OQ-027`.

```mermaid
flowchart TD
    S(["Operator scans token"]) --> F{"Token format valid?"}
    F -->|no| X["Reject: malformed"]
    F -->|yes| SIG{"Signature verifies?"}
    SIG -->|no| X2["Reject: tampered"]
    SIG -->|yes| L["Load ticket and live booking"]
    L --> E{"Ticket exists?"}
    E -->|no| X3["Reject: unknown"]
    E -->|yes| ST{"Booking CONFIRMED and<br/>trip not cancelled?"}
    ST -->|no| X4["Reject: not valid for travel"]
    ST -->|yes| D{"Travel date matches today?"}
    D -->|no| X5["Reject: wrong date"]
    D -->|yes| OK["Valid: show passenger and seat"]
    OK --> AUD["Write verification audit"]
    AUD --> END(["Boarding allowed"])
```

**Explanation.** Verification reads live booking and trip status; the token alone
is not proof. QR encoding is a carrier for the signed token and is deferred
(`OQ-012`); the verification logic is identical for a printed code or a typed
reference.

**Failure paths.** Malformed, tampered, unknown, cancelled, or wrong-date tokens
are all rejected with a distinct reason.

---

## 23. `D-FLOW-23` — Booking cancellation

**Traces:** `FR-CANCEL-001`, `BR-BOOKING-018`, `OQ-004`.

```mermaid
flowchart TD
    S(["Cancel request"]) --> O{"Owner or administrator?"}
    O -->|no| X["404"]
    O -->|yes| ST{"Booking CONFIRMED?"}
    ST -->|no| C1["409 invalid state"]
    ST -->|yes| W{"Before cancellation cutoff?"}
    W -->|no| C2["409 CANCELLATION_WINDOW_CLOSED"]
    W -->|yes| TX["Begin transaction"]
    TX --> L["Lock booking row"]
    L --> AL["Release allocations"]
    AL --> T["Invalidate ticket"]
    T --> R["Compute refund tier"]
    R --> RF["Insert refund"]
    RF --> B["Booking CANCELLED"]
    B --> COM["Commit + audit"]
    COM --> OK["200 with refund summary"]
    OK --> END(["Cancelled"])
```

**Explanation.** Seat release, ticket invalidation, refund, status, and audit are
one transaction. Locking the booking row prevents a double refund from two
concurrent cancellations.

**Failure paths.** `404`, `409` for state or window. A refund failure moves the
refund to `FAILED` without rolling back the cancellation.

---

## 24. `D-FLOW-24` — Refund processing

**Traces:** `FR-REFUND-001`, `BR-PAYMENT-009`, `OQ-005`.

```mermaid
flowchart TD
    S(["Refund needed"]) --> P{"Captured payment exists?"}
    P -->|no| X["422 no captured payment"]
    P -->|yes| D{"Successful refund already exists?"}
    D -->|yes| R["Return existing refund"]
    D -->|no| T["Resolve tier by time before departure"]
    T --> A["Amount = captured × tier,<br/>rounded to poisha"]
    A --> V{"Amount <= captured?"}
    V -->|no| X2["Reject: exceeds captured"]
    V -->|yes| I["Insert refund PENDING"]
    I --> SB["Sandbox refund call"]
    SB --> OK{"Succeeded?"}
    OK -->|yes| DONE["REFUNDED + audit"]
    OK -->|no| F["FAILED, flag for review"]
    DONE --> END(["Refund recorded"])
    F --> END2(["Manual resolution"])
```

**Explanation.** One successful refund per payment, enforced by a partial unique
index. No real money moves; the sandbox records the outcome.

**Failure paths.** No payment `422`; duplicate returns the existing refund;
sandbox failure flags for review.

---

## 25. `D-FLOW-25` — Train creation

**Traces:** `FR-CATALOG-002`, `BR-CATALOG-002`.

```mermaid
flowchart TD
    S(["Operator submits train"]) --> A{"Role RAILWAY_OPERATOR<br/>or ADMINISTRATOR?"}
    A -->|no| X["403"]
    A -->|yes| V{"Schema valid?"}
    V -->|no| E["400 field errors"]
    E --> S
    V -->|yes| D{"Train number unique?"}
    D -->|no| C["409 duplicate"]
    C --> S
    D -->|yes| I["Insert train"]
    I --> AUD["Audit record"]
    AUD --> OK["201"]
    OK --> END(["Train available for scheduling"])
```

**Explanation.** A train is master data; creating one does not create trips
(`BR-SCHEDULE-001`).

**Failure paths.** `403`, `400`, `409`.

---

## 26. `D-FLOW-26` — Route management

**Traces:** `FR-CATALOG-003`, `BR-RESERVATION-002`, `AC-CATALOG-003b`.

```mermaid
flowchart TD
    S(["Operator edits route"]) --> V{"At least two stops?"}
    V -->|no| E1["422"]
    V -->|yes| U{"Stations unique within route?"}
    U -->|no| E2["422 duplicate station"]
    U -->|yes| O{"Sequences strictly increasing?"}
    O -->|no| E3["422 invalid order"]
    O -->|yes| T{"Times monotonic with day offsets?"}
    T -->|no| E4["422 invalid timing"]
    T -->|yes| USE{"Route referenced by a published trip?"}
    USE -->|yes| VER["Create new route version<br/>never mutate the trip"]
    USE -->|no| UPD["Update in place"]
    VER --> AUD["Audit"]
    UPD --> AUD
    AUD --> OK["200"]
    OK --> END(["Route saved"])
```

**Explanation.** A published trip snapshots its route. Editing the source route
must not retroactively change a trip a passenger already booked.

**Failure paths.** `422` for each structural violation; `409` if a referenced
stop is removed.

---

## 27. `D-FLOW-27` — Trip scheduling

**Traces:** `FR-SCHEDULE-001`, `BR-SCHEDULE-004`, `RISK-013`.

```mermaid
flowchart TD
    S(["Operator schedules a trip"]) --> V{"Train, route, date valid?"}
    V -->|no| E["422"]
    V -->|yes| D{"Unique train + service date?"}
    D -->|no| C["409"]
    D -->|yes| CFG{"Coaches, seats, fares configured?"}
    CFG -->|no| E2["422 incomplete configuration"]
    CFG -->|yes| TX["Begin transaction"]
    TX --> SNAP["Snapshot route stops, coaches, fares"]
    SNAP --> INV["Generate trip seat inventory"]
    INV --> P["Set status PUBLISHED"]
    P --> COM["Commit"]
    COM --> OK["201 trip published"]
    OK --> END(["Trip searchable"])
```

**Explanation.** Publication is atomic: a failure to generate inventory rolls
back the whole trip, so a published trip never has missing seats.

**Failure paths.** `422`, `409`. Cancelling a published trip with confirmed
bookings requires the refund path (`RISK-013`).

---

## 28. `D-FLOW-28` — Operator workflow

**Traces:** `FR-ADMIN-001`, `AC-AUTHZ-004`, `OQ-016`.

```mermaid
flowchart TD
    S(["Operator signs in"]) --> D["Operator dashboard"]
    D --> C["Manage catalog<br/>stations, trains, coaches, seats"]
    D --> R["Manage routes and stops"]
    D --> T["Schedule and publish trips"]
    D --> M["View trip manifests"]
    D --> V["Verify tickets"]
    C --> AUD["Audit every change"]
    R --> AUD
    T --> AUD
    M --> RO["Read-only, no passenger PII<br/>beyond the manifest need"]
    V --> AUD
    AUD --> END(["Operations complete"])
    RO --> END
```

**Explanation.** Operator scope is global in the MVP (`OQ-016`); route-level
scoping is a later refinement. Manifests show only what boarding requires.

**Failure paths.** Any action outside the operator permission set → `403` and an
audit record.

---

## 29. `D-FLOW-29` — Administrator workflow

**Traces:** `FR-ADMIN-002`, `BR-AUTH-003`, `SEC-022`.

```mermaid
flowchart TD
    S(["Administrator signs in"]) --> D["Administrator dashboard"]
    D --> U["User and role management"]
    D --> P["Policy configuration<br/>hold duration, seat limit, refund tiers"]
    D --> F["Fare configuration"]
    D --> A["Audit review"]
    D --> X["Payment and refund reconciliation"]
    U --> L{"Last active administrator?"}
    L -->|yes| BLOCK["409: cannot demote, disable, or delete"]
    L -->|no| APPLY["Apply change + audit"]
    P --> VER["Validate bounds, version the config"]
    VER --> APPLY
    F --> APPLY
    X --> APPLY
    APPLY --> END(["Change recorded"])
    BLOCK --> END
```

**Explanation.** The last-administrator guard prevents a lockout that would
require database access to recover. Configuration is versioned so existing
bookings keep their snapshots.

**Failure paths.** `409` for the last-admin guard; `422` for out-of-bounds
configuration.

---

## 30. `D-FLOW-30` — Complete end-to-end passenger booking journey

**Traces:** `UC-001`–`UC-011`, all `FR-*` for the passenger path.

```mermaid
flowchart TD
    A(["Visitor arrives"]) --> B["Browse or search journeys"]
    B --> C{"Registered?"}
    C -->|no| R["Register or log in"]
    R --> C
    C -->|yes| D["Select trip and segment"]
    D --> E["Select seats"]
    E --> H["Create hold<br/>atomic, expiring"]
    H --> I["Enter passenger details"]
    I --> J["Create booking<br/>PENDING_PAYMENT + PNR"]
    J --> K["Pay in sandbox"]
    K --> L{"Verified success?"}
    L -->|no| M{"Hold still valid?"}
    M -->|yes| K
    M -->|no| N["Booking EXPIRED"]
    L -->|yes| O["Booking CONFIRMED"]
    O --> P["Ticket generated<br/>signed token"]
    P --> Q["Passenger downloads ticket"]
    Q --> S{"Travel completed?"}
    S -->|yes| T["Booking COMPLETED"]
    S -->|"cancel before cutoff"| U["Cancel + refund tier"]
    U --> V["Seats released"]
    T --> END(["Journey closed"])
    V --> END
    N --> END
```

**Explanation.** This is the composite view: every earlier flow is a subgraph of
this one. The two ways a journey ends without travel are expiry and
cancellation, and both release seats.

**Failure paths.** Any failure returns to a recoverable state until the hold
expires; after expiry the only paths are a new booking or abandonment.
