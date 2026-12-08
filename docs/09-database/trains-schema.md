# Trains — Cross-layer schema specification

- **Status:** Proposed
- **Last updated:** 2026-12-07
- **Phase:** API structure scaffold (documentation only)
- **Related:** [`data-dictionary.md`](data-dictionary.md) §2.1–§2.7, §3.1–§3.3, [`README.md`](README.md) §3, [`../10-api/openapi.yaml`](../10-api/openapi.yaml), [`../10-api/README.md`](../10-api/README.md) §8, [`../10-api/endpoint-registry.md`](../10-api/endpoint-registry.md), [`../07-architecture/LLD.md`](../07-architecture/LLD.md) §4

> Specification only. No Prisma model, migration, or Zod schema exists in this
> repository. The code blocks below are documentation, not files, and must not be
> created until the scaffold milestone is approved.
>
> One trains handler **does** now exist in code: `GET /api/v1/trains` is a
> temporary smoke-test route returning five fixed sample rows, added to prove the
> server starts and Express routing reaches a module. It is not a data model and
> not an implementation of the schema below (§9.3, `T-07`).

---

## 1. Purpose and authority

The trains schema is defined across four documents and one half-built module.
This page **reconciles** them — database column, wire field, validation bound,
intended ORM mapping — and records where the journey fields (**origin,
destination, departure, arrival, duration, status**) actually live.

This page is not a new source of truth. Authority stays where it was:

| Concern | Canonical source |
| --- | --- |
| Columns, types, defaults, keys, table-level rules | [`data-dictionary.md`](data-dictionary.md) §2.2 (`trains`) and §2.5–§3.3 |
| Entity relationships | [`README.md`](README.md) §3 (ERD) |
| Wire shapes, field names, request validation bounds | [`../10-api/openapi.yaml`](../10-api/openapi.yaml) `Train` / `TrainInput`; prose in [`../10-api/README.md`](../10-api/README.md) §8 |
| Module responsibility, admin surface, edge cases | [`../07-architecture/LLD.md`](../07-architecture/LLD.md) §4; [`../10-api/endpoint-registry.md`](../10-api/endpoint-registry.md) §3 |
| Naming, mapping, and ORM conventions | `AGENTS.md` §11 |

**Precedence.** If this page disagrees with any source above, the source wins and
this page is defective. If the data dictionary and the OpenAPI contract disagree
(one is `snake_case`, the other `camelCase`), both are correct — they describe
different layers, and §4 maps between them.

---

## 2. What a train is, and what it is not

A **train** is reusable master data: a train number, a name, and an active flag.
It is not a dated run, and it has **no route, no stations, and no times**.

| Belongs to the **train** | Belongs to the **trip** (one dated run), never the train |
| --- | --- |
| `train_number`, `name`, `active` | **origin / destination** station, **departure / arrival** instants, timetable |
| coach definitions (`coaches.train_id`), travel classes | seat holds, allocations, availability |
| — | fares (`trip_fares`), bookings, tickets |

Why the journey fields cannot be columns on `trains`:

- The same train serves different routes on different dates. A destination is a
  property of one run, not of the vehicle.
- Editing a train must never mutate a published trip (`BR-SCHEDULE-004`).
- Availability, fare, and occupancy are per trip (`AGENTS.md` §7.1, BR-001).

Rules that constrain the train itself:

- Trains and scheduled trips are distinct entities (`AGENTS.md` BR-001;
  `BR-SCHEDULE-004` in the SRS numbering).
- Deactivating a train that has future published trips is blocked with `409`
  (LLD §4). The contract defines no error code for that `409` — `T-03`.

`BR-SCHEDULE-*` is the SRS numbering; `BR-001…BR-022` is the `AGENTS.md`
numbering. `OQ-023` (rule-ID reconciliation) is still open, so both are cited
rather than assumed equivalent.

---

## 3. Where the schema is defined today

| # | Artefact | Location | State |
| --- | --- | --- | --- |
| 1 | Database table | [`data-dictionary.md`](data-dictionary.md) §2.2 `trains` | Approved. Six columns, `UNIQUE(train_number)`. |
| 2 | ERD | [`README.md`](README.md) §3, `TRAINS { … }` block | Approved. |
| 3 | API schemas | [`../10-api/openapi.yaml`](../10-api/openapi.yaml) `Train`, `TrainInput` | Approved (unvalidated). |
| 4a | Intended write layer | `apps/api/src/modules/trains/train.validation.ts`, `.types.ts`, `.service.ts`, `.repository.ts` | **Placeholder — comments only.** No Zod, no DTO, no Prisma. |
| 4b | Smoke test | `apps/api/src/modules/trains/train.routes.ts`, `train.controller.ts` | **Executable, connectivity only.** `GET /` returns five fixed sample rows to prove the route is wired. Not a schema. Headers still say "placeholder". |
| 4c | Mount | `apps/api/src/routes/index.ts` → `/api/v1/trains`; `apps/api/src/app.ts` | Executable. No auth, no middleware pipeline, no error envelope. |

There is **no** `schema.prisma`, no migration, and no Zod schema anywhere in the
repository. `apps/api/prisma/` does not exist.

---

## 4. Field map — the train itself

`created_at` and `updated_at` exist in the table and are **not** exposed by the
`Train` response schema.

| DB column | DB type / default | API field | API type / constraint | Prisma mapping | Notes |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid`, `gen_random_uuid()`, PK | `id` | `string`, `format: uuid`, response only | `id String @id @default(...) @db.Uuid` | Server-generated; never accepted on create. |
| `train_number` | `text`, not null, **UK** | `trainNumber` | `string`, `^[A-Za-z0-9-]{1,10}$`, required on create | `trainNumber String @unique @map("train_number")` | Data dictionary says "1–10 alphanumeric"; the contract also permits `-`. |
| `name` | `text`, not null | `name` | `string`, `minLength: 2`, `maxLength: 120`, required on create | `name String` | |
| `active` | `boolean`, not null, default `true` | `active` | `boolean`, optional | `active Boolean @default(true)` | Deactivation is a `PATCH`, not a delete. |
| `created_at` | `timestamptz`, `now()` | — (not exposed) | — | `createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz(6)` | `AGENTS.md` §11. |
| `updated_at` | `timestamptz`, `now()` | — (not exposed) | — | `updatedAt DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)` | |

The train-number pattern is the one place the two sources are not literally
identical ("1–10 alphanumeric" vs `[A-Za-z0-9-]{1,10}`). The contract is stricter,
so it governs validation; the database keeps `UNIQUE` only and no pattern `CHECK`.

---

## 5. Validation contract

Derived from `TrainInput`; no new bounds are introduced here.

| Operation | Body | Rules |
| --- | --- | --- |
| Create (`API-CAT-05`) | `{ trainNumber, name, active? }` | `trainNumber` required, `^[A-Za-z0-9-]{1,10}$`; `name` required, 2–120; `active` optional boolean; unknown fields rejected (`SEC-005`, `additionalProperties: false`) |
| Update (`API-CAT-06`) | `{ trainNumber?, name?, active? }` | Same bounds, every field optional, **at least one field present**; an empty body is a `400` |
| Path | `{ id }` | UUID; malformed → `400`, unknown → `404` |

Validation decides shape only. Uniqueness of `train_number` and the
future-published-trip check are business rules enforced in the service and by the
database constraint, not by the Zod schema.

**No `type` field is validated.** See `T-01`. **No journey field is accepted on a
train write** — origin, destination, and times are set when a trip is created
(§8).

---

## 6. Constraints, indexes, and relationships

| Kind | Definition | Source |
| --- | --- | --- |
| Primary key | `id uuid` | data dictionary §2.2 |
| Unique | `UNIQUE(train_number)` | data dictionary §2.2; `README.md` §5.2 |
| Inbound FK | `coaches.train_id → trains(id)`; `UNIQUE(train_id, code)` | data dictionary §2.3 |
| Inbound FK | `trips.train_id → trains(id)`; `UNIQUE(train_id, service_date)` | data dictionary §3.1 |
| Delete path | **None.** No `DELETE` operation exists; deactivation is `PATCH active=false` | LLD §4 |
| Delete guard | Deactivation with future published trips is blocked with `409` | LLD §4 |

Because there is no delete endpoint, the `ON DELETE` behaviour of the inbound
foreign keys is not exercised by the API; the data dictionary still governs it.

---

## 7. Intended Prisma models (specification — not created)

Follows `AGENTS.md` §11: `PascalCase` model, `@@map` to `snake_case` plural
tables, `@map` on multi-word columns, UUID primary keys, `timestamptz` for
instants. Only the columns needed to express the train and its journey are shown.

```prisma
// SPECIFICATION ONLY. Not present in the repository. Do not create until the
// scaffold milestone is approved and ADR-0001 (repository strategy) is accepted.

model Train {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  trainNumber String   @unique @map("train_number")
  name        String
  active      Boolean  @default(true)
  createdAt   DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt   DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)

  coaches Coach[]
  trips   Trip[]

  @@map("trains")
}

model Route {
  id      String      @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  name    String
  version Int         @default(1)
  active  Boolean     @default(true)
  stops   RouteStop[]
  trips   Trip[]

  @@unique([name, version])
  @@map("routes")
}

model RouteStop {
  id                 String  @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  routeId            String  @map("route_id") @db.Uuid
  stationId          String  @map("station_id") @db.Uuid
  sequence           Int
  arrivalOffsetMin   Int     @map("arrival_offset_min")
  departureOffsetMin Int     @map("departure_offset_min")
  dayOffset          Int     @default(0) @map("day_offset")

  route   Route   @relation(fields: [routeId], references: [id])
  station Station @relation(fields: [stationId], references: [id])

  @@unique([routeId, sequence])
  @@unique([routeId, stationId])
  @@map("route_stops")
}

model Trip {
  id          String     @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  trainId     String     @map("train_id") @db.Uuid
  routeId     String     @map("route_id") @db.Uuid
  serviceDate DateTime   @map("service_date") @db.Date
  status      TripStatus @default(DRAFT)
  departureAt DateTime   @map("departure_at") @db.Timestamptz(6)
  arrivalAt   DateTime   @map("arrival_at") @db.Timestamptz(6)

  train Train      @relation(fields: [trainId], references: [id])
  route Route      @relation(fields: [routeId], references: [id])
  stops TripStop[]

  @@unique([trainId, serviceDate])
  @@map("trips")
}

model TripStop {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  tripId      String   @map("trip_id") @db.Uuid
  stationId   String   @map("station_id") @db.Uuid
  sequence    Int
  arrivalAt   DateTime @map("arrival_at") @db.Timestamptz(6)
  departureAt DateTime @map("departure_at") @db.Timestamptz(6)

  trip    Trip    @relation(fields: [tripId], references: [id])
  station Station @relation(fields: [stationId], references: [id])

  @@unique([tripId, sequence])
  @@map("trip_stops")
}
```

Caveats:

- `Station`, `Coach`, and `TripFares` are not shown; the relations above do not
  compile until those models exist. `TripStatus` is the enum in data dictionary
  §3.1 (`DRAFT, PUBLISHED, DEPARTED, COMPLETED, CANCELLED`).
- `createdAt`/`updatedAt` are omitted from `Route` and `Trip` for brevity; the
  data dictionary requires them on both. `route_stops` and `trip_stops` have no
  such columns.
- `@default(dbgenerated("gen_random_uuid()"))` mirrors the documented
  database-side default. `@default(uuid())` would move generation into the client
  — see `T-06`.
- No `type` field appears on `Train`, because no such column exists — `T-01`.
- `serviceDate` maps to `date`, not `timestamp`: it is a local `Asia/Dhaka`
  calendar date stored separately from absolute instants (`BR-019`).

---

## 8. Journey fields — destination, arrival, departure, duration, status

These are the fields a user thinks of as "the train's route", and they are **not
on the train**. Each has exactly one owner:

| Concept | Table | Column(s) | Type | Rule | Notes |
| --- | --- | --- | --- | --- | --- |
| **Origin station** | `route_stops` (plan) / `trip_stops` (snapshot) | `station_id` where `sequence` is lowest | `uuid` | first stop of the route | A train serves many routes, so origin is per route/trip. |
| **Destination station** | same | `station_id` where `sequence` is highest | `uuid` | last stop of the route | Same reasoning. |
| Station display | `stations` | `code`, `name` | `text` | `UNIQUE(code)`, 2–8 uppercase alphanumeric, `name` 2–120 | Join through `station_id`. |
| **Departure (origin)** | `trips` | `departure_at` | `timestamptz` | absolute UTC instant | The run's scheduled departure. |
| **Arrival (destination)** | `trips` | `arrival_at` | `timestamptz` | `CHECK(arrival_at > departure_at)` | The run's scheduled arrival. |
| **Timetable offsets** | `route_stops` | `arrival_offset_min`, `departure_offset_min`, `day_offset` | `integer` | `arrival >= 0`; `departure >= arrival`; `day_offset >= 0` | Minutes from route start; `day_offset` handles overnight journeys. |
| **Per-stop times** | `trip_stops` | `arrival_at`, `departure_at` | `timestamptz` | `departure_at >= arrival_at`; `UNIQUE(trip_id, sequence)` | Snapshot taken at publication; later route edits do not change it. |
| **Service date** | `trips` | `service_date` | `date` | `UNIQUE(train_id, service_date)` | Local date in `Asia/Dhaka`, stored separately from instants. |
| **Duration** | — | derived: `arrival_at - departure_at` | minutes | computed at read time | **Never stored** (`AGENTS.md` §11: no drift-prone derived columns). |
| **Lifecycle status** | `trips` | `status` | enum | `DRAFT, PUBLISHED, DEPARTED, COMPLETED, CANCELLED` | Lifecycle only — see `T-08`. |
| **On-time / delayed** | **not modelled** | — | — | — | Gap `T-08`. The smoke-test payload shows a `status` value the model cannot represent. |
| **Travel classes offered** | `coaches` | `travel_class` (per train) | enum | `SHOVON, SNIGDHA, AC_BERTH, AC_SEAT, FIRST_CLASS` | Fare per class belongs to `trip_fares`. |
| **Segment availability** | `seat_allocations` | `origin_stop_sequence`, `destination_stop_sequence`, `status` | ints/enum | half-open `[origin, destination)`; exclusion constraint | Per trip, per seat, per segment — never per train. |

Join path for any train-with-destination read:

```mermaid
flowchart LR
  T[trains] -->|train_id| TR[trips]
  R[routes] -->|route_id| TR
  R --> RS[route_stops]
  S[stations] --> RS
  TR --> TS[trip_stops]
  S --> TS
  T --> C[coaches]
  TR --> TF[trip_fares]
```

Practical consequence for the API: a "trains" collection that shows origin and
destination is a **trip** projection. One train number can appear many times —
once per service date, and once per route on that date.

---

## 9. API surface — and the collection read

### 9.1 Registered in the contract

| Contract ID | Operation | Roles | Success |
| --- | --- | --- | --- |
| `API-CAT-05` | `POST /api/v1/admin/trains` | `OPERATOR`, `ADMINISTRATOR` | `201` with `Train` |
| `API-CAT-06` | `PATCH /api/v1/admin/trains/{id}` | `OPERATOR`, `ADMINISTRATOR` | `200` with `Train` |

Neither accepts or returns origin, destination, or times.

### 9.2 Not in the contract

- `GET /trains` appears in LLD §4 but is **absent from the 47-operation / 43-path
  catalogue**, so it is reserved and unregistered
  (`endpoint-registry.md` CF-05, §8).
- `GET /trains/{id}` is not defined anywhere.
- Page `P-17` in `docs/12-ui-ux/page-api-map.md` depends on it, so the operator UI
  cannot list trains without a contract change — `T-02`.

### 9.3 Smoke test currently mounted

`apps/api/src/routes/index.ts` mounts `trainRouter` at `/api/v1/trains`, and
`train.routes.ts` registers `GET /`. `train.controller.ts` returns a fixed
payload:

```json
{ "data": [
  { "id": 1, "name": "Train A", "status": "on time" },
  { "id": 2, "name": "Train B", "status": "delayed" }
] }
```

This is a **connectivity smoke test**: it exists to confirm the server boots and
routing reaches a module, and it should be read that way. It is not a data model
and its shape is not a schema decision — numeric `id`, a `status` value that is
not a lifecycle state, and no `trainNumber` or `active`. Do not derive the trains
schema from it, and do not carry it into a milestone — `T-07`.

---

## 10. Proposed collection projection (not in the contract)

If the owner approves a trains/trips collection read, the shape below carries the
journey fields the UI needs without denormalising them onto `trains`. It is a
**read projection**, computed per request.

```json
{
  "data": [
    {
      "tripId": "00000000-0000-0000-0000-000000000000",
      "trainNumber": "701",
      "trainName": "Subarna Express",
      "serviceDate": "2026-12-07",
      "origin":      { "stationCode": "DHKA", "name": "Dhaka" },
      "destination": { "stationCode": "CHTG", "name": "Chattogram" },
      "departureAt": "2026-12-07T10:00:00.000Z",
      "arrivalAt":   "2026-12-07T15:30:00.000Z",
      "durationMinutes": 330,
      "status": "PUBLISHED",
      "travelClasses": ["SNIGDHA", "AC_SEAT"]
    }
  ],
  "meta": { "nextCursor": null }
}
```

| Field | Source |
| --- | --- |
| `tripId` | `trips.id` |
| `trainNumber`, `trainName` | `trains.train_number`, `trains.name` via `trips.train_id` |
| `serviceDate` | `trips.service_date` |
| `origin`, `destination` | `stations` of the lowest / highest `sequence` in `trip_stops` (or `route_stops` before publication) |
| `departureAt`, `arrivalAt` | `trips.departure_at`, `trips.arrival_at` |
| `durationMinutes` | derived, `arrival_at - departure_at` |
| `status` | `trips.status` |
| `travelClasses` | distinct `coaches.travel_class` for `trips.train_id` |

Caveats:

- Values above are **illustrative**, not seed data. `DHKA`/`Dhaka` is the
  documented station example; `CHTG` is a placeholder. Times are UTC; `Asia/Dhaka`
  is UTC+6 and is the display zone.
- This is **not** an approved operation. It needs a contract ID, entry in
  `openapi.yaml`, an error catalogue, pagination rules, and owner approval. Do not
  implement it from this document.
- `travelClasses` per trip needs a decision: derive from `coaches` (all classes the
  train carries) or from `trip_fares` (classes actually priced for the trip) —
  `T-09`.
- Grouping is a product decision: one row per trip (above), or one row per train
  with a nested list of runs — `T-10`.

---

## 11. Open decisions and conflicts

| ID | Issue | Evidence | Needed |
| --- | --- | --- | --- |
| `T-01` | **Train `type` allowlist has no column.** LLD §4 validates "type from an allowlist"; `trains` has no `type` column and `TrainInput` has no `type` field. | LLD §4 vs data dictionary §2.2 | Add `type` (enum + wire field + validation) or delete the LLD rule. Do not invent values. |
| `T-02` | **No collection read in the contract.** `GET /trains` is LLD-only and unregistered. | endpoint-registry CF-05, §8 | Decide whether the read enters v1, and with which ID. |
| `T-03` | **Undefined `409`.** Deactivation with future published trips returns `409` with no contract code or body. | LLD §4; `openapi.yaml` | Add the error code, or accept a generic `409`. |
| `T-04` | **Module vocabulary drift.** `09-database/README.md` §2.1 assigns trains to a `catalog` module; the registry and code use a `trains` module. | `README.md` §2.1 vs registry §3 | Registry wins for code location; correct or mark the older table historical. |
| `T-05` | **Placement unapproved, but code exists.** ADR-0001 is Proposed, yet `apps/api` now has `package.json`, `tsconfig.json`, and executable files. | `AGENTS.md` §5, §19; ADR-0001 Proposed; `apps/api/` | Accept ADR-0001, or record the deviation. |
| `T-06` | **UUID generation site.** DB default `gen_random_uuid()` vs Prisma `uuid()`. | data dictionary §2.2 | Confirm at schema-authoring time. |
| `T-07` | **Smoke-test route still mounted.** `GET /api/v1/trains` returns fixed sample rows to prove the server and routing work; it is not a schema and is unauthenticated. | §9.3 | Remove it, or replace it with a real implementation, before the trains module is described as implemented. |
| `T-08` | **No delay/disruption model.** "on time"/"delayed" cannot be represented: `trips.status` is lifecycle only. | data dictionary §3.1 | Add a delay field (needs ADR) or drop the concept from the UI. |
| `T-09` | **Travel classes per trip: `coaches` or `trip_fares`?** | §10 caveat | Decide the source for the projection field. |
| `T-10` | **Collection shape: one row per trip or per train?** | §10 caveat | Product decision. |

`T-01`, `T-02`, and `T-08` change the wire contract or the response shape, so
they cannot be resolved by documentation precedence.

---

## 12. Status and verification

- **Train master data:** documented (§4–§7), not implemented. No Prisma model, no
  Zod schema, no DTO type.
- **Journey fields:** documented as owned by `route_stops` / `trip_stops` /
  `trips` (§8). Not implemented; no table exists.
- **Existing code:** `apps/api` has `package.json`, `package-lock.json`,
  `tsconfig.json`, and `node_modules`; `app.ts` mounts `/api/v1`; `/api/v1/trains`
  is a smoke-test route returning fixed rows; `/api/v1/availability` returns a
  string. Four of the six trains files remain comment-only placeholders.
- **Verified in this change:** every column, type, key, and rule in §4–§8 was read
  from the data dictionary sections cited in §3, and the code state in §3/§9.3 was
  read from the files themselves. No schema text was executed.
- **Compile check (ran):** `.\node_modules\.bin\tsc.CMD --noEmit` in `apps/api`
  exited `0` with no diagnostics. This proves the current source compiles under
  the committed `tsconfig.json`; it proves nothing about runtime behaviour,
  contract conformance, or the schema described here.
- **Not run:** OpenAPI validation, lint, unit/integration tests. There is no test
  runner configured (`npm test` is the default failing stub).
- **Not decided by this page:** every item in §11.
