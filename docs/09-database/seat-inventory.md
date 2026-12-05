# Seat Inventory Design

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** E5 — Segment-based seat inventory
- **Related:** [`README.md`](README.md), [`../07-architecture/adr/ADR-0008-seat-inventory.md`](../07-architecture/adr/ADR-0008-seat-inventory.md), [`../07-architecture/adr/ADR-0009-segment-reservation.md`](../07-architecture/adr/ADR-0009-segment-reservation.md), [`../11-algorithms/README.md`](../11-algorithms/README.md)

> The most important subsystem in the project. Everything here is derived from
> `AGENTS.md` §7.2 and §8.2. The SQL is copied, not paraphrased.

---

## 1. The problem

A train stops at `A, B, C, D` (sequences 1–4). One physical seat can serve
several passengers on the same day, as long as their journeys do not overlap.

```text
A ─────── B ─────── C ─────── D
1          2          3          4
```

| Passenger | Journey | Half-open range | May share the seat with |
| --- | --- | --- | --- |
| P1 | A → C | `[1, 3)` | P2 (C → D) |
| P2 | C → D | `[3, 4)` | P1 (A → C) |
| P3 | B → D | `[2, 4)` | nobody travelling `[1,3)` or `[2,4)` |
| P4 | A → B | `[1, 2)` | P2, P3 — but not P1 |

Half-open intervals are the key modelling choice: `[1,3)` and `[3,4)` do not
intersect, so a passenger alighting at `C` frees the seat for one boarding at
`C`. Closed intervals `[1,3]` and `[3,4]` would wrongly overlap at stop 3.

---

## 2. Dedicated ER diagram

```mermaid
erDiagram
    TRIPS ||--|{ TRIP_STOPS : "defines stop sequence"
    TRIPS ||--o{ SEAT_ALLOCATIONS : "owns inventory"
    SEATS ||--o{ SEAT_ALLOCATIONS : "physical seat"
    COACHES ||--|{ SEATS : contains
    TRAINS ||--|{ COACHES : has
    RESERVATIONS ||--|{ SEAT_ALLOCATIONS : "held by"
    BOOKINGS ||--o| SEAT_ALLOCATIONS : "confirmed on"
    BOOKINGS ||--|{ BOOKING_SEATS : "priced per seat"

    TRIP_STOPS {
        uuid id PK
        uuid trip_id FK
        uuid station_id FK
        int sequence
        timestamptz arrival_at
        timestamptz departure_at
    }
    SEAT_ALLOCATIONS {
        uuid id PK
        uuid trip_id FK
        uuid seat_id FK
        uuid reservation_id FK
        uuid booking_id FK
        int origin_stop_sequence
        int destination_stop_sequence
        enum status
        timestamptz expires_at
        timestamptz released_at
        timestamptz created_at
    }
    SEATS {
        uuid id PK
        uuid coach_id FK
        text label
        int row_index
        int column_index
        boolean accessible
    }
```

**Why `trip_id` is on the allocation and not only on the seat:** the same
physical seat on a different date is a different inventory. The exclusion
constraint scopes by `trip_id`, so two trips never conflict.

**Why `origin_stop_sequence` is an integer, not a station id:** the sequence is
the ordering primitive. Station identity is resolved through `trip_stops`. Using
station ids would require a join inside the constraint, which a GiST exclusion
cannot do.

---

## 3. Availability query

```sql
-- Seats free for [from_seq, to_seq) on a trip.
SELECT s.id, s.label, c.code AS coach_code, c.travel_class
FROM seats s
JOIN coaches c ON c.id = s.coach_id
WHERE c.train_id = (SELECT train_id FROM trips WHERE id = $1)
  AND NOT EXISTS (
    SELECT 1
    FROM seat_allocations a
    WHERE a.trip_id = $1
      AND a.seat_id = s.id
      AND a.status IN ('HELD', 'CONFIRMED')
      AND int4range(a.origin_stop_sequence, a.destination_stop_sequence, '[)')
          && int4range($2, $3, '[)')
  );
```

The `&&` operator is "overlaps". `int4range(..., '[)')` produces a half-open
range, matching `BR-RESERVATION-003`.

**Important:** this query is advisory. It runs outside the write transaction for
the seat map, and inside it for the authoritative check. The constraint, not this
query, prevents double allocation.

---

## 4. The exclusion constraint

Copied from `AGENTS.md` §8.2:

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE seat_allocations
  ADD CONSTRAINT seat_allocations_no_overlap
  EXCLUDE USING gist (
    trip_id WITH =,
    seat_id WITH =,
    int4range(origin_stop_sequence, destination_stop_sequence, '[)') WITH &&
  )
  WHERE (status IN ('HELD', 'CONFIRMED'));
```

### 4.1 Why the predicate is mandatory

Without `WHERE (status IN ('HELD','CONFIRMED'))`, a `RELEASED` row still
participates. Once a seat has ever been held for `[1,3)`, no future allocation
overlapping `[1,3)` could be inserted — the seat would be permanently
unbookable for most of the route. `AC-INVENTORY-005e` exists to catch exactly
this regression.

### 4.2 Why the predicate is not sufficient

An expired hold is still `status = 'HELD'`. It satisfies the predicate and blocks
a new allocation. The sweeper may not have run yet.

Therefore **every** transaction that inserts allocations first releases stale
holds for the requested range:

```sql
UPDATE seat_allocations
   SET status = 'RELEASED', released_at = now()
 WHERE trip_id = $1
   AND status = 'HELD'
   AND expires_at <= now()
   AND int4range(origin_stop_sequence, destination_stop_sequence, '[)')
       && int4range($2, $3, '[)');
```

This runs in the **same transaction** as the insert, so no window exists between
release and claim.

### 4.3 Why `RELEASED` rows are kept

They are the audit trail: who held the seat, when, for which range, and when it
was released. Hard deletion would destroy that and would also re-open the
"released row blocks the seat" problem if the predicate were ever wrong.

---

## 5. Worked examples

### 5.1 Adjacent segments succeed

```text
Allocation 1: seat 12A, [1,3)  HELD
Insert        seat 12A, [3,4)
```

`int4range(1,3,'[)')` and `int4range(3,4,'[)')` do not overlap.
**Result: inserted.**

### 5.2 Overlapping segments fail

```text
Allocation 1: seat 12A, [1,3)  HELD
Insert        seat 12A, [2,4)
```

`[1,3)` and `[2,4)` overlap on `[2,3)`.
**Result: `23P01 exclusion_violation` → `409 SEAT_UNAVAILABLE`.**

### 5.3 Same range fails

```text
Allocation 1: seat 12A, [1,3)  HELD
Insert        seat 12A, [1,3)
```

Identical ranges overlap.
**Result: rejected.**

### 5.4 Different seat succeeds

```text
Allocation 1: seat 12A, [1,3)  HELD
Insert        seat 12B, [1,3)
```

Different `seat_id`; the exclusion is scoped per seat.
**Result: inserted.**

### 5.5 Different trip succeeds

```text
Allocation 1: trip T1, seat 12A, [1,3)  HELD
Insert        trip T2, seat 12A, [1,3)
```

Different `trip_id`.
**Result: inserted.** Two dates, two inventories.

### 5.6 Released range is reusable

```text
Allocation 1: seat 12A, [1,3)  RELEASED
Insert        seat 12A, [1,3)
```

The partial predicate excludes `RELEASED`.
**Result: inserted** — provided the in-transaction release also cleared any
stale `HELD` rows for the range.

### 5.7 Expired hold does not block

```text
Allocation 1: seat 12A, [1,3)  HELD, expires_at in the past
Insert        seat 12A, [1,3)
```

Step 1 (`UPDATE … RELEASED`) flips allocation 1. Step 2 inserts.
**Result: inserted.** Without step 1 this would fail, which is the defect
`AC-INVENTORY-005e` and this document exist to prevent.

### 5.8 Multi-seat booking is all-or-nothing

```text
Insert: 12A [1,3), 12B [1,3), 12C [1,3)
12C already HELD
```

The third insert raises `23P01`; the transaction rolls back; 12A and 12B are not
left held.
**Result: `409`, zero rows persisted** (`BR-RESERVATION-005`).

---

## 6. Concurrency walkthrough

Two passengers, same seat, overlapping ranges, simultaneously.

```mermaid
sequenceDiagram
    autonumber
    participant A as Request A
    participant B as Request B
    participant DB as PostgreSQL

    A->>DB: BEGIN
    B->>DB: BEGIN
    A->>DB: UPDATE stale holds -> RELEASED
    B->>DB: UPDATE stale holds -> RELEASED
    A->>DB: INSERT 12A [1,3)
    B->>DB: INSERT 12A [2,4)
    Note over DB: GiST exclusion is evaluated per insert.<br/>Uncommitted rows are not visible,<br/>but the index entry is still checked on commit.
    DB-->>A: OK
    A->>DB: COMMIT
    DB-->>B: 23P01 exclusion_violation
    B->>DB: ROLLBACK
```

**Why this is safe even though B cannot see A's uncommitted row:** the exclusion
constraint is enforced by the index. When B commits, the index check conflicts
with A's committed entry and B fails. If both commit at the same instant, one
waits on the index and then fails. Exactly one survives.

**Deadlock possibility.** Two transactions inserting the same two seats in
opposite order can deadlock (`40P01`). Mitigation: sort `seat_id` before
inserting, and retry a bounded number of times.

---

## 7. Expiry design

| Mechanism | Role |
| --- | --- |
| In-transaction release on every write path | **Primary.** Guarantees correctness for the range being claimed |
| Availability query release | Keeps the seat map honest |
| Sweeper | **Backstop.** Reclaims seats nobody is trying to book |
| Client countdown | Cosmetic only; never authoritative |

`expires_at` is set by the server at hold creation from
`SEAT_HOLD_DURATION_MINUTES`. The client cannot supply or extend it
(`BR-RESERVATION-007`).

**Recovery.** If the sweeper is down for a day, the only effect is stale rows
occupying space in the table; any booking attempt releases the rows it needs.

---

## 8. Release paths

| Trigger | What happens |
| --- | --- |
| Hold expiry | `HELD → RELEASED`, `released_at = now()` |
| Passenger releases | Same, authorised by owner |
| Booking cancelled | `CONFIRMED → RELEASED` |
| Payment fails and hold expires | Normal expiry path |
| Trip cancelled | All allocations for the trip released |
| Booking completed | `CONFIRMED → COMPLETED` (no longer blocks new dates, but the row remains) |

`COMPLETED` is not in the exclusion predicate, which is correct: a completed
journey is in the past and cannot conflict with a future one. If a trip is
re-used (it is not, by design), the trip id differs anyway.

---

## 9. Failure modes and recovery

| Failure | Symptom | Recovery |
| --- | --- | --- |
| Constraint missing | Overlapping allocations exist | Migration test asserts the constraint exists |
| Predicate missing | Seats permanently blocked after release | `AC-INVENTORY-005e` test |
| Stale-release step missing | `409` on a genuinely free seat | Integration test with a pre-expired hold |
| Deadlock | `40P01` | Sorted insert order + bounded retry → `409` |
| Partial insert | Some seats held, others not | Single transaction; verified by row count |
| Sweeper crash | Stale rows | Lazy release on write paths |
| `btree_gist` unavailable | Migration fails | Verified on Neon before M05; fallback is a documented `SERIALIZABLE` + advisory-lock design requiring a new ADR |

---

## 10. Test obligations

All of these must run against **real PostgreSQL**, not mocks
(`AGENTS.md` §13.2):

| Test | Expected |
| --- | --- |
| Concurrent overlapping insert | Exactly one succeeds, other `23P01` → `409` |
| Adjacent insert | Succeeds |
| Identical range insert | Fails |
| Released range insert | Succeeds |
| Expired hold then insert | Succeeds after in-transaction release |
| Multi-seat partial conflict | Zero rows persisted |
| Different trip, same seat | Succeeds |
| Constraint existence | `pg_constraint` contains `seat_allocations_no_overlap` |
| Extension availability | `pg_extension` contains `btree_gist` |
| Deadlock retry | Returns `409`, never `500` |

Test case IDs are in [`../14-testing/test-cases.md`](../14-testing/test-cases.md)
(`TC-INV-*`).
