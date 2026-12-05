# Algorithms and Critical Business Logic

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** G — Algorithms
- **Related:** [`../09-database/seat-inventory.md`](../09-database/seat-inventory.md), [`../08-diagrams/flowcharts/README.md`](../08-diagrams/flowcharts/README.md), [`../07-architecture/adr/ADR-0009-segment-reservation.md`](../07-architecture/adr/ADR-0009-segment-reservation.md)

> Pseudocode and interface descriptions only. No implementation code. Complexity
> is stated with its assumption; where the assumption is weak, it says so.

**Flowchart policy.** Eight algorithms carry their own flowchart below. The other
eight are the same processes as a numbered business flowchart, so they reference
the diagram rather than duplicating it — a second copy would be a second source
of truth.

---

## 1. Train search

**Objective.** Return published trips serving the requested station pair on a
date, with server-computed fare and availability.

**Inputs.** `fromCode`, `toCode`, `date`, optional `class`, `sort`, `limit`, `cursor`.
**Outputs.** Ordered list of trip summaries plus a cursor.
**Preconditions.** Stations exist and are active; `from ≠ to`; date within the
booking horizon.

```text
searchTrips(fromCode, toCode, date):
  require fromCode != toCode
  require date within [today, today + horizon]
  origin <- station by code; destination <- station by code
  if origin is null or destination is null: return []

  candidates <- SELECT t.*
                FROM trips t
                JOIN trip_stops o ON o.trip_id = t.id AND o.station_id = origin.id
                JOIN trip_stops d ON d.trip_id = t.id AND d.station_id = destination.id
                WHERE t.service_date = date
                  AND t.status = 'PUBLISHED'
                  AND o.sequence < d.sequence

  for each candidate:
     fare[class] <- fareFor(candidate, o.sequence, d.sequence, class)
     available[class] <- countAvailable(candidate, o.sequence, d.sequence, class)

  sort by allowlisted key
  return page(candidates, limit, cursor)
```

**Database operations.** Two joins on `trip_stops`, one aggregate over
`seat_allocations` per class.
**Transaction.** Read-only; no transaction required beyond statement consistency.
**Complexity.** `O(k log k)` for `k` candidates plus `O(n)` per availability
aggregate. With the index on `(station_id, sequence)` the join is index-driven;
`k` is small (a handful of trains per route per day). **Assumption:** the dataset
is a demo, not a national timetable. No claim is made about national-scale
performance.

**Edge cases.** Same station rejected at validation. Reversed stations yield no
match. A date at the horizon boundary is inclusive. A cancelled trip is excluded.
**Failure.** `400` for invalid input; `200` with an empty array is valid.

**Flowchart:** [`D-FLOW-05`](../08-diagrams/flowcharts/README.md).

---

## 2. Route matching

**Objective.** Determine whether a trip serves the requested segment and return
the stop bounds.

**Inputs.** `tripId`, `originStationId`, `destinationStationId`.
**Outputs.** `{ originSequence, destinationSequence }` or `null`.

```text
matchSegment(trip, origin, destination):
  o <- tripStop(trip, origin)
  d <- tripStop(trip, destination)
  if o is null or d is null: return null
  if o.sequence >= d.sequence: return null
  return { originSequence: o.sequence, destinationSequence: d.sequence }
```

**Complexity.** `O(1)` with an index on `(trip_id, station_id)`.
**Edge case.** A loop route visiting a station twice is rejected at route
creation (`UNIQUE(route_id, station_id)`), so ambiguity cannot arise.

**Flowchart:** [`D-FLOW-06`](../08-diagrams/flowcharts/README.md).

---

## 3. Trip filtering

**Objective.** Remove trips that cannot be sold.

```text
isSellable(trip, now):
  return trip.status = 'PUBLISHED'
     and trip.departureAt - now > SALES_CUTOFF
     and trip.serviceDate >= today(Asia/Dhaka)
```

**Note.** The cutoff is a configuration value (`BR-BOOKING-020`), proposed at
30 minutes. It is **not** hardcoded in the UI.

**Flowchart:** [`D-FLOW-05`](../08-diagrams/flowcharts/README.md).

---

## 4. Seat availability

**Objective.** List seats free for a segment.

```text
availableSeats(tripId, fromSeq, toSeq):
  require 1 <= fromSeq < toSeq <= maxSequence(tripId)
  BEGIN
    releaseStaleHolds(tripId, fromSeq, toSeq)      -- see algorithm 8
    rows <- SELECT s.id, s.label, c.code, c.travel_class
            FROM seats s JOIN coaches c ON c.id = s.coach_id
            WHERE c.train_id = (SELECT train_id FROM trips WHERE id = tripId)
              AND NOT EXISTS (
                SELECT 1 FROM seat_allocations a
                WHERE a.trip_id = tripId AND a.seat_id = s.id
                  AND a.status IN ('HELD','CONFIRMED')
                  AND int4range(a.origin_stop_sequence, a.destination_stop_sequence, '[)')
                      && int4range(fromSeq, toSeq, '[)'))
  COMMIT
  return rows
```

**Transaction.** The release and the read are in one transaction so the answer
is not based on a set that is about to change.
**Complexity.** `O(S log A)` for `S` seats and `A` allocations, using the GiST
index. **Assumption:** per-trip allocation counts are in the hundreds.

**Flowchart:** [`D-FLOW-07`](../08-diagrams/flowcharts/README.md).

---

## 5. Segment overlap detection

**Objective.** Decide whether two stop ranges conflict.

**Inputs.** Two half-open ranges `[a1, a2)` and `[b1, b2)`.
**Outputs.** Boolean.

```text
overlaps(a1, a2, b1, b2):
  return a1 < b2 and b1 < a2
```

This is the definition in `BR-RESERVATION-004`. With half-open ranges, `[1,3)` and
`[3,4)` do **not** overlap because `3 < 4` is true but `3 < 3` is false.

**Where it is enforced.** PostgreSQL, via
`int4range(a1, a2, '[)') && int4range(b1, b2, '[)')` in the exclusion constraint.
The application function exists for tests and for UI hints; it is never the
authority.

**Complexity.** `O(1)`.

**Flowchart:** [`D-FLOW-09`](../08-diagrams/flowcharts/README.md).

---

## 6. Fare calculation

**Objective.** Compute a server-side fare in integer poisha.

**Inputs.** `tripId`, `travelClass`, `fromSeq`, `toSeq`, `passengerType`.
**Outputs.** Integer `fareMinor`.

```text
fareFor(trip, class, fromSeq, toSeq, passengerType):
  fareRule <- trip_fares[trip, class]           -- snapshot, not the live rule table
  distanceKm <- (tripStop(trip, toSeq).cumulativeKm - tripStop(trip, fromSeq).cumulativeKm)
  base <- max(fareRule.minimumFareMinor, distanceKm * fareRule.ratePerKmMinor)
  multiplierBp <- 10000 if ADULT else fareRule.childMultiplierBp
  raw <- base * multiplierBp
  fare <- roundHalfUp(raw, 10000)                -- integer division, documented
  return fare
```

**Rounding rule.** Half-up on the final division, applied per seat. This must be
fixed before implementation: rounding per seat versus per booking produces
different totals (`M-4`).
**Complexity.** `O(1)`.
**Edge case.** A zero-distance segment is impossible because
`fromSeq < toSeq`; a zero fare is rejected unless a documented rule allows it.
**Failure.** Missing `trip_fares` row → `422`.

**Flowchart:** [`D-FLOW-13`](../08-diagrams/flowcharts/README.md).

---

## 7. Seat reservation (hold creation)

**Objective.** Atomically claim one or more seats for a segment.

**Inputs.** `userId`, `tripId`, `fromSeq`, `toSeq`, `seatIds[]`.
**Outputs.** Hold id and `expiresAt`.
**Preconditions.** Authenticated; seats belong to the trip; count ≤ limit.

```text
createHold(user, tripId, from, to, seatIds):
  require 1 <= from < to
  require 1 <= |seatIds| <= MAX_SEATS_PER_BOOKING
  require all seats belong to tripId

  seatIds <- sort(seatIds)                        -- deterministic lock order
  expiresAt <- now() + SEAT_HOLD_MINUTES

  BEGIN
    releaseStaleHolds(tripId, from, to)

    reservation <- INSERT reservations(user, tripId, from, to, 'ACTIVE', expiresAt)

    for seatId in seatIds:
       INSERT seat_allocations(tripId, seatId, reservation.id, from, to,
                               'HELD', expiresAt)
       -- exclusion constraint may raise 23P01 here

    COMMIT
    return { id: reservation.id, expiresAt }
  EXCEPTION
    when exclusion_violation (23P01):
       ROLLBACK
       raise Conflict(SEAT_UNAVAILABLE)
    when deadlock_detected (40P01) or serialization_failure (40001):
       ROLLBACK
       retry up to 3 times with jitter
       raise Conflict(RETRY_LATER)
```

**Transaction.** One transaction for release, reservation, and all allocations.
**Complexity.** `O(n log n)` for sorting `n` seats; `n ≤ 10`.
**Edge cases.** Duplicate seat ids rejected at validation. A seat from another
trip rejected. Concurrent identical requests: one wins, the other gets `409`.
**Failure.** No partial hold is ever persisted.

**Flowchart:** [`D-FLOW-09`](../08-diagrams/flowcharts/README.md).

---

## 8. Reservation expiration

**Objective.** Release seats whose hold has lapsed.

```text
releaseStaleHolds(tripId, from, to):
  UPDATE seat_allocations
     SET status = 'RELEASED', released_at = now(), updated_at = now()
   WHERE trip_id = tripId
     AND status = 'HELD'
     AND expires_at <= now()
     AND int4range(origin_stop_sequence, destination_stop_sequence, '[)')
         && int4range(from, to, '[)')

sweeperTick(batchSize):
  loop:
    rows <- UPDATE seat_allocations
              SET status = 'RELEASED', released_at = now()
            WHERE id IN (
              SELECT id FROM seat_allocations
               WHERE status = 'HELD' AND expires_at <= now()
               LIMIT batchSize
               FOR UPDATE SKIP LOCKED)
            RETURNING id
    if rows is empty: break
    emit metric(rows.count)
```

**Why the sweeper uses `SKIP LOCKED`.** It can run concurrently with a booking
transaction without blocking it, and without processing the same rows twice.
**Correctness.** The sweeper is a backstop. Every write path releases its own
range first, so correctness does not depend on the sweeper.

**Flowchart:** [`D-FLOW-10`](../08-diagrams/flowcharts/README.md).

---

## 9. Double-booking prevention

**Objective.** Guarantee that no two active allocations overlap for the same
seat and trip.

**Mechanism.** Not an algorithm in application code — a database constraint.

```sql
ALTER TABLE seat_allocations
  ADD CONSTRAINT seat_allocations_no_overlap
  EXCLUDE USING gist (
    trip_id WITH =,
    seat_id WITH =,
    int4range(origin_stop_sequence, destination_stop_sequence, '[)') WITH &&
  )
  WHERE (status IN ('HELD', 'CONFIRMED'));
```

**Proof sketch.** The constraint is evaluated by the index at insert time. If two
transactions attempt overlapping active rows, the second insert either blocks
until the first commits and then fails, or fails immediately. There is no
interleaving in which both commit.

**What is *not* sufficient:** a prior `SELECT` (race window), a frontend check, an
in-process cache, a Redis lock (`AGENTS.md` §8.2).

**Failure handling.** `23P01` → `409 SEAT_UNAVAILABLE`. `40P01` → bounded retry,
then `409`.

**Flowchart:** [`D-SEQ-06`](../08-diagrams/sequence/README.md).

---

## 10. Booking confirmation

**Objective.** Convert a hold into a booking and, later, confirm it on payment.

```text
createBooking(user, holdId, passengers, idempotencyKey):
  require |passengers| = |hold.seats|
  BEGIN
    hold <- SELECT reservations WHERE id = holdId FOR UPDATE
    require hold.user_id = user.id
    require hold.status = 'ACTIVE' and hold.expires_at > now()

    pnr <- generatePnr()                     -- retried OUTSIDE this transaction
    total <- sum(fareFor(...) for each seat)

    booking <- INSERT bookings(user, trip, hold, pnr, 'PENDING_PAYMENT', total)
    INSERT passengers(booking, passengers)
    INSERT booking_seats(booking, allocation, passenger, fare)

    updated <- UPDATE reservations SET status='CONVERTED'
                WHERE id = holdId AND status='ACTIVE' AND expires_at > now()
    require updated.rowCount = 1             -- else rollback, 409 HOLD_EXPIRED

    COMMIT
    return booking
  EXCEPTION unique_violation on bookings.pnr:
    ROLLBACK
    retry whole operation (bounded)          -- new PNR, new transaction
```

**Critical detail.** PNR collision retry must happen **outside** the
transaction. In PostgreSQL a unique violation aborts the transaction (`25P02`),
so an in-transaction retry is impossible without a savepoint (`H-3`).

**Complexity.** `O(n)` for `n` passengers/seats.

**Flowchart:** [`D-FLOW-12`](../08-diagrams/flowcharts/README.md).

---

## 11. Payment verification

**Objective.** Accept a payment only when the provider event is authentic and
consistent with the booking.

```text
verifyPayment(rawBody, signature, timestamp):
  require |now() - timestamp| <= 300s
  expected <- hmacSha256(PAYMENT_WEBHOOK_SECRET, timestamp + "." + rawBody)
  require constantTimeEquals(expected, signature)

  event <- parse(rawBody)                    -- only after signature check
  require event.currency = 'BDT'
  require event.amountMinor > 0

  BEGIN
    existing <- SELECT payment_events WHERE provider=? AND provider_event_id=?
    if existing is not null:
       COMMIT
       return { outcome: existing.outcome, duplicate: true }

    payment <- SELECT payments WHERE provider_reference = event.paymentReference FOR UPDATE
    require payment is not null
    require payment.amount_minor = event.amountMinor
    require payment.currency = event.currency

    INSERT payment_events(...)
    booking <- SELECT bookings WHERE id = payment.booking_id FOR UPDATE

    if event.status = 'failed':
       payment.status <- 'FAILED'
    else if booking.status = 'PENDING_PAYMENT' and holdIsValid(booking):
       payment.status <- 'SUCCEEDED'
       booking.status <- 'CONFIRMED'
       allocations -> 'CONFIRMED'
       INSERT ticket
    else if booking.status = 'EXPIRED':
       payment.status <- 'SUCCEEDED'
       booking.status <- 'PAYMENT_REVIEW'
    else:
       raise Conflict(INVALID_STATE)

    COMMIT
    return { outcome: booking.status, duplicate: false }
```

**Order matters.** Signature before parsing, parsing before amount checks,
uniqueness before mutation.
**Failure.** Invalid signature `401`; mismatch `422`; unknown reference rejected
and logged.

**Flowchart:** [`D-FLOW-15`](../08-diagrams/flowcharts/README.md).

---

## 12. Payment idempotency

**Objective.** Process each provider event exactly once, including under
concurrent delivery.

```text
processEvent(event):
  BEGIN
    INSERT INTO payment_events (provider, provider_event_id, payload_hash, ...)
    VALUES (...)
    ON CONFLICT (provider, provider_event_id) DO NOTHING
    RETURNING id

    if no row returned:
       existing <- SELECT outcome FROM payment_events
                    WHERE provider=? AND provider_event_id=?
       COMMIT
       return existing.outcome            -- duplicate
    ...
  COMMIT
```

**Why `ON CONFLICT DO NOTHING` and not a pre-check:** two concurrent duplicates
can both pass a `SELECT`. Only one `INSERT` can succeed. The constraint is the
decision.
**Retention.** Events are never deleted; they are the audit trail.

**Flowchart:** [`D-FLOW-19`](../08-diagrams/flowcharts/README.md).

---

## 13. PNR generation

**Objective.** Produce a unique, non-sequential, human-readable reference.

```text
generatePnr():
  alphabet <- "0123456789ABCDEFGHJKMNPQRSTVWXYZ"   -- Crockford Base32, no I L O U
  for attempt in 1..8:
     candidate <- random 7 chars from alphabet
     if SELECT 1 FROM bookings WHERE pnr = candidate is null:
        return candidate
  raise InternalError(PNR_GENERATION_FAILED)
```

**Why a pre-check plus a unique constraint:** the pre-check keeps the common case
cheap; the constraint guarantees correctness. A collision at insert time is
handled by retrying the **whole** operation (algorithm 10), not by looping inside
the transaction.

**Entropy.** 32^7 ≈ 3.4 × 10^10 combinations. **Assumption:** the demo has far
fewer than 10^6 bookings, so collision probability per attempt is negligible.
**Excluded characters** avoid `0/O` and `1/I/L` confusion.

**Flowchart:** [`D-FLOW-21`](../08-diagrams/flowcharts/README.md).

---

## 14. Ticket verification

**Objective.** Decide whether a token is valid for travel now.

```text
verifyTicket(token):
  parsed <- parseCompact(token)              -- header.payload.signature
  require parsed.keyId is a known key
  expected <- hmacSha256(key(parsed.keyId), parsed.header + "." + parsed.payload)
  require constantTimeEquals(expected, parsed.signature)

  ticket <- SELECT tickets WHERE id = parsed.ticketId
  require ticket is not null
  require ticket.status = 'ISSUED'

  booking <- SELECT bookings WHERE id = ticket.booking_id
  require booking.status = 'CONFIRMED'
  require booking.trip.status in ('PUBLISHED','DEPARTED')
  require travelDate(booking) = today(Asia/Dhaka)

  return { valid: true, pnr, passengerName, seat, travelDate }
```

**Key property.** The token is tamper-evident but **grants no access**. Ownership
is checked separately on download; verification checks live booking state, so a
cancelled trip invalidates tickets without rewriting every row.

**Flowchart:** [`D-FLOW-22`](../08-diagrams/flowcharts/README.md).

---

## 15. Booking cancellation

```text
cancelBooking(user, bookingId, reason):
  BEGIN
    booking <- SELECT bookings WHERE id = bookingId FOR UPDATE
    require booking is not null and booking.user_id = user.id   -- else 404
    require booking.status = 'CONFIRMED'
    require now() <= departureAt(booking) - CANCELLATION_CUTOFF

    releaseAllocations(booking)                 -- CONFIRMED -> RELEASED
    UPDATE tickets SET status='VOID' WHERE booking_id = booking.id
    tier <- refundTier(booking, now())
    refund <- INSERT refunds(payment, booking, amount, tier, 'PENDING')
    UPDATE bookings SET status='CANCELLED', cancelled_at=now(), reason=?
    INSERT audit(actor=user, action='booking.cancelled', target=booking.id)
    COMMIT
    return { booking, refund }
```

**Why `FOR UPDATE`:** two concurrent cancellations would otherwise both compute a
refund and both insert one. The row lock plus the partial unique index make a
double refund impossible.

**Flowchart:** [`D-FLOW-23`](../08-diagrams/flowcharts/README.md).

---

## 16. Refund calculation

```text
refundTier(booking, now):
  hoursBeforeDeparture <- (departureAt - now) in hours
  if booking.trip.status = 'CANCELLED_BY_OPERATOR': return 100
  if hoursBeforeDeparture >= 24: return 100
  if hoursBeforeDeparture >= 2:  return 50
  return 0

refundAmount(payment, tierPercent):
  raw <- payment.amount_minor * tierPercent
  return roundHalfUp(raw, 100)        -- integer poisha
```

**Note.** The tier table is a configuration value (`OQ-005`), not a constant. The
percentages above are the **recommended** defaults and are not approved.

**Edge cases.** A zero-percent refund still creates a `REFUNDED` record with
`amount_minor = 0`, preserving the audit trail. A refund exceeding the captured
amount is rejected.

**Flowchart:** [`D-FLOW-24`](../08-diagrams/flowcharts/README.md).

---

## 17. Critical concurrency scenarios

| Scenario | Mechanism | Result |
| --- | --- | --- |
| Two passengers, same seat, overlapping segment | GiST exclusion constraint | One `201`, one `409` |
| Two passengers, same seat, adjacent segments | Range non-overlap | Both `201` |
| Multi-seat booking, one seat taken | Single transaction | Zero rows persisted, `409` |
| Expired hold vs new reservation | In-transaction release before insert | New reservation succeeds |
| Payment completes during expiry | Conditional update `WHERE status='HELD' AND expires_at > now()` | One wins; the other gets `PAYMENT_REVIEW` or `409` |
| Delayed payment notification | Reconciliation path | Rebook, refund, or review |
| Duplicate notification | Unique `(provider, event_id)` | One effect; duplicate returns recorded outcome |
| Deadlock | Sorted insert order + bounded retry | `409` with retry hint, never `500` |
| Partial failure | Single transaction | Rollback; no partial state |
| Sweeper concurrent with booking | `FOR UPDATE SKIP LOCKED` | No blocking, no double processing |

---

## 18. Complexity summary

| Algorithm | Time | Assumption |
| --- | --- | --- |
| Search | `O(k log k + k·n)` | `k` candidate trips (small), `n` seats per trip |
| Availability | `O(S log A)` | GiST index; `A` allocations per trip |
| Overlap check | `O(1)` | — |
| Fare | `O(1)` | Fare rule is a snapshot lookup |
| Hold creation | `O(n log n)` | `n ≤ 10` seats, sorted |
| Expiry sweep | `O(b log A)` per batch | `b` = batch size, `SKIP LOCKED` |
| Booking creation | `O(n)` | `n` passengers |
| Payment verification | `O(1)` plus index lookups | — |
| PNR generation | `O(1)` expected | Collision probability negligible at demo scale |
| Ticket verification | `O(1)` plus two lookups | — |
| Cancellation | `O(n)` | `n` allocations |
| Refund | `O(1)` | — |

**Not claimed:** any throughput or latency figure. No benchmark has been run, and
the free-tier deployment would invalidate a local measurement anyway
(`RISK-015`).

---

## 19. Open algorithmic decisions

| Decision | Impact | Reference |
| --- | --- | --- |
| Fare rounding per seat vs per booking | Total differs by a few poisha | `M-4` |
| Distance source: cumulative km on `trip_stops` vs a distance table | Requires a `cumulative_km` column | `OQ-006` |
| Refund tier boundaries (24 h / 2 h) | Business policy | `OQ-005` |
| Retry count for `40001`/`40P01` | Contention behaviour | `ADR-0007` |
| Whether to lock the trip row or only seat rows | Serialisation scope | `ADR-0007` |
