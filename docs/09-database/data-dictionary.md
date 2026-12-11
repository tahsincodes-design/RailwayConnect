# Data Dictionary

- **Status:** Approved
- **Last updated:** 2026-12-12
- **Phase:** E3 — Data dictionary
- **Related:** [`README.md`](README.md), [`seat-inventory.md`](seat-inventory.md)

> Every proposed application table, its columns, types, nullability, defaults,
> keys, and validation rules. The authentication foundation (`user`, `session`,
> `account`, `verification`, `user_profiles`) is implemented by
> [`apps/api/db/migrations/0001_auth_foundation.sql`](../../apps/api/db/migrations/0001_auth_foundation.sql).
> All other tables remain the target schema for their milestones.
>
> **Conventions.** `uuid` = `uuid` with `gen_random_uuid()`. `timestamptz` =
> `timestamp with time zone`, UTC. `minor` = integer poisha. `enum(...)` = a
> PostgreSQL enum type. `created_at` / `updated_at` default to `now()` and are
> present on every mutable table unless noted.

---

## 1. Identity

### 1.1 Better Auth tables

`user`, `session`, `account`, and `verification` are **owned by Better Auth**.
Their columns are version-dependent. The applied schema was generated from
Better Auth **1.7.30** and is created by
[`apps/api/db/migrations/0001_auth_foundation.sql`](../../apps/api/db/migrations/0001_auth_foundation.sql).
Better Auth must be configured with `advanced.database.generateId: "uuid"` so
its generated IDs match the UUID columns. The application reads only:

| Table | Fields the application reads | Notes |
| --- | --- | --- |
| `user` | `id`, `email`, `name`, `emailVerified`, `createdAt` | Never stores the role |
| `session` | `id`, `userId`, `expiresAt` | Revocation by deleting the row |
| `account` | `userId`, `providerId` | Password hash lives here, managed by Better Auth |
| `verification` | none directly | Used only by Better Auth flows |

`SEC-013` forbids custom cryptography, so the application never touches
`account.password`.

### 1.2 `user_profiles`

Purpose: application profile and the **authoritative role**.

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `user_id` | `uuid` | no | — | PK, FK → `user(id)` | One profile per account |
| `role` | `enum(PASSENGER, OPERATOR, ADMIN)` | no | `'PASSENGER'` | — | Read on every authorization decision |
| `status` | `enum(ACTIVE, DISABLED)` | no | `'ACTIVE'` | — | Disabled accounts cannot authenticate |
| `phone` | `text` | yes | `null` | — | Optional; 7–20 chars, digits and `+ -` only |
| `created_at` | `timestamptz` | no | `now()` | — | |
| `updated_at` | `timestamptz` | no | `now()` | — | |

**Rules.** Role is never accepted from a client. Public registration always
inserts `PASSENGER`. The database default is `'PASSENGER'`, and the migration's
guard trigger forces `PASSENGER`/`ACTIVE` on inserts that do not come from the
audited administrative path. A change to `role` or `status` writes an
`audit_logs` row in the same transaction and must run with
`SET LOCAL railconnect.role_change_authorized = 'on'`. The last active
administrator cannot be demoted or disabled (`BR-AUTH-003`).

**Example.** `{ user_id: "8f14…", role: "PASSENGER", status: "ACTIVE", phone: "+8801700000000" }`

---

## 2. Catalog

### 2.1 `stations`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `code` | `text` | no | — | UK | 2–8 uppercase alphanumeric, e.g. `DHKA` |
| `name` | `text` | no | — | — | 2–120 chars |
| `active` | `boolean` | no | `true` | — | Inactive stations are hidden from new search |
| `created_at` | `timestamptz` | no | `now()` | — | |
| `updated_at` | `timestamptz` | no | `now()` | — | |

**Rules.** `UNIQUE(code)`. Referenced stations are deactivated, never deleted
(`ON DELETE RESTRICT`). Example: `{ code: "DHKA", name: "Dhaka" }`.

### 2.2 `trains`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `train_number` | `text` | no | — | UK | 1–10 alphanumeric |
| `name` | `text` | no | — | — | 2–120 chars |
| `active` | `boolean` | no | `true` | — | |
| `created_at` | `timestamptz` | no | `now()` | — | |
| `updated_at` | `timestamptz` | no | `now()` | — | |

**Rules.** `UNIQUE(train_number)`. A train is master data; editing it never
mutates a published trip (`BR-SCHEDULE-004`).

### 2.3 `coaches`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `train_id` | `uuid` | no | — | FK → `trains(id)` | |
| `code` | `text` | no | — | — | 1–8 chars, e.g. `A`, `KA` |
| `travel_class` | `enum(SHOVON, SNIGDHA, AC_BERTH, AC_SEAT, FIRST_CLASS)` | no | — | — | Fare and display class |
| `capacity` | `integer` | no | — | — | `> 0`; must equal seat count |
| `layout` | `jsonb` | yes | `null` | — | Row/column hints for the seat map |
| `created_at` | `timestamptz` | no | `now()` | — | |
| `updated_at` | `timestamptz` | no | `now()` | — | |

**Rules.** `UNIQUE(train_id, code)`. `CHECK(capacity > 0)`. Capacity is validated
against generated seats at publication (`AC-CATALOG-004b`).

### 2.4 `seats`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `coach_id` | `uuid` | no | — | FK → `coaches(id)` | |
| `label` | `text` | no | — | — | 1–6 chars, e.g. `12A` |
| `row_index` | `integer` | no | — | — | `>= 0` |
| `column_index` | `integer` | no | — | — | `>= 0` |
| `accessible` | `boolean` | no | `false` | — | Accessible seat flag |
| `created_at` | `timestamptz` | no | `now()` | — | |

**Rules.** `UNIQUE(coach_id, label)`. A seat with allocations cannot be deleted.

### 2.5 `routes`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `name` | `text` | no | — | — | 2–120 chars |
| `version` | `integer` | no | `1` | — | Incremented when a referenced route changes |
| `active` | `boolean` | no | `true` | — | |
| `created_at` | `timestamptz` | no | `now()` | — | |
| `updated_at` | `timestamptz` | no | `now()` | — | |

**Rules.** `UNIQUE(name, version)`. Editing a route referenced by a published
trip creates a new version rather than mutating history.

### 2.6 `route_stops`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `route_id` | `uuid` | no | — | FK → `routes(id)` | |
| `station_id` | `uuid` | no | — | FK → `stations(id)` | |
| `sequence` | `integer` | no | — | — | `>= 1`, strictly increasing |
| `arrival_offset_min` | `integer` | no | — | — | Minutes from route start, `>= 0` |
| `departure_offset_min` | `integer` | no | — | — | `>= arrival_offset_min` |
| `day_offset` | `integer` | no | `0` | — | `>= 0`; handles overnight journeys |

**Rules.** `UNIQUE(route_id, sequence)`, `UNIQUE(route_id, station_id)`. At least
two stops per route (application + publication check). `CHECK(arrival_offset_min
>= 0 AND departure_offset_min >= arrival_offset_min AND day_offset >= 0)`.

### 2.7 `fare_rules`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `route_id` | `uuid` | no | — | FK → `routes(id)` | |
| `travel_class` | `enum(...)` | no | — | — | Same enum as `coaches` |
| `rate_per_km_minor` | `integer` | no | — | — | Poisha per km, `> 0` |
| `minimum_fare_minor` | `integer` | no | `0` | — | `>= 0` |
| `child_multiplier_bp` | `integer` | no | `5000` | — | Basis points (5000 = 50 %) |
| `effective_from` | `timestamptz` | no | `now()` | — | Versioning |
| `created_at` | `timestamptz` | no | `now()` | — | |

**Rules.** `UNIQUE(route_id, travel_class, effective_from)`. Rates are snapshotted
into `trip_fares` at publication, so changing a rule never alters a published
trip.

---

## 3. Scheduling

### 3.1 `trips`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `train_id` | `uuid` | no | — | FK → `trains(id)` | |
| `route_id` | `uuid` | no | — | FK → `routes(id)` | |
| `service_date` | `date` | no | — | — | Local date in `Asia/Dhaka` |
| `status` | `enum(DRAFT, PUBLISHED, DEPARTED, COMPLETED, CANCELLED)` | no | `'DRAFT'` | — | |
| `departure_at` | `timestamptz` | no | — | — | Absolute UTC instant |
| `arrival_at` | `timestamptz` | no | — | — | `> departure_at` |
| `created_at` | `timestamptz` | no | `now()` | — | |
| `updated_at` | `timestamptz` | no | `now()` | — | |

**Rules.** `UNIQUE(train_id, service_date)`. `CHECK(arrival_at > departure_at)`.
Publication is atomic with `trip_stops`, `trip_fares`, and inventory.

### 3.2 `trip_stops`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `trip_id` | `uuid` | no | — | FK → `trips(id)` | |
| `station_id` | `uuid` | no | — | FK → `stations(id)` | |
| `sequence` | `integer` | no | — | — | Copied from `route_stops` |
| `arrival_at` | `timestamptz` | no | — | — | Absolute instant |
| `departure_at` | `timestamptz` | no | — | — | `>= arrival_at` |

**Rules.** `UNIQUE(trip_id, sequence)`. This is a **snapshot**; editing the route
afterwards does not change these rows.

### 3.3 `trip_fares`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `trip_id` | `uuid` | no | — | FK → `trips(id)` | |
| `travel_class` | `enum(...)` | no | — | — | |
| `rate_per_km_minor` | `integer` | no | — | — | Snapshot |
| `minimum_fare_minor` | `integer` | no | `0` | — | Snapshot |
| `child_multiplier_bp` | `integer` | no | `5000` | — | Snapshot |

**Rules.** `UNIQUE(trip_id, travel_class)`. Immutable after publication.

---

## 4. Inventory

### 4.1 `reservations`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `user_id` | `uuid` | no | — | FK → `user(id)` | Owner |
| `trip_id` | `uuid` | no | — | FK → `trips(id)` | |
| `origin_stop_sequence` | `integer` | no | — | — | `>= 1` |
| `destination_stop_sequence` | `integer` | no | — | — | `> origin` |
| `status` | `enum(ACTIVE, CONVERTED, EXPIRED, RELEASED)` | no | `'ACTIVE'` | — | |
| `expires_at` | `timestamptz` | no | — | — | Server-set; never client-supplied |
| `created_at` | `timestamptz` | no | `now()` | — | |
| `updated_at` | `timestamptz` | no | `now()` | — | |

**Rules.** `CHECK(origin_stop_sequence < destination_stop_sequence)`. Partial
unique index: one `ACTIVE` reservation per `(user_id, trip_id)` to prevent hold
spam. Expiry is server-controlled (`BR-RESERVATION-007`).

### 4.2 `seat_allocations`

The table the exclusion constraint protects.

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `trip_id` | `uuid` | no | — | FK → `trips(id)` | |
| `seat_id` | `uuid` | no | — | FK → `seats(id)` | |
| `reservation_id` | `uuid` | yes | `null` | FK → `reservations(id)` | Null once converted and unlinked |
| `booking_id` | `uuid` | yes | `null` | FK → `bookings(id)` | Set on confirmation |
| `origin_stop_sequence` | `integer` | no | — | — | `>= 1` |
| `destination_stop_sequence` | `integer` | no | — | — | `> origin` |
| `status` | `enum(HELD, CONFIRMED, RELEASED, COMPLETED)` | no | `'HELD'` | — | Allocation state, not booking state |
| `expires_at` | `timestamptz` | yes | `null` | — | Required while `HELD` |
| `released_at` | `timestamptz` | yes | `null` | — | Set on release |
| `created_at` | `timestamptz` | no | `now()` | — | |
| `updated_at` | `timestamptz` | no | `now()` | — | |

**Rules.**

- `CHECK(origin_stop_sequence < destination_stop_sequence)`.
- `CHECK(status <> 'HELD' OR expires_at IS NOT NULL)`.
- Exclusion constraint `seat_allocations_no_overlap` (§4 of
  [`seat-inventory.md`](seat-inventory.md)).
- `RELEASED` rows are never deleted.
- A `CONFIRMED` allocation must have a `booking_id` (application-enforced, plus
  a check that can be added later).

---

## 5. Booking

### 5.1 `bookings`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | Internal identifier |
| `user_id` | `uuid` | no | — | FK → `user(id)` | Owner |
| `trip_id` | `uuid` | no | — | FK → `trips(id)` | |
| `reservation_id` | `uuid` | no | — | FK → `reservations(id)`, UK | One hold → one booking |
| `pnr` | `text` | no | — | UK | 6–8 chars, Crockford Base32 |
| `origin_stop_sequence` | `integer` | no | — | — | |
| `destination_stop_sequence` | `integer` | no | — | — | |
| `status` | `enum(PENDING_PAYMENT, CONFIRMED, EXPIRED, CANCELLED, COMPLETED, PAYMENT_REVIEW, REFUNDED)` | no | `'PENDING_PAYMENT'` | — | |
| `total_minor` | `integer` | no | — | — | Fare snapshot, `>= 0` |
| `currency` | `char(3)` | no | `'BDT'` | — | `CHECK(currency = 'BDT')` |
| `confirmed_at` | `timestamptz` | yes | `null` | — | |
| `cancelled_at` | `timestamptz` | yes | `null` | — | |
| `cancellation_reason` | `text` | yes | `null` | — | |
| `created_at` | `timestamptz` | no | `now()` | — | |
| `updated_at` | `timestamptz` | no | `now()` | — | |

**Rules.** `UNIQUE(pnr)`, `UNIQUE(reservation_id)`. `CHECK(total_minor >= 0)`.
Never hard-deleted (`BR-BOOKING-018`). Status transitions follow
[`D-STATE-03`](../08-diagrams/state-machines/README.md).

### 5.2 `passengers`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `booking_id` | `uuid` | no | — | FK → `bookings(id)` | |
| `full_name` | `text` | no | — | — | 2–100 chars |
| `age` | `integer` | no | — | — | `0–120` |
| `passenger_type` | `enum(ADULT, CHILD)` | no | `'ADULT'` | — | |
| `contact` | `text` | yes | `null` | — | Optional; minimal contact only |
| `created_at` | `timestamptz` | no | `now()` | — | |

**Rules.** `CHECK(age BETWEEN 0 AND 120)`. No national ID, passport, gender, or
card data (`SEC-020`, `OQ-008`).

### 5.3 `booking_seats`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `booking_id` | `uuid` | no | — | FK → `bookings(id)` | |
| `seat_allocation_id` | `uuid` | no | — | FK → `seat_allocations(id)`, UK | One allocation priced once |
| `passenger_id` | `uuid` | no | — | FK → `passengers(id)` | |
| `fare_minor` | `integer` | no | — | — | `>= 0` |

**Rules.** `UNIQUE(seat_allocation_id)`. `CHECK(fare_minor >= 0)`. The sum of
`fare_minor` must equal `bookings.total_minor` (application invariant, asserted
in tests).

---

## 6. Payment

### 6.1 `payments`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `booking_id` | `uuid` | no | — | FK → `bookings(id)` | |
| `amount_minor` | `integer` | no | — | — | Server-computed, `> 0` |
| `currency` | `char(3)` | no | `'BDT'` | — | |
| `status` | `enum(PENDING, SUCCEEDED, FAILED, EXPIRED, REFUNDED)` | no | `'PENDING'` | — | |
| `provider` | `text` | no | `'sandbox'` | — | |
| `provider_reference` | `text` | yes | `null` | — | Sandbox intent reference |
| `created_at` | `timestamptz` | no | `now()` | — | |
| `updated_at` | `timestamptz` | no | `now()` | — | |

**Rules.** `CHECK(amount_minor > 0)`. Partial unique index: one `SUCCEEDED`
payment per booking. No card fields exist.

### 6.2 `payment_events`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `payment_id` | `uuid` | no | — | FK → `payments(id)` | |
| `provider` | `text` | no | — | — | |
| `provider_event_id` | `text` | no | — | — | Idempotency key |
| `event_type` | `text` | no | — | — | e.g. `payment.succeeded` |
| `payload_hash` | `text` | no | — | — | SHA-256 of the canonical payload |
| `occurred_at` | `timestamptz` | no | — | — | From the provider |
| `received_at` | `timestamptz` | no | `now()` | — | Server clock |
| `outcome` | `text` | no | — | — | Recorded result for replay |

**Rules.** `UNIQUE(provider, provider_event_id)`. Append-only: no `UPDATE` or
`DELETE` path. `payload_hash` allows detecting a reused event id with different
content.

### 6.3 `refunds`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `payment_id` | `uuid` | no | — | FK → `payments(id)` | |
| `booking_id` | `uuid` | no | — | FK → `bookings(id)` | Denormalised for query convenience |
| `amount_minor` | `integer` | no | — | — | `>= 0`, `<= payment.amount_minor` |
| `currency` | `char(3)` | no | `'BDT'` | — | |
| `status` | `enum(PENDING, PROCESSING, REFUNDED, FAILED)` | no | `'PENDING'` | — | |
| `reason` | `text` | no | — | — | `PASSENGER_CANCELLED`, `TRIP_CANCELLED`, `LATE_PAYMENT` |
| `tier_percent` | `integer` | no | — | — | 0–100, snapshot of the applied tier |
| `created_at` | `timestamptz` | no | `now()` | — | |
| `updated_at` | `timestamptz` | no | `now()` | — | |

**Rules.** Partial unique index: one `REFUNDED` refund per payment.
`CHECK(amount_minor >= 0 AND tier_percent BETWEEN 0 AND 100)`.

---

## 7. Ticketing

### 7.1 `tickets`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `booking_id` | `uuid` | no | — | FK → `bookings(id)`, UK | One ticket per booking |
| `token` | `text` | no | — | — | Signed compact token |
| `token_key_id` | `text` | no | — | — | Key version for rotation |
| `status` | `enum(ISSUED, VOID, USED, EXPIRED)` | no | `'ISSUED'` | — | |
| `issued_at` | `timestamptz` | no | `now()` | — | |
| `used_at` | `timestamptz` | yes | `null` | — | Set at verification |
| `updated_at` | `timestamptz` | no | `now()` | — | |

**Rules.** `UNIQUE(booking_id)`. The token identifies the ticket; it never grants
access. Download still checks ownership.

---

## 8. Support

### 8.1 `notifications`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `user_id` | `uuid` | no | — | FK → `user(id)` | Recipient |
| `type` | `text` | no | — | — | `BOOKING_CONFIRMED`, `TRIP_CANCELLED`, `REFUND_ISSUED` |
| `payload` | `jsonb` | no | `'{}'` | — | Minimal, no secrets |
| `read_at` | `timestamptz` | yes | `null` | — | |
| `created_at` | `timestamptz` | no | `now()` | — | |

**Rules.** In-app only; no outbound channel in the MVP (`OQ-026`).

### 8.2 `audit_logs`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `actor_id` | `uuid` | yes | `null` | FK → `user(id)` | Null for system actions |
| `actor_role` | `text` | yes | `null` | — | Role at the time of the action |
| `action` | `text` | no | — | — | e.g. `user.role_changed` |
| `target_type` | `text` | no | — | — | e.g. `booking` |
| `target_id` | `uuid` | yes | `null` | — | |
| `outcome` | `enum(SUCCESS, FAILURE)` | no | — | — | |
| `reason` | `text` | yes | `null` | — | No secrets |
| `request_id` | `text` | no | — | — | Correlation |
| `occurred_at` | `timestamptz` | no | `now()` | — | |

**Rules.** Append-only; no `UPDATE` or `DELETE`. Never stores tokens, passwords,
or card data (`SEC-019`).

### 8.3 `idempotency_keys`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `key` | `text` | no | — | — | Client-supplied header |
| `scope` | `text` | no | — | — | `booking.create`, `payment.initiate` |
| `user_id` | `uuid` | no | — | FK → `user(id)` | Prevents cross-user replay |
| `request_hash` | `text` | no | — | — | Fingerprint of the request |
| `response_status` | `integer` | yes | `null` | — | Stored outcome |
| `response_body` | `jsonb` | yes | `null` | — | Stored outcome |
| `created_at` | `timestamptz` | no | `now()` | — | |
| `expires_at` | `timestamptz` | no | — | — | Retention window |

**Rules.** `UNIQUE(key, scope)`. Same key + same hash returns the stored
response; same key + different hash returns `409` (`H-5`).

### 8.4 `config_versions`

| Column | Type | Null | Default | Key | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK | |
| `key` | `text` | no | — | — | `seat_hold_minutes`, `max_seats_per_booking`, `refund_tiers` |
| `value` | `jsonb` | no | — | — | Validated against a schema |
| `version` | `integer` | no | `1` | — | Increments on change |
| `effective_from` | `timestamptz` | no | `now()` | — | |
| `created_by` | `uuid` | no | — | FK → `user(id)` | Administrator |
| `created_at` | `timestamptz` | no | `now()` | — | |

**Rules.** `UNIQUE(key, version)`. Existing holds and bookings keep their stored
values; new operations read the current version.

---

## 9. Table count

| Group | Tables |
| --- | --- |
| Better Auth (not remodelled) | 4 |
| Application | 24 |
| **Total** | **28** |

Application tables: `user_profiles`, `stations`, `trains`, `coaches`, `seats`,
`routes`, `route_stops`, `fare_rules`, `trips`, `trip_stops`, `trip_fares`,
`reservations`, `seat_allocations`, `bookings`, `passengers`, `booking_seats`,
`payments`, `payment_events`, `tickets`, `refunds`, `notifications`,
`audit_logs`, `idempotency_keys`, `config_versions`.
