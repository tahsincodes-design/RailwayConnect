# Sequence Diagrams

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** D5 — Sequence diagrams
- **Related:** [`../README.md`](../README.md), [`../state-machines/README.md`](../state-machines/README.md), [`../../07-architecture/LLD.md`](../../07-architecture/LLD.md)

> Fourteen diagrams, `D-SEQ-01`…`D-SEQ-14`. Participants are limited to the
> components that genuinely exchange messages. `alt` and `opt` blocks show the
> alternative and conditional paths the milestone requires.

---

## 1. `D-SEQ-01` — User registration

**Traces:** `FR-AUTH-001`, `BR-AUTH-001`.

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant W as Next.js
    participant A as Express API
    participant BA as Better Auth
    participant DB as PostgreSQL

    B->>W: Submit registration form
    W->>A: POST /api/v1/auth/register
    A->>A: Zod validate (reject unknown fields)
    alt invalid
        A-->>W: 400 { error.details }
        W-->>B: Field errors
    else valid
        A->>A: Rate limit check
        alt over limit
            A-->>W: 429 Retry-After
        else allowed
            A->>DB: SELECT user by email
            alt email exists
                A-->>W: 409 generic conflict
            else new
                A->>BA: Hash password, create account
                BA->>DB: INSERT account
                A->>DB: INSERT profile (role = PASSENGER)
                A->>DB: INSERT audit (account.created)
                A-->>W: 201 + Set-Cookie session
                W-->>B: Redirect to dashboard
            end
        end
    end
```

**Notes.** The role is never read from the request. Account creation and profile
creation are one transaction.

---

## 2. `D-SEQ-02` — User login

**Traces:** `FR-AUTH-002`, `SEC-011`, `SEC-013`.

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
    A->>A: Zod validate
    A->>A: Throttle check by account and IP
    alt throttled
        A-->>W: 429
    else allowed
        A->>DB: Load account by email
        alt no account
            A->>A: Constant-time dummy hash
            A-->>W: 401 generic
        else account found
            A->>BA: Verify password
            alt invalid
                A->>DB: Increment failure counter
                A-->>W: 401 generic
            else valid and active
                A->>BA: Create session
                BA->>DB: INSERT session
                A->>DB: Reset failure counter
                A-->>W: 200 + Set-Cookie (HttpOnly, Secure, SameSite)
                W-->>B: Redirect to dashboard
            end
        end
    end
```

**Notes.** Both failure branches return the same body and status. Session
creation is server-side and revocable.

---

## 3. `D-SEQ-03` — Train search

**Traces:** `FR-SEARCH-001`, `FR-SEARCH-002`, `BR-SEARCH-001`.

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant W as Next.js (RSC)
    participant A as Express API
    participant DB as PostgreSQL

    B->>W: GET /search?from=..&to=..&date=..
    W->>A: GET /api/v1/search/trips
    A->>A: Validate stations, date, bounds
    alt invalid
        A-->>W: 400
    else valid
        A->>DB: SELECT trips joined to two trip_stops
        Note over A,DB: origin.sequence < destination.sequence<br/>status = PUBLISHED
        DB-->>A: candidate trips
        A->>DB: Aggregate overlapping allocations per class
        DB-->>A: occupancy counts
        A->>A: Compute fare server-side
        A->>A: Apply allowlisted sort and limit
        A-->>W: 200 { data, meta.nextCursor }
        W-->>B: Render results (or empty state)
    end
```

**Notes.** The frontend never computes fare or availability. An empty result is
`200`, not `404`.

---

## 4. `D-SEQ-04` — Seat availability

**Traces:** `FR-INVENTORY-004`, `BR-RESERVATION-008`.

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant W as Next.js
    participant A as Express API
    participant INV as Inventory service
    participant DB as PostgreSQL

    B->>W: Open seat map
    W->>A: GET /api/v1/trips/:id/seat-map?from=2&to=5
    A->>INV: getSeatMap(tripId, from, to)
    INV->>DB: BEGIN
    INV->>DB: UPDATE seat_allocations SET status='RELEASED'<br/>WHERE status='HELD' AND expires_at <= now()<br/>AND range && [from,to)
    INV->>DB: SELECT seats LEFT JOIN allocations<br/>WHERE status IN ('HELD','CONFIRMED')<br/>AND range && [from,to)
    DB-->>INV: occupancy
    INV->>DB: COMMIT
    INV-->>A: seat map with free/taken
    A-->>W: 200
    W-->>B: Render seat map
```

**Notes.** Expired holds are released before the map is built. Availability is
advisory; the hold endpoint rechecks authoritatively.

---

## 5. `D-SEQ-05` — Atomic seat reservation

**Traces:** `FR-INVENTORY-005`, `BR-RESERVATION-005`, `AC-INVENTORY-005e`.

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant A as Express API
    participant INV as Inventory service
    participant DB as PostgreSQL

    B->>A: POST /api/v1/holds {tripId, from, to, seatIds}
    A->>A: Authenticate + Zod validate
    A->>INV: createHold(...)
    INV->>DB: BEGIN
    INV->>DB: UPDATE stale holds -> RELEASED (range)
    loop each seat
        INV->>DB: INSERT seat_allocation (HELD, expires_at)
    end
    alt exclusion violation 23P01
        DB-->>INV: error
        INV->>DB: ROLLBACK
        INV-->>A: Conflict(SEAT_UNAVAILABLE)
        A-->>B: 409
    else all inserted
        INV->>DB: INSERT reservation
        INV->>DB: COMMIT
        INV-->>A: hold {id, expiresAt}
        A-->>B: 201
    end
```

**Notes.** One transaction for all seats. A partial hold is never persisted.

---

## 6. `D-SEQ-06` — Concurrent reservation requests

**Traces:** `RISK-001`, `BR-RESERVATION-004`, `ADR-0007`.

```mermaid
sequenceDiagram
    autonumber
    participant P1 as Passenger A
    participant P2 as Passenger B
    participant A as Express API
    participant DB as PostgreSQL

    P1->>A: POST /holds seat 12A [1,3)
    P2->>A: POST /holds seat 12A [2,4)
    par concurrent
        A->>DB: BEGIN (tx1)
        A->>DB: INSERT allocation 12A [1,3)
    and
        A->>DB: BEGIN (tx2)
        A->>DB: INSERT allocation 12A [2,4)
    end
    Note over DB: GiST exclusion evaluates atomically
    DB-->>A: tx1 commit OK
    DB-->>A: tx2 23P01 exclusion_violation
    A->>DB: ROLLBACK (tx2)
    A-->>P1: 201 hold created
    A-->>P2: 409 SEAT_UNAVAILABLE
```

**Notes.** Exactly one succeeds. The database decides; neither request saw the
other's uncommitted row, and that is fine because the constraint is evaluated at
write time.

**Alternative.** If the deployment chooses `SERIALIZABLE`, one transaction may
receive `40001` instead; it is retried a bounded number of times and then
returns `409`.

---

## 7. `D-SEQ-07` — Booking creation

**Traces:** `FR-BOOKING-001`, `FR-BOOKING-003`, `H-3`.

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant A as Express API
    participant BK as Booking service
    participant DB as PostgreSQL

    B->>A: POST /bookings (Idempotency-Key)
    A->>A: Authenticate + validate
    A->>DB: Lookup idempotency key
    alt replay, same fingerprint
        A-->>B: Original response
    else replay, different fingerprint
        A-->>B: 409 IDEMPOTENCY_MISMATCH
    else new
        A->>BK: createBooking(...)
        BK->>DB: BEGIN
        BK->>DB: SELECT reservation FOR UPDATE
        alt expired or not owned
            BK->>DB: ROLLBACK
            BK-->>A: Conflict(HOLD_EXPIRED)
            A-->>B: 409
        else valid
            BK->>BK: Generate PNR (pre-check)
            BK->>DB: INSERT booking, passengers, booking_seats
            BK->>DB: UPDATE reservation SET status='CONVERTED'<br/>WHERE status='HELD' AND expires_at > now()
            alt rowCount = 0
                BK->>DB: ROLLBACK
                BK-->>A: Conflict(HOLD_EXPIRED)
                A-->>B: 409
            else rowCount = 1
                BK->>DB: COMMIT
                BK-->>A: booking {id, pnr}
                A-->>B: 201
            end
        end
    end
```

**Notes.** PNR collision handling is **outside** the transaction. A unique
violation inside it would abort the whole unit of work (`H-3`).

---

## 8. `D-SEQ-08` — Payment checkout

**Traces:** `FR-PAYMENT-001`, `BR-PAYMENT-003`.

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant A as Express API
    participant PAY as Payment service
    participant SB as Sandbox provider
    participant DB as PostgreSQL

    B->>A: POST /bookings/:id/payment
    A->>A: Authenticate + ownership
    A->>PAY: initiate(bookingId)
    PAY->>DB: SELECT booking (status = PENDING_PAYMENT)
    alt not eligible
        PAY-->>A: Conflict
        A-->>B: 409
    else eligible
        PAY->>DB: INSERT payment (PENDING, amount from snapshot)
        PAY->>SB: createIntent(amount, currency, reference)
        alt sandbox unavailable
            PAY->>DB: payment stays PENDING
            PAY-->>A: Dependency unavailable
            A-->>B: 503
        else created
            SB-->>PAY: intent {reference, checkoutUrl}
            PAY->>DB: UPDATE payment SET provider_reference
            PAY-->>A: payment
            A-->>B: 201 { checkoutUrl }
            B->>SB: Complete payment in sandbox
        end
    end
```

**Notes.** The amount comes from the server-side fare snapshot. The redirect
result is not trusted.

---

## 9. `D-SEQ-09` — Successful payment webhook

**Traces:** `FR-PAYMENT-002`, `BR-PAYMENT-004`, `SEC-015`.

```mermaid
sequenceDiagram
    autonumber
    participant SB as Sandbox provider
    participant A as Express API
    participant PAY as Payment service
    participant INV as Inventory service
    participant DB as PostgreSQL

    SB->>A: POST /webhooks/payment (signed)
    A->>PAY: handleEvent(payload, signature)
    PAY->>PAY: Verify HMAC + timestamp tolerance
    alt invalid
        PAY->>DB: INSERT audit (webhook.rejected)
        PAY-->>A: Unauthorized
        A-->>SB: 401
    else valid
        PAY->>DB: BEGIN
        PAY->>DB: INSERT payment_event (UNIQUE provider+id)
        PAY->>DB: SELECT booking FOR UPDATE
        alt hold still valid
            PAY->>DB: UPDATE booking SET status='CONFIRMED'
            PAY->>INV: confirmAllocations(bookingId)
            INV->>DB: UPDATE allocations SET status='CONFIRMED'
            PAY->>DB: INSERT ticket
            PAY->>DB: COMMIT
            PAY-->>A: confirmed
            A-->>SB: 200
        else hold expired
            PAY->>DB: UPDATE booking SET status='PAYMENT_REVIEW'
            PAY->>DB: COMMIT
            PAY-->>A: review
            A-->>SB: 200 (recorded)
        end
    end
```

**Notes.** Event insert and state transition share one transaction, so a crash
cannot record an event without applying it, or apply it twice.

---

## 10. `D-SEQ-10` — Duplicate payment webhook

**Traces:** `BR-PAYMENT-006`, `AC-PAYMENT-002c`.

```mermaid
sequenceDiagram
    autonumber
    participant SB as Sandbox provider
    participant A as Express API
    participant PAY as Payment service
    participant DB as PostgreSQL

    SB->>A: Event #1
    A->>PAY: handleEvent
    PAY->>DB: INSERT event + transition
    DB-->>PAY: committed
    PAY-->>A: confirmed
    A-->>SB: 200

    SB->>A: Event #1 again (retry)
    A->>PAY: handleEvent
    PAY->>DB: SELECT event by (provider, id)
    DB-->>PAY: existing row + recorded outcome
    PAY-->>A: same outcome
    A-->>SB: 200 (no new effect)

    par concurrent duplicates
        SB->>A: Event #1 (parallel)
        A->>PAY: handleEvent
        PAY->>DB: INSERT event
        DB-->>PAY: 23505 unique_violation
        PAY->>DB: SELECT existing outcome
        PAY-->>A: same outcome
        A-->>SB: 200
    end
```

**Notes.** The unique constraint, not the pre-check, is the real protection.
Neither path creates a second booking, charge, or ticket.

---

## 11. `D-SEQ-11` — Payment after reservation expiration

**Traces:** `BR-PAYMENT-007`, `FR-PAYMENT-004`.

```mermaid
sequenceDiagram
    autonumber
    participant SB as Sandbox provider
    participant A as Express API
    participant PAY as Payment service
    participant INV as Inventory service
    participant DB as PostgreSQL

    Note over DB: Sweeper or write path already released the hold
    SB->>A: Success event (late)
    A->>PAY: handleEvent
    PAY->>DB: Verify signature, amount, currency
    PAY->>DB: BEGIN
    PAY->>DB: INSERT payment_event
    PAY->>DB: SELECT booking FOR UPDATE
    DB-->>PAY: status = EXPIRED
    PAY->>INV: canRebook(segment, seats)
    alt inventory free
        INV->>DB: INSERT new allocations (HELD)
        PAY->>DB: INSERT replacement booking + link
        PAY->>DB: UPDATE booking SET status='CONFIRMED'
        PAY->>DB: INSERT ticket
        PAY->>DB: COMMIT
        A-->>SB: 200 (rebooked)
    else inventory taken
        PAY->>DB: INSERT refund (PENDING)
        PAY->>DB: UPDATE booking SET status='REFUNDED'
        PAY->>DB: COMMIT
        A-->>SB: 200 (refunded)
    else refund fails
        PAY->>DB: UPDATE booking SET status='PAYMENT_REVIEW'
        PAY->>DB: COMMIT
        A-->>SB: 200 (flagged)
    end
```

**Notes.** The original expired booking is never revived, because its seats may
already belong to someone else. The payment is reconciled, not silently applied.

---

## 12. `D-SEQ-12` — Ticket generation

**Traces:** `FR-TICKET-001`, `OQ-027`.

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant A as Express API
    participant T as Ticket service
    participant DB as PostgreSQL

    B->>A: GET /bookings/:id/ticket
    A->>A: Authenticate + ownership
    A->>T: getOrCreate(bookingId)
    T->>DB: SELECT ticket WHERE booking_id = ?
    alt exists
        DB-->>T: ticket
    else none
        T->>DB: SELECT booking (must be CONFIRMED)
        alt not confirmed
            T-->>A: Conflict
            A-->>B: 409
        else confirmed
            T->>T: Build snapshot (PNR, seat, segment, fare)
            T->>T: Sign HMAC-SHA256 token (key id + issuedAt)
            T->>DB: INSERT ticket
            alt unique violation (concurrent)
                T->>DB: SELECT existing
            end
        end
    end
    T-->>A: ticket
    A-->>B: 200 printable HTML
```

**Notes.** `UNIQUE(booking_id)` makes generation idempotent under concurrency.

---

## 13. `D-SEQ-13` — Booking cancellation

**Traces:** `FR-CANCEL-001`, `BR-BOOKING-018`.

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant A as Express API
    participant BK as Booking service
    participant INV as Inventory service
    participant DB as PostgreSQL

    B->>A: POST /bookings/:id/cancel
    A->>A: Authenticate + ownership (404 if foreign)
    A->>BK: cancel(bookingId, reason)
    BK->>DB: BEGIN
    BK->>DB: SELECT booking FOR UPDATE
    alt not CONFIRMED
        BK->>DB: ROLLBACK
        BK-->>A: Conflict(INVALID_STATE)
        A-->>B: 409
    else outside cancellation window
        BK->>DB: ROLLBACK
        BK-->>A: Conflict(WINDOW_CLOSED)
        A-->>B: 409
    else allowed
        BK->>INV: releaseAllocations(bookingId)
        INV->>DB: UPDATE allocations SET status='RELEASED'
        BK->>DB: UPDATE ticket SET status='VOID'
        BK->>DB: INSERT refund (tier)
        BK->>DB: UPDATE booking SET status='CANCELLED'
        BK->>DB: INSERT audit
        BK->>DB: COMMIT
        BK-->>A: cancellation + refund summary
        A-->>B: 200
    end
```

**Notes.** Row lock on the booking prevents a double refund from concurrent
cancellations.

---

## 14. `D-SEQ-14` — Refund processing

**Traces:** `FR-REFUND-001`, `BR-PAYMENT-009`.

```mermaid
sequenceDiagram
    autonumber
    participant A as Express API
    participant RF as Refund service
    participant SB as Sandbox provider
    participant DB as PostgreSQL

    A->>RF: refund(paymentId, reason)
    RF->>DB: SELECT captured payment
    alt none
        RF-->>A: Unprocessable(NO_PAYMENT)
    else captured
        RF->>DB: SELECT successful refund WHERE payment_id
        alt exists
            RF-->>A: existing refund (idempotent)
        else none
            RF->>RF: Resolve tier by time before departure
            RF->>DB: INSERT refund (PENDING, amount)
            RF->>SB: refund(amount, reference)
            alt success
                SB-->>RF: refunded
                RF->>DB: UPDATE refund SET status='REFUNDED'
                RF->>DB: INSERT audit
                RF-->>A: refunded
            else failure
                SB-->>RF: error
                RF->>DB: UPDATE refund SET status='FAILED'
                RF->>DB: INSERT audit
                RF-->>A: failed (flagged)
            end
        end
    end
```

**Notes.** A partial unique index on successful refunds makes double refunds
impossible even under concurrency.
