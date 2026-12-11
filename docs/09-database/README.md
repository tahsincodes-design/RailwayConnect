# Database Design

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** E1–E4 — Conceptual, logical, and physical design
- **Related:** [`data-dictionary.md`](data-dictionary.md), [`seat-inventory.md`](seat-inventory.md), [`trains-schema.md`](trains-schema.md), [`../07-architecture/adr/ADR-0009-segment-reservation.md`](../07-architecture/adr/ADR-0009-segment-reservation.md)

> The authentication foundation has been applied to the development database
> via [`apps/api/db/migrations/0001_auth_foundation.sql`](../../apps/api/db/migrations/0001_auth_foundation.sql).
> The rest of this document remains the design target; those tables have not
> been created. Prisma models, the exclusion constraint, and partial indexes
> still require reviewed raw SQL migrations when their milestones begin.

---

## 1. Design principles

| Principle | Consequence |
| --- | --- |
| PostgreSQL is the only datastore | No document store, no search engine, no cache as authority |
| Database enforces invariants | Uniqueness, checks, foreign keys, exclusion constraints |
| Money is integer poisha | `integer`/`bigint` minor units plus `char(3)` currency |
| Instants are `timestamptz` in UTC | Local service date stored separately |
| Financial and booking rows are never hard-deleted | Explicit status instead; `ON DELETE RESTRICT` |
| Statuses are enums | No magic strings |
| Every mutable row has `created_at` and `updated_at` | Auditability and debugging |
| UUID primary keys | No sequential identifier leakage; PNR is separate |

---

## 2. Conceptual model

### 2.1 Entity groups

| Group | Entities | Owner module |
| --- | --- | --- |
| Identity | `user`, `session`, `account`, `verification` (Better Auth), `user_profiles` | `auth` |
| Catalog | `stations`, `trains`, `coaches`, `seats`, `routes`, `route_stops`, `fare_rules` | `catalog` |
| Scheduling | `trips`, `trip_stops`, `trip_fares` | `scheduling` |
| Inventory | `reservations`, `seat_allocations` | `inventory` |
| Booking | `bookings`, `booking_seats`, `passengers` | `bookings` |
| Payment | `payments`, `payment_events`, `refunds` | `payments` |
| Ticketing | `tickets` | `tickets` |
| Support | `notifications`, `audit_logs`, `idempotency_keys`, `config_versions` | cross-cutting |

### 2.2 Deliberate modelling decisions

| Decision | Reason |
| --- | --- |
| `trains` and `trips` are separate | A train is reusable master data; a trip is one dated run with its own inventory (`BR-SCHEDULE-001`) |
| `trip_stops` is a snapshot of `route_stops` | Editing a route must not retroactively change a published trip |
| `trip_fares` is a snapshot of `fare_rules` | A fare change must not alter an existing booking's price |
| `reservations` is separate from `bookings` | A hold exists before a booking, and can expire without one |
| `seat_allocations` carries the stop range | This is the row the exclusion constraint protects |
| `booking_seats` links an allocation to a passenger and a price | Preserves the fare snapshot per seat |
| `payment_events` is append-only | Idempotency and audit of every provider callback |
| `audit_logs` is append-only | `SEC-022`, `BR-BOOKING-021` |
| Better Auth tables are **not** remodelled | Avoid inventing an incompatible auth schema |

---

## 3. Logical model — ERD

```mermaid
erDiagram
    USER ||--o| USER_PROFILES : has
    USER ||--o{ SESSION : owns
    USER ||--o{ ACCOUNT : has
    USER ||--o{ BOOKINGS : places
    USER ||--o{ RESERVATIONS : creates
    USER ||--o{ AUDIT_LOGS : acts

    STATIONS ||--o{ ROUTE_STOPS : "appears in"
    ROUTES ||--|{ ROUTE_STOPS : contains
    ROUTES ||--o{ TRIPS : "operated as"
    ROUTES ||--o{ FARE_RULES : prices

    TRAINS ||--|{ COACHES : has
    TRAINS ||--o{ TRIPS : "scheduled as"
    COACHES ||--|{ SEATS : contains

    TRIPS ||--|{ TRIP_STOPS : "snapshot of"
    TRIPS ||--|{ TRIP_FARES : "priced by"
    TRIPS ||--o{ SEAT_ALLOCATIONS : "inventory of"

    SEATS ||--o{ SEAT_ALLOCATIONS : "allocated as"

    RESERVATIONS ||--|{ SEAT_ALLOCATIONS : holds
    RESERVATIONS ||--o| BOOKINGS : "converts to"

    BOOKINGS ||--|{ PASSENGERS : carries
    BOOKINGS ||--|{ BOOKING_SEATS : prices
    BOOKINGS ||--o{ PAYMENTS : "paid by"
    BOOKINGS ||--o| TICKETS : "issued as"

    SEAT_ALLOCATIONS ||--o| BOOKING_SEATS : "confirmed by"

    PAYMENTS ||--o{ PAYMENT_EVENTS : "recorded from"
    PAYMENTS ||--o{ REFUNDS : "refunded by"

    USER {
        uuid id PK
        text email UK
        text name
        boolean email_verified
        timestamptz created_at
    }
    USER_PROFILES {
        uuid user_id PK
        enum role
        enum status
        text phone
        timestamptz created_at
    }
    STATIONS {
        uuid id PK
        text code UK
        text name
        boolean active
    }
    TRAINS {
        uuid id PK
        text train_number UK
        text name
        boolean active
    }
    COACHES {
        uuid id PK
        uuid train_id FK
        text code
        enum travel_class
        int capacity
    }
    SEATS {
        uuid id PK
        uuid coach_id FK
        text label
        int row_index
        int column_index
        boolean accessible
    }
    ROUTES {
        uuid id PK
        text name
        int version
        boolean active
    }
    ROUTE_STOPS {
        uuid id PK
        uuid route_id FK
        uuid station_id FK
        int sequence
        int arrival_offset_min
        int departure_offset_min
        int day_offset
    }
    FARE_RULES {
        uuid id PK
        uuid route_id FK
        enum travel_class
        int rate_per_km_minor
        int minimum_fare_minor
    }
    TRIPS {
        uuid id PK
        uuid train_id FK
        uuid route_id FK
        date service_date
        enum status
        timestamptz departure_at
        timestamptz arrival_at
    }
    TRIP_STOPS {
        uuid id PK
        uuid trip_id FK
        uuid station_id FK
        int sequence
        timestamptz arrival_at
        timestamptz departure_at
    }
    TRIP_FARES {
        uuid id PK
        uuid trip_id FK
        enum travel_class
        int rate_per_km_minor
        int minimum_fare_minor
    }
    RESERVATIONS {
        uuid id PK
        uuid user_id FK
        uuid trip_id FK
        enum status
        timestamptz expires_at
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
    }
    BOOKINGS {
        uuid id PK
        uuid user_id FK
        uuid trip_id FK
        uuid reservation_id FK
        text pnr UK
        enum status
        int total_minor
        char currency
    }
    PASSENGERS {
        uuid id PK
        uuid booking_id FK
        text full_name
        int age
        enum passenger_type
    }
    BOOKING_SEATS {
        uuid id PK
        uuid booking_id FK
        uuid seat_allocation_id FK
        uuid passenger_id FK
        int fare_minor
    }
    PAYMENTS {
        uuid id PK
        uuid booking_id FK
        int amount_minor
        char currency
        enum status
        text provider_reference
    }
    PAYMENT_EVENTS {
        uuid id PK
        uuid payment_id FK
        text provider_event_id
        text event_type
        timestamptz occurred_at
    }
    TICKETS {
        uuid id PK
        uuid booking_id FK
        text token
        enum status
        timestamptz issued_at
    }
    REFUNDS {
        uuid id PK
        uuid payment_id FK
        uuid booking_id FK
        int amount_minor
        enum status
        text reason
    }
    AUDIT_LOGS {
        uuid id PK
        uuid actor_id FK
        text action
        text target_type
        text outcome
        timestamptz occurred_at
    }
```

**Cardinality reading.** `||--o|` is one-to-zero-or-one, `||--o{` is
one-to-many, `||--|{` is one-to-one-or-more.

---

## 4. Authentication tables

Better Auth owns `user`, `session`, `account`, and `verification`. The applied
schema was generated from **Better Auth 1.7.30** and is created by
[`apps/api/db/migrations/0001_auth_foundation.sql`](../../apps/api/db/migrations/0001_auth_foundation.sql).
The ERD above shows only the fields the application reads. Better Auth must be
configured with `advanced.database.generateId: "uuid"` to match the UUID columns
and use the database's `gen_random_uuid()` default.

`user_profiles` is the application's own table, keyed by `user_id`:

- It holds `role`, `status`, `phone`, and timestamps.
- It is created in the same transaction as the account.
- It is the **only** source of the role used in authorization decisions.
- Its role enum is `PASSENGER`, `OPERATOR`, `ADMIN`, defaulting to `PASSENGER`.
- A trigger creates a `PASSENGER`/`ACTIVE` profile for every new Better Auth
  user and rejects role or status updates unless an audited administrative
  transaction sets `SET LOCAL railconnect.role_change_authorized = 'on'`.
  Operational details: [`apps/api/db/README.md`](../../apps/api/db/README.md).

This split keeps Better Auth upgradable without a migration on the application
profile, and keeps authorization data in a table the application controls.

**Risk.** If Better Auth later adds a `role` field, the two must be reconciled
explicitly. `OQ-023` covers the broader traceability question.

---

## 5. Constraints

### 5.1 Primary and foreign keys

- All application tables use `uuid` primary keys with `gen_random_uuid()`.
- Foreign keys are explicit and named.
- `ON DELETE RESTRICT` on every financial and booking relationship.
- `ON DELETE CASCADE` only for purely dependent rows with no audit value
  (`session`, `account`, `user_profiles`).
- No cascade from `bookings`, `payments`, `refunds`, `tickets`, or
  `audit_logs`.

### 5.2 Unique constraints

| Table | Constraint | Purpose |
| --- | --- | --- |
| `user` | `UNIQUE(email)` | One account per email (Better Auth) |
| `session` | `UNIQUE(token)` | Session lookup and revocation |
| `account` | `UNIQUE(providerId, accountId)` | One external identity per provider |
| `user_profiles` | `PRIMARY KEY(user_id)` | One profile per account |
| `stations` | `UNIQUE(code)` | Stable station code |
| `trains` | `UNIQUE(train_number)` | Stable train number |
| `coaches` | `UNIQUE(train_id, code)` | Coach code unique per train |
| `seats` | `UNIQUE(coach_id, label)` | Seat label unique per coach |
| `routes` | `UNIQUE(name, version)` | Versioned routes |
| `route_stops` | `UNIQUE(route_id, sequence)` | One stop per position |
| `route_stops` | `UNIQUE(route_id, station_id)` | A station appears once per route |
| `trips` | `UNIQUE(train_id, service_date)` | One run per train per day |
| `trip_stops` | `UNIQUE(trip_id, sequence)` | One stop per position |
| `trip_fares` | `UNIQUE(trip_id, travel_class)` | One fare per class per trip |
| `bookings` | `UNIQUE(pnr)` | Human reference is unique |
| `bookings` | `UNIQUE(reservation_id)` | One hold converts to at most one booking |
| `payment_events` | `UNIQUE(provider, provider_event_id)` | Idempotency |
| `tickets` | `UNIQUE(booking_id)` | One ticket per booking |
| `idempotency_keys` | `UNIQUE(key, scope)` | Replay detection |

### 5.3 Partial unique indexes

```sql
-- At most one successful payment per booking
CREATE UNIQUE INDEX payments_one_success_per_booking
  ON payments (booking_id)
  WHERE status = 'SUCCEEDED';

-- At most one completed refund per payment
CREATE UNIQUE INDEX refunds_one_success_per_payment
  ON refunds (payment_id)
  WHERE status = 'REFUNDED';

-- One active reservation per user per trip (prevents hold spam)
CREATE UNIQUE INDEX reservations_one_active_per_trip
  ON reservations (user_id, trip_id)
  WHERE status = 'ACTIVE';
```

These close the `H-2` gap: "check then insert" is replaced by a constraint.

### 5.4 Check constraints

| Table | Check |
| --- | --- |
| `seat_allocations` | `origin_stop_sequence < destination_stop_sequence` |
| `seat_allocations` | `origin_stop_sequence >= 1` |
| `route_stops` | `arrival_offset_min >= 0 AND departure_offset_min >= arrival_offset_min` |
| `route_stops` | `day_offset >= 0` |
| `trip_stops` | `departure_at >= arrival_at` |
| `trips` | `arrival_at > departure_at` |
| `bookings` | `total_minor >= 0` |
| `bookings` | `currency = 'BDT'` |
| `payments` | `amount_minor > 0` |
| `refunds` | `amount_minor >= 0` |
| `booking_seats` | `fare_minor >= 0` |
| `coaches` | `capacity > 0` |
| `seats` | `row_index >= 0 AND column_index >= 0` |

### 5.5 Exclusion constraint

The seat-overlap constraint is specified in
[`seat-inventory.md`](seat-inventory.md) §4 and
[`ADR-0009`](../07-architecture/adr/ADR-0009-segment-reservation.md). It is
copied from `AGENTS.md` §8.2 and must not be paraphrased.

---

## 6. Normalisation

Target: **Third Normal Form**, with four documented denormalisations.

| Table | Normal form | Note |
| --- | --- | --- |
| `stations`, `trains`, `coaches`, `seats` | 3NF | Master data |
| `routes`, `route_stops` | 3NF | Stop attributes depend on `(route, sequence)` |
| `trips`, `trip_stops`, `trip_fares` | 3NF | Snapshots, not derivations |
| `reservations`, `seat_allocations` | 3NF | Allocation depends on the key alone |
| `bookings`, `booking_seats`, `passengers` | 3NF | |
| `payments`, `payment_events`, `refunds` | 3NF | |
| `tickets` | 3NF | |
| `audit_logs` | 3NF | |

**Intentional denormalisations (snapshots):**

| Column | Why it is stored | Why it is not derived |
| --- | --- | --- |
| `bookings.total_minor` | Fare at confirmation | Fare rules change; the price the passenger agreed to must not |
| `booking_seats.fare_minor` | Per-seat fare | Same reason; also needed for partial refunds |
| `trip_stops.*_at` | Absolute instants | The route template can be edited after publication |
| `tickets.token` | Signed payload | Re-signing on every read would allow silent changes |
| `bookings.pnr` | Human reference | Must remain stable even if generation rules change |

Snapshots are **immutable after the fact**. No process updates them.

---

## 7. Physical design

### 7.1 Index strategy

| Index | Table | Query it serves |
| --- | --- | --- |
| `(userId)` | `session` | Session-to-user lookup |
| `(expiresAt)` | `session` | Session expiry cleanup |
| `(userId)` | `account` | Accounts linked to a user |
| `(providerId, accountId)` unique | `account` | External identity lookup |
| `(identifier)` | `verification` | Verification/reset lookup |
| `(expiresAt)` | `verification` | Verification expiry cleanup |
| `(role)`, `(status)` | `user_profiles` | Administrative filters and counts |
| `(trip_id, seat_id)` GiST exclusion | `seat_allocations` | Overlap check and availability |
| `(trip_id, status)` | `seat_allocations` | Expiry sweeps, trip occupancy |
| `(expires_at) WHERE status='HELD'` | `seat_allocations` | Stale-hold release |
| `(user_id, created_at DESC)` | `bookings` | Passenger booking history (cursor pagination) |
| `(pnr)` unique | `bookings` | Lookup by reference |
| `(trip_id, status)` | `bookings` | Operator manifest |
| `(trip_id, service_date)` | `trips` | Search |
| `(station_id, sequence)` | `trip_stops` | Origin/destination join |
| `(trip_id, sequence)` | `trip_stops` | Ordered stop list |
| `(provider, provider_event_id)` unique | `payment_events` | Idempotency lookup |
| `(booking_id, status)` | `payments` | Payment history |
| `(occurred_at DESC)` | `audit_logs` | Audit review |
| `(user_id, read_at)` | `notifications` | Unread count |

**Deliberately absent:** no index on `bookings.status` alone (low selectivity), no
full-text search index (the dataset is small and search is by station pair).

### 7.2 Transaction boundaries

| Operation | One transaction contains |
| --- | --- |
| Create hold | Release stale holds, insert reservation, insert all allocations |
| Create booking | Insert booking, passengers, booking_seats, conditional hold conversion |
| Confirm payment | Insert payment event, conditional booking transition, allocation confirmation, ticket insert |
| Cancel booking | Lock booking, release allocations, void ticket, insert refund, update booking, audit |
| Publish trip | Insert trip, trip_stops, trip_fares, inventory |
| Admin role change | Update profile, insert audit |

### 7.3 Isolation and locking

See [`ADR-0007`](../07-architecture/adr/ADR-0007-transaction-strategy.md). Summary:
`READ COMMITTED` plus explicit row locks and conditional updates, with the
exclusion constraint as the final authority, and bounded retry on `40001`/`40P01`.

### 7.4 Connection management

- Runtime uses Neon's **pooled** connection string (`DATABASE_URL`).
- Migrations use the **direct** connection string (`DIRECT_URL`).
- Prisma connection limit is set explicitly; the API is stateless and may scale
  horizontally, so the pool must stay below the database limit.
- No connection is held across an outbound HTTP call.

### 7.5 Prisma versus raw SQL

| Object | Managed by | Reason |
| --- | --- | --- |
| Tables, columns, enums | Prisma schema | Normal migration flow |
| Foreign keys, simple uniques, checks | Prisma where supported | Reviewable in `schema.prisma` |
| `btree_gist` extension | **Raw SQL migration** | Prisma cannot express extensions |
| Exclusion constraint | **Raw SQL migration** | Prisma cannot express `EXCLUDE` |
| Partial unique indexes | **Raw SQL migration** | Prisma cannot express partial indexes |
| `int4range` expression index | **Raw SQL migration** | Prisma cannot express range types |

Rule: the raw migration is reviewed like application code, is idempotent where
possible, and is referenced from `schema.prisma` by a comment so the two do not
silently drift.

### 7.6 Migration strategy

- `prisma migrate dev` locally only.
- `prisma migrate deploy` in deployed environments.
- `prisma db push` is forbidden against shared or deployed databases.
- Migrations are forward-only. A failed migration is fixed with a new migration.
- Destructive migrations require explicit owner approval.
- The exclusion constraint migration is tested against real PostgreSQL before
  merge.

### 7.7 Seed strategy

- Synthetic, deterministic, safe to re-run (idempotent upserts on natural keys).
- 8–12 stations, 3–4 trains, 2–3 routes, 14 days of trips, a handful of
  passengers and bookings.
- No real names, emails, or payment data.
- Seed data never targets a deployed database automatically.

### 7.8 Time handling

- All instants are `timestamptz`, stored in UTC.
- `trips.service_date` is a `date` in `Asia/Dhaka`, stored separately.
- `trip_stops` stores absolute instants plus the stop sequence, so an overnight
  journey is unambiguous.
- No offset is hardcoded; `Asia/Dhaka` is applied at the edge for display.

### 7.9 Currency

- All amounts are integers in poisha.
- `currency` is `char(3)` with a default of `'BDT'` and a check constraint.
- Formatting to `৳1,234.50` happens only at the presentation edge.
- No `float`, `double`, or `numeric` for money.

### 7.10 Retention

| Data | Retention |
| --- | --- |
| Bookings, payments, refunds, tickets | Retained; never hard-deleted |
| `seat_allocations` | Retained, including `RELEASED` |
| `audit_logs` | Retained for the demo lifecycle |
| `session`, `verification` | Deleted on expiry or logout |
| `idempotency_keys` | 24 hours (proposed; `H-5`) |
| `notifications` | Retained; read flag only |

`OQ-018` covers the final policy. Until it is decided, no real data is stored.

### 7.11 Backup and recovery

- Neon automated backups on the free tier; exact retention is a Neon plan
  property and must be verified at provisioning time.
- Proposed RPO ≤ 24 h, RTO ≤ 8 h for the demo environment (`OQ-028`).
- Restore is verified once after provisioning, not assumed.
- No backup contains real passenger data because none is collected.

---

## 8. Data integrity summary

| Invariant | Mechanism |
| --- | --- |
| No overlapping active allocation | GiST exclusion constraint + partial predicate |
| One hold → at most one booking | `UNIQUE(bookings.reservation_id)` |
| One booking → at most one ticket | `UNIQUE(tickets.booking_id)` |
| One payment → at most one refund | Partial unique index |
| One booking → at most one successful payment | Partial unique index |
| Event processed once | `UNIQUE(provider, provider_event_id)` |
| Money never negative | `CHECK` constraints |
| Stop order valid | `CHECK(origin < destination)` |
| Referenced master data cannot vanish | `ON DELETE RESTRICT` |
| Roles cannot be self-assigned | Application + `user_profiles` written only by admin path |

---

## 9. Open database decisions

| Decision | Blocks | Reference |
| --- | --- | --- |
| `btree_gist` availability on Neon | M05 | `ADR-0009` |
| Trip-row versus seat-row locking | M07 | `ADR-0007` |
| Exact retry count for `40001`/`40P01` | M07 | `ADR-0007` |
| `idempotency_keys` retention window | M08 | `H-5` |
| Whether `trip_fares` needs per-stop-pair granularity | M05 | `OQ-006` |
| Final retention and deletion policy | M12 | `OQ-018` |

All are recorded in
[`../17-pre-code-review/decision-register.md`](../17-pre-code-review/decision-register.md).
