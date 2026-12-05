# State Machine Diagrams

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** D6 — State machines
- **Related:** [`../README.md`](../README.md), [`../../02-software-requirements-specification.md`](../../02-software-requirements-specification.md), [`../../09-database/README.md`](../../09-database/README.md)

> Seven independent state machines. They are **separate fields on separate
> entities** and must never be collapsed into one ambiguous status
> (`AGENTS.md` §8.2, milestone brief D6).
>
> For each machine: initial state, valid states, allowed transitions with
> triggers and preconditions, invalid transitions, terminal states, and failure
> and recovery behaviour.

---

## 1. `D-STATE-01` — Seat allocation

The allocation state is **not** the booking state. An allocation can be `HELD`
while its booking is `PENDING_PAYMENT`, and `RELEASED` while its booking is
`CANCELLED`.

```mermaid
stateDiagram-v2
    [*] --> HELD : hold created
    HELD --> CONFIRMED : payment verified
    HELD --> RELEASED : hold expired
    HELD --> RELEASED : passenger released hold
    HELD --> RELEASED : booking cancelled before payment
    CONFIRMED --> RELEASED : booking cancelled
    CONFIRMED --> COMPLETED : journey completed
    RELEASED --> [*]
    COMPLETED --> [*]
```

| From | To | Trigger | Precondition |
| --- | --- | --- | --- |
| — | `HELD` | `POST /holds` | Valid segment, no overlapping active allocation |
| `HELD` | `CONFIRMED` | Verified payment | `expires_at > now()` at confirmation |
| `HELD` | `RELEASED` | Expiry | `expires_at <= now()` |
| `HELD` | `RELEASED` | Passenger releases | Owner, still `HELD` |
| `CONFIRMED` | `RELEASED` | Cancellation | Cancellation policy allows |
| `CONFIRMED` | `COMPLETED` | Journey completed | Trip departed and arrived |

**Invalid transitions.** `RELEASED → HELD` (a released row is never revived; a
new row is created). `CONFIRMED → HELD`. `COMPLETED → *` (terminal).

**Terminal states.** `RELEASED`, `COMPLETED`.

**Failure and recovery.** A failed insert rolls back entirely. A stale `HELD`
row is recovered by the in-transaction release and, as a backstop, the sweeper.
`RELEASED` rows are never deleted — they are the audit trail.

---

## 2. `D-STATE-02` — Reservation (hold)

```mermaid
stateDiagram-v2
    [*] --> ACTIVE : hold created
    ACTIVE --> CONVERTED : booking created
    ACTIVE --> EXPIRED : expires_at reached
    ACTIVE --> RELEASED : passenger released
    CONVERTED --> [*]
    EXPIRED --> [*]
    RELEASED --> [*]
```

| From | To | Trigger | Precondition |
| --- | --- | --- | --- |
| — | `ACTIVE` | `POST /holds` | At least one allocation inserted |
| `ACTIVE` | `CONVERTED` | `POST /bookings` | Not expired; conditional update affects exactly one row |
| `ACTIVE` | `EXPIRED` | Time | `expires_at <= now()` |
| `ACTIVE` | `RELEASED` | `DELETE /holds/:id` | Owner |

**Invalid transitions.** `EXPIRED → ACTIVE` (no revival, no extension).
`CONVERTED → EXPIRED`. `RELEASED → CONVERTED`.

**Terminal states.** All three.

**Failure and recovery.** If booking creation fails, the reservation stays
`ACTIVE` until expiry, so the passenger can retry. Expiry is server-controlled;
the client cannot extend it (`BR-RESERVATION-007`).

**Invariant.** A reservation converts to **at most one** booking
(`UNIQUE(reservation_id)` on bookings).

---

## 3. `D-STATE-03` — Booking

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT : booking created
    PENDING_PAYMENT --> CONFIRMED : payment verified
    PENDING_PAYMENT --> EXPIRED : hold expired
    PENDING_PAYMENT --> CANCELLED : passenger cancels
    CONFIRMED --> CANCELLED : cancellation allowed
    CONFIRMED --> COMPLETED : journey completed
    EXPIRED --> PAYMENT_REVIEW : late payment received
    PAYMENT_REVIEW --> REFUNDED : refund completed
    PAYMENT_REVIEW --> CONFIRMED : rebooked, inventory free
    CANCELLED --> REFUNDED : refund completed
    COMPLETED --> [*]
    REFUNDED --> [*]
```

| From | To | Trigger | Precondition |
| --- | --- | --- | --- |
| — | `PENDING_PAYMENT` | `POST /bookings` | Valid hold |
| `PENDING_PAYMENT` | `CONFIRMED` | Verified payment | Amount, currency, reference match; hold valid |
| `PENDING_PAYMENT` | `EXPIRED` | Expiry | Hold expired with no verified payment |
| `PENDING_PAYMENT` | `CANCELLED` | Passenger cancels | Before payment |
| `CONFIRMED` | `CANCELLED` | Cancellation | Within window; policy allows |
| `CONFIRMED` | `COMPLETED` | Journey completed | Trip arrived |
| `EXPIRED` | `PAYMENT_REVIEW` | Late verified payment | Payment event stored |
| `PAYMENT_REVIEW` | `REFUNDED` | Sandbox refund | Refund succeeded |
| `PAYMENT_REVIEW` | `CONFIRMED` | Rebook | Inventory still free at reconciliation time |
| `CANCELLED` | `REFUNDED` | Refund | Refund succeeded |

**Invalid transitions.** `EXPIRED → CONFIRMED` directly (must pass through
`PAYMENT_REVIEW` and a new booking). `COMPLETED → CANCELLED`. `REFUNDED → *`.

**Terminal states.** `COMPLETED`, `REFUNDED`, `CANCELLED` without refund is
terminal for the booking but not for the refund record.

**Failure and recovery.** A transition that loses a race returns `409`, never a
partial success. Every payment-related transition is traceable to a stored
payment event.

**Note.** `CANCELLED → REFUNDED` is drawn because a cancellation always creates
a refund record; a zero-value refund (0 % tier) still exists as a record.

---

## 4. `D-STATE-04` — Payment

```mermaid
stateDiagram-v2
    [*] --> PENDING : intent created
    PENDING --> SUCCEEDED : verified success event
    PENDING --> FAILED : verified failure event
    PENDING --> EXPIRED : no event before intent expiry
    SUCCEEDED --> REFUNDED : refund completed
    FAILED --> [*]
    EXPIRED --> [*]
    REFUNDED --> [*]
```

| From | To | Trigger | Precondition |
| --- | --- | --- | --- |
| — | `PENDING` | `POST /bookings/:id/payment` | Booking `PENDING_PAYMENT` |
| `PENDING` | `SUCCEEDED` | Webhook success | Signature, timestamp, amount, currency, reference all valid |
| `PENDING` | `FAILED` | Webhook failure | Signature valid |
| `PENDING` | `EXPIRED` | Time | Intent expired with no event |
| `SUCCEEDED` | `REFUNDED` | Refund | Refund succeeded |

**Invalid transitions.** `SUCCEEDED → FAILED`. `FAILED → SUCCEEDED` (a new
payment intent is required). `REFUNDED → *`.

**Terminal states.** `FAILED`, `EXPIRED`, `REFUNDED`.

**Failure and recovery.** A duplicate event does not create a second payment;
it returns the recorded outcome. A `SUCCEEDED` payment whose booking is
`EXPIRED` leaves the payment `SUCCEEDED` and moves the **booking** to
`PAYMENT_REVIEW` — the payment genuinely succeeded, and pretending otherwise
would lose money in a real system.

---

## 5. `D-STATE-05` — Ticket

```mermaid
stateDiagram-v2
    [*] --> ISSUED : booking confirmed
    ISSUED --> VOID : booking cancelled
    ISSUED --> USED : verified at boarding
    ISSUED --> EXPIRED : journey date passed unused
    VOID --> [*]
    USED --> [*]
    EXPIRED --> [*]
```

| From | To | Trigger | Precondition |
| --- | --- | --- | --- |
| — | `ISSUED` | Ticket generation | Booking `CONFIRMED` |
| `ISSUED` | `VOID` | Cancellation | Booking cancelled |
| `ISSUED` | `USED` | Verification | Token valid, date matches, booking `CONFIRMED` |
| `ISSUED` | `EXPIRED` | Time | Service date passed with no verification |

**Invalid transitions.** `VOID → ISSUED` (a new booking needs a new ticket).
`USED → VOID`. `EXPIRED → USED`.

**Terminal states.** `VOID`, `USED`, `EXPIRED`.

**Failure and recovery.** Validity is derived from the **live** booking and trip
status, not the snapshot alone, so a cancelled trip invalidates tickets without
mutating every ticket row.

---

## 6. `D-STATE-06` — Refund

```mermaid
stateDiagram-v2
    [*] --> PENDING : refund created
    PENDING --> PROCESSING : sandbox call started
    PROCESSING --> REFUNDED : sandbox success
    PROCESSING --> FAILED : sandbox failure
    FAILED --> PROCESSING : retry approved
    REFUNDED --> [*]
    FAILED --> [*] : abandoned, flagged
```

| From | To | Trigger | Precondition |
| --- | --- | --- | --- |
| — | `PENDING` | Cancellation or reconciliation | Captured payment exists; no successful refund |
| `PENDING` | `PROCESSING` | Sandbox call | Amount ≤ captured |
| `PROCESSING` | `REFUNDED` | Sandbox success | Provider reference stored |
| `PROCESSING` | `FAILED` | Sandbox failure | Error recorded |
| `FAILED` | `PROCESSING` | Retry | Administrator approval, bounded attempts |

**Invalid transitions.** `REFUNDED → *`. A second `REFUNDED` for the same
payment is impossible by partial unique index.

**Terminal states.** `REFUNDED`; `FAILED` is terminal unless an administrator
retries.

**Failure and recovery.** A failed refund does not roll back the cancellation;
it is flagged for manual resolution and the audit trail preserves the attempt.

---

## 7. `D-STATE-07` — Scheduled trip

```mermaid
stateDiagram-v2
    [*] --> DRAFT : trip created
    DRAFT --> PUBLISHED : inventory generated
    DRAFT --> CANCELLED : abandoned before publication
    PUBLISHED --> DEPARTED : departure time reached
    PUBLISHED --> CANCELLED : operator cancels
    DEPARTED --> COMPLETED : arrival time reached
    CANCELLED --> [*]
    COMPLETED --> [*]
```

| From | To | Trigger | Precondition |
| --- | --- | --- | --- |
| — | `DRAFT` | `POST /admin/trips` | Train, route, date valid |
| `DRAFT` | `PUBLISHED` | Publish | Coaches, seats, fares configured; inventory generated |
| `DRAFT` | `CANCELLED` | Abandon | No confirmed bookings |
| `PUBLISHED` | `DEPARTED` | Time | Departure instant reached |
| `PUBLISHED` | `CANCELLED` | Operator cancels | Administrator approval; refund workflow required |
| `DEPARTED` | `COMPLETED` | Time | Arrival instant reached |

**Invalid transitions.** `COMPLETED → *`. `CANCELLED → PUBLISHED` (create a new
trip). `DEPARTED → CANCELLED` (too late; individual bookings are handled
instead).

**Terminal states.** `CANCELLED`, `COMPLETED`.

**Failure and recovery.** Publication is atomic: a failure generating inventory
leaves the trip in `DRAFT`. Cancelling a published trip with confirmed bookings
triggers the refund path for each booking (`RISK-013`).

---

## 8. Cross-machine relationships

| Relationship | Rule |
| --- | --- |
| Allocation → Booking | An allocation's booking reference is set when the booking is confirmed; it is never reassigned |
| Reservation → Booking | One reservation converts to at most one booking |
| Booking → Payment | One booking may have several payment attempts; at most one `SUCCEEDED` |
| Payment → Refund | One `SUCCEEDED` payment has at most one `REFUNDED` refund |
| Booking → Ticket | One `CONFIRMED` booking has exactly one `ISSUED` ticket |
| Trip → Booking | A cancelled trip requires every confirmed booking to be cancelled or refunded |

These are enforced by foreign keys and unique constraints, documented in
[`../../09-database/README.md`](../../09-database/README.md) §5.
