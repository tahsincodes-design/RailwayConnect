# API Directory Structure and Naming Conventions

- **Status:** Proposed
- **Last updated:** 2026-12-06
- **Phase:** API structure scaffold
- **Related:** [`README.md`](README.md), [`endpoint-registry.md`](endpoint-registry.md), [`../07-architecture/LLD.md`](../07-architecture/LLD.md), [`../07-architecture/HLD.md`](../07-architecture/HLD.md)

> Placeholder-only scaffold. Every file under `apps/` and `packages/` contains
> comments only: no executable code, no `package.json`, no dependencies, no
> registered route, and no database. Nothing here compiles, runs, lints, or is
> tested. The milestone gate in `docs/17-pre-code-review/readiness-report.md` is
> unchanged.

---

## 1. Purpose and status

This document fixes the **physical shape** of the API before any behaviour
exists. It answers four questions and only four:

1. **Paths** — where a module, its layer files, and its tests will live.
2. **Names** — the folder, file, and layer-suffix conventions.
3. **Layers** — which layer may do what.
4. **Ownership** — which module owns which table and which mount prefix.

It does **not** define:

- Wire behaviour, status codes, payloads, or error semantics — those belong to
  [`README.md`](README.md) §1–§2 and [`openapi.yaml`](openapi.yaml).
- Which operation lives in which module — that belongs to
  [`endpoint-registry.md`](endpoint-registry.md).

Where this document and the contract disagree, the contract wins. Where this
document and `AGENTS.md` disagree, `AGENTS.md` wins.

**Status: Proposed.** The layout is a recommendation awaiting owner review, not
an approved architecture. No ADR records it yet.

---

## 2. Repository layout

The tree below is the **actual** listing produced by
`Get-ChildItem -Recurse apps,packages -File` on 2026-12-06, sorted
alphabetically. Nothing is invented and nothing is omitted. Every file is a
comment-only placeholder.

```text
apps/
├─ api/
│  └─ src/
│     ├─ app.ts                         # Express app assembly; placeholder
│     ├─ main.ts                        # process entry; placeholder
│     ├─ config/
│     │  ├─ env.ts                      # Zod env schema, fail-fast at startup
│     │  └─ runtime-config.ts           # versioned operational config loader
│     ├─ db/
│     │  └─ prisma.client.ts            # Prisma client singleton; no queries
│     ├─ http/
│     │  ├─ router.ts                   # sole /api/v1 assembly; mounts module routers
│     │  ├─ errors/
│     │  │  ├─ domain-error.ts          # typed domain error classes
│     │  │  └─ error-codes.ts           # stable error-code constants
│     │  ├─ middleware/
│     │  │  ├─ authenticate.middleware.ts
│     │  │  ├─ authorize.middleware.ts
│     │  │  ├─ body-limit.middleware.ts
│     │  │  ├─ cors.middleware.ts
│     │  │  ├─ csrf-origin.middleware.ts
│     │  │  ├─ error-handler.middleware.ts
│     │  │  ├─ idempotency.middleware.ts
│     │  │  ├─ not-found.middleware.ts
│     │  │  ├─ rate-limit.middleware.ts
│     │  │  ├─ request-id.middleware.ts
│     │  │  ├─ request-logger.middleware.ts
│     │  │  ├─ security-headers.middleware.ts
│     │  │  └─ validate.middleware.ts
│     │  └─ responses/
│     │     ├─ cursor-pagination.ts     # opaque cursor encode/decode
│     │     └─ success-envelope.ts      # { data, meta } envelope helpers
│     ├─ lib/
│     │  ├─ logger.ts                   # structured logger with redaction
│     │  ├─ money.ts                    # integer poisha helpers
│     │  └─ time.ts                     # UTC storage / Asia/Dhaka display helpers
│     └─ modules/
│        ├─ admin/          # dashboard + versioned configuration
│        │  ├─ admin.controller.ts
│        │  ├─ admin.repository.ts
│        │  ├─ admin.routes.ts
│        │  ├─ admin.service.ts
│        │  ├─ admin.types.ts
│        │  └─ admin.validation.ts
│        ├─ analytics/      # read-only aggregate projection
│        │  ├─ analytics.controller.ts
│        │  ├─ analytics.repository.ts
│        │  ├─ analytics.routes.ts
│        │  ├─ analytics.service.ts
│        │  ├─ analytics.types.ts
│        │  └─ analytics.validation.ts
│        ├─ audit/          # append-only audit plus administrator read
│        │  ├─ audit.controller.ts
│        │  ├─ audit.repository.ts
│        │  ├─ audit.routes.ts
│        │  ├─ audit.service.ts
│        │  ├─ audit.types.ts
│        │  └─ audit.validation.ts
│        ├─ auth/           # registration, login, logout, session, role lookup
│        │  ├─ auth.controller.ts
│        │  ├─ auth.repository.ts
│        │  ├─ auth.routes.ts
│        │  ├─ auth.service.ts
│        │  ├─ auth.types.ts
│        │  └─ auth.validation.ts
│        ├─ bookings/       # booking lifecycle, passengers, PNR, fare snapshot
│        │  ├─ booking.controller.ts
│        │  ├─ booking.repository.ts
│        │  ├─ booking.routes.ts
│        │  ├─ booking.service.ts
│        │  ├─ booking.types.ts
│        │  └─ booking.validation.ts
│        ├─ cancellation/   # single-transaction cancellation and compensation
│        │  ├─ cancellation.controller.ts
│        │  ├─ cancellation.repository.ts
│        │  ├─ cancellation.routes.ts
│        │  ├─ cancellation.service.ts
│        │  ├─ cancellation.types.ts
│        │  └─ cancellation.validation.ts
│        ├─ coaches/        # coach definition, class, capacity, layout
│        │  ├─ coach.controller.ts
│        │  ├─ coach.repository.ts
│        │  ├─ coach.routes.ts
│        │  ├─ coach.service.ts
│        │  ├─ coach.types.ts
│        │  └─ coach.validation.ts
│        ├─ fares/          # pure fare calculation; no v1 endpoint
│        │  ├─ fare.controller.ts
│        │  ├─ fare.repository.ts
│        │  ├─ fare.routes.ts
│        │  ├─ fare.service.ts
│        │  ├─ fare.types.ts
│        │  └─ fare.validation.ts
│        ├─ inventory/      # segment availability and allocation truth (read)
│        │  ├─ inventory.controller.ts
│        │  ├─ inventory.repository.ts
│        │  ├─ inventory.routes.ts
│        │  ├─ inventory.service.ts
│        │  ├─ inventory.types.ts
│        │  └─ inventory.validation.ts
│        ├─ notifications/  # in-app notifications; no outbound channel
│        │  ├─ notification.controller.ts
│        │  ├─ notification.repository.ts
│        │  ├─ notification.routes.ts
│        │  ├─ notification.service.ts
│        │  ├─ notification.types.ts
│        │  └─ notification.validation.ts
│        ├─ payments/       # sandbox intents, webhooks, idempotency, reconciliation
│        │  ├─ payment.controller.ts
│        │  ├─ payment.repository.ts
│        │  ├─ payment.routes.ts
│        │  ├─ payment.service.ts
│        │  ├─ payment.types.ts
│        │  └─ payment.validation.ts
│        ├─ refunds/        # calculate and record simulated refunds
│        │  ├─ refund.controller.ts
│        │  ├─ refund.repository.ts
│        │  ├─ refund.routes.ts
│        │  ├─ refund.service.ts
│        │  ├─ refund.types.ts
│        │  └─ refund.validation.ts
│        ├─ reservations/   # create and release temporary seat holds
│        │  ├─ reservation.controller.ts
│        │  ├─ reservation.repository.ts
│        │  ├─ reservation.routes.ts
│        │  ├─ reservation.service.ts
│        │  ├─ reservation.types.ts
│        │  └─ reservation.validation.ts
│        ├─ routes/         # railway routes and stops (NOT the HTTP router)
│        │  ├─ route.controller.ts
│        │  ├─ route.repository.ts
│        │  ├─ route.routes.ts
│        │  ├─ route.service.ts
│        │  ├─ route.types.ts
│        │  └─ route.validation.ts
│        ├─ search/         # journey search, filtering, sorting (read composition)
│        │  ├─ search.controller.ts
│        │  ├─ search.repository.ts
│        │  ├─ search.routes.ts
│        │  ├─ search.service.ts
│        │  ├─ search.types.ts
│        │  └─ search.validation.ts
│        ├─ seats/          # seat definition within a coach
│        │  ├─ seat.controller.ts
│        │  ├─ seat.repository.ts
│        │  ├─ seat.routes.ts
│        │  ├─ seat.service.ts
│        │  ├─ seat.types.ts
│        │  └─ seat.validation.ts
│        ├─ stations/       # station master data
│        │  ├─ station.controller.ts
│        │  ├─ station.repository.ts
│        │  ├─ station.routes.ts
│        │  ├─ station.service.ts
│        │  ├─ station.types.ts
│        │  └─ station.validation.ts
│        ├─ tickets/        # ticket generation, rendering, verification
│        │  ├─ ticket.controller.ts
│        │  ├─ ticket.repository.ts
│        │  ├─ ticket.routes.ts
│        │  ├─ ticket.service.ts
│        │  ├─ ticket.types.ts
│        │  └─ ticket.validation.ts
│        ├─ trains/         # reusable train master data (not trips)
│        │  ├─ train.controller.ts
│        │  ├─ train.repository.ts
│        │  ├─ train.routes.ts
│        │  ├─ train.service.ts
│        │  ├─ train.types.ts
│        │  └─ train.validation.ts
│        ├─ trips/          # dated trips, publication, lifecycle, manifest
│        │  ├─ trip.controller.ts
│        │  ├─ trip.repository.ts
│        │  ├─ trip.routes.ts
│        │  ├─ trip.service.ts
│        │  ├─ trip.types.ts
│        │  └─ trip.validation.ts
│        └─ users/          # profile read/update; account and role administration
│           ├─ user.controller.ts
│           ├─ user.repository.ts
│           ├─ user.routes.ts
│           ├─ user.service.ts
│           ├─ user.types.ts
│           └─ user.validation.ts
├─ web/
│  └─ src/
│     └─ lib/
│        ├─ api/
│        │  ├─ admin.api.ts            # /admin/dashboard, /admin/config
│        │  ├─ analytics.api.ts        # /admin/analytics/summary
│        │  ├─ audit.api.ts            # /admin/audit
│        │  ├─ auth.api.ts             # /auth/*
│        │  ├─ bookings.api.ts         # /bookings/*
│        │  ├─ catalog.api.ts          # admin catalog master data (catalog writes)
│        │  ├─ client.ts               # fetch wrapper; envelope and error handling
│        │  ├─ endpoints.ts            # path builders
│        │  ├─ errors.ts               # typed client errors
│        │  ├─ inventory.api.ts        # /trips/{id}/seat-map
│        │  ├─ notifications.api.ts    # /users/me/notifications
│        │  ├─ payments.api.ts         # /bookings/{id}/payment, /payments
│        │  ├─ refunds.api.ts          # /admin/refunds, /admin/payments/{id}/refund
│        │  ├─ reservations.api.ts     # /holds/*
│        │  ├─ scheduling.api.ts       # trips + admin scheduling (trip writes, manifest)
│        │  ├─ search.api.ts           # /search/trips
│        │  ├─ stations.api.ts         # public GET /stations
│        │  ├─ tickets.api.ts          # /bookings/{id}/ticket, /tickets/verify
│        │  ├─ trips.api.ts            # GET /trips/{id}
│        │  ├─ types.ts                # response DTO types
│        │  └─ users.api.ts            # /users/me, /admin/users
│        └─ query/
│           ├─ query-client.ts         # TanStack Query client factory
│           └─ query-keys.ts           # cache-key factory
packages/
└─ shared/
   └─ src/
      ├─ api/
      │  ├─ api-version.ts             # API version constant
      │  ├─ endpoint-paths.ts          # shared path constants
      │  ├─ error-codes.ts             # shared error-code constants
      │  ├─ error-envelope.ts          # error envelope type
      │  └─ success-envelope.ts        # success envelope type
      ├─ constants/
      │  ├─ booking-status.ts          # booking state values
      │  ├─ roles.ts                   # role values
      │  ├─ travel-class.ts            # travel-class values
      │  └─ trip-status.ts             # trip status values
      └─ domain/
         ├─ money.ts                   # integer poisha helpers (pure)
         └─ segment.ts                 # half-open stop-range helpers (pure)
```

**Layer file convention.** Every module folder repeats the same six layer files
(`.controller`, `.repository`, `.routes`, `.service`, `.types`,
`.validation`); the folder comment gives the module purpose and §3/§6 define the
layers. A shorter tree would have hidden the uniform skeleton that this
milestone establishes.

**`docs/` is unchanged by this scaffold** except for the two API documents this
change adds (`10-api/endpoint-registry.md`, `10-api/directory-structure.md`) and
the index/progress updates recorded in §11.

---

## 3. Naming conventions

The conventions below are the ones the real file listing follows. Where the
listing deviates from a clean rule, the deviation is named in the row rather
than silently normalised.

| Artefact | Convention | Example | Rule source |
| --- | --- | --- | --- |
| Module folder | `kebab-case`; plural resource noun for collections; capability noun retained where a plural is wrong | `stations/`, `bookings/`, `reservations/`; `search/`, `inventory/`, `admin/`, `analytics/`, `audit/`, `auth/`, `cancellation/` | `AGENTS.md` §12.2; registry §3 |
| Module file prefix | singular of the folder; equal to the folder for uncountable or capability nouns | `station.*`, `booking.*`, `trip.*`; `search.*`, `inventory.*`, `admin.*` | registry §9 |
| Routes layer | `<prefix>.routes.ts` | `station.routes.ts`, `booking.routes.ts` | registry §9 |
| Controller layer | `<prefix>.controller.ts` | `booking.controller.ts` | registry §9 |
| Service layer | `<prefix>.service.ts` | `booking.service.ts` | registry §9 |
| Repository layer | `<prefix>.repository.ts` | `booking.repository.ts` | registry §9 |
| Validation layer | `<prefix>.validation.ts` | `booking.validation.ts` | registry §9 |
| Types layer | `<prefix>.types.ts` | `booking.types.ts` | registry §9 |
| Middleware | `<name>.middleware.ts` | `request-id.middleware.ts`, `csrf-origin.middleware.ts` | `AGENTS.md` §12.2 |
| Shared constants | `kebab-case` noun | `booking-status.ts`, `travel-class.ts` | `AGENTS.md` §12.2 |
| Frontend service | `<resource>.api.ts` | `bookings.api.ts`, `catalog.api.ts`, `scheduling.api.ts` | `AGENTS.md` §12.2 |
| Frontend query helper | `kebab-case` | `query-client.ts`, `query-keys.ts` | `AGENTS.md` §12.2 |
| Documentation | `kebab-case.md`; numbered area directories | `directory-structure.md`, `10-api/` | `docs/README.md` §6.1 |
| Layer folder | plural `modules/`; one folder per module | `apps/api/src/modules/stations/` | `AGENTS.md` §6.2 |

**Folder-name exceptions are real, not errors.** Six modules are not plural
resource nouns: `search`, `inventory`, `auth`, `admin`, `analytics`, `audit`,
plus the process noun `cancellation`. Their file prefixes therefore equal the
folder name (`search.search.ts`, `inventory.inventory.ts`, `admin.admin.ts`).
This is recorded as the current state; renaming them would be a separate,
owner-approved change and is not proposed here.

**Disambiguation rule — `routes` is overloaded.**

| Written as | Means | Lives at |
| --- | --- | --- |
| `modules/routes/` | **Railway routes** (tables `routes`, `route_stops`) | `apps/api/src/modules/routes/` |
| "the router" | **HTTP assembly** that mounts module routers under `/api/v1` | `apps/api/src/http/router.ts` |

A module never mounts itself. `apps/api/src/http/router.ts` is the only file that
attaches routers to paths (registry §9 rule 5).

---

## 4. Layering rule

Every request traverses the same four layers, in this order:

```text
route → controller → service → repository
```

| Layer | May do | Must not do |
| --- | --- | --- |
| **route** | Declare the module router; attach middleware; delegate to the controller | Contain business logic, parse a body, or call Prisma |
| **controller** | Parse HTTP input, invoke validation, call one service method, map the result to an envelope | Contain business rules, open transactions, or touch another module's tables |
| **service** | Own business rules, transactions, ownership checks, and cross-module calls through the owning service | Parse HTTP, read `req`/`res`, or import another module's repository |
| **repository** | Query and mutate its own module's tables through Prisma; hold reviewed raw SQL | Contain HTTP concerns or business rules, or write another module's tables |

This is `AGENTS.md` §6.3 applied to the folder shape:

- Validation happens at the boundary (`validate.middleware.ts` +
  `<prefix>.validation.ts`), before a service sees input.
- Cross-module reads and writes go through the owning module's **service
  interface**, never through its tables.
- A module must not write another module's tables. Where a flow spans modules
  (cancellation, booking, payment confirmation), the acting service calls the
  owning service inside one transaction.

**Known cross-module flows** that the rule constrains, from the registry:
`cancellation` composes `bookings`, `inventory`, `tickets`, `refunds`;
`trips` reads passenger data through `bookings` for the manifest; `analytics`
aggregates through services or a reviewed read model; `search` composes `trips`,
`inventory`, `fares`.

---

## 5. Module inventory

Twenty-one modules. This table reproduces `endpoint-registry.md` §3 and §5; it
does not re-derive ownership or contract IDs.

| Folder | Layer files | Owns tables | Mounted prefixes | Contract IDs |
| --- | --- | --- | --- | --- |
| `admin` | `admin.{…}.ts` | `config_versions` | `/admin/dashboard`, `/admin/config` | `API-ADM-01`, `API-ADM-06`, `API-ADM-07` |
| `analytics` | `analytics.{…}.ts` | none (aggregate projection) | `/admin/analytics/summary` | `API-ADM-10` |
| `audit` | `audit.{…}.ts` | `audit_logs` (append + read) | `/admin/audit` | `API-ADM-05` |
| `auth` | `auth.{…}.ts` | Better Auth tables (4); profile row via `users` service | `/auth` | `API-AUTH-01`–`04` |
| `bookings` | `booking.{…}.ts` | `bookings`, `passengers`, `booking_seats` | `/bookings`, `/admin/bookings` | `API-BKG-01`–`03`, `API-ADM-08` |
| `cancellation` | `cancellation.{…}.ts` | none (composes `bookings`, `inventory`, `tickets`, `refunds`) | `/bookings/{id}/cancel` | `API-BKG-04` |
| `coaches` | `coach.{…}.ts` | `coaches` | `/admin/trains/{id}/coaches` | `API-CAT-07` |
| `fares` | `fare.{…}.ts` | none (computation only) | — (no endpoint) | none |
| `inventory` | `inventory.{…}.ts` | `seat_allocations` (read) | `/trips/{id}/seat-map` | `API-INV-01` |
| `notifications` | `notification.{…}.ts` | `notifications` | `/users/me/notifications` | `API-USR-03`, `API-USR-04` |
| `payments` | `payment.{…}.ts` | `payments`, `payment_events` | `/bookings/{id}/payment`, `/bookings/{id}/payments`, `/webhooks/payment` | `API-PAY-01`–`03` |
| `refunds` | `refund.{…}.ts` | `refunds` | `/admin/payments/{id}/refund`, `/admin/refunds` | `API-PAY-04`, `API-ADM-09` |
| `reservations` | `reservation.{…}.ts` | `reservations`, `seat_allocations` (write) | `/holds` | `API-INV-02`–`04` |
| `routes` | `route.{…}.ts` | `routes`, `route_stops` | `/admin/routes` | `API-CAT-09`, `API-CAT-10` |
| `search` | `search.{…}.ts` | none (composes `trips`, `inventory`, `fares`) | `/search/trips` | `API-SRC-01` |
| `seats` | `seat.{…}.ts` | `seats` | `/admin/coaches/{id}/seats` | `API-CAT-08` |
| `stations` | `station.{…}.ts` | `stations` | `/stations`, `/admin/stations` | `API-CAT-01`, `API-CAT-03`, `API-CAT-04` |
| `tickets` | `ticket.{…}.ts` | `tickets` | `/bookings/{id}/ticket`, `/tickets/verify` | `API-TKT-01`, `API-TKT-02` |
| `trains` | `train.{…}.ts` | `trains` | `/admin/trains` | `API-CAT-05`, `API-CAT-06` |
| `trips` | `trip.{…}.ts` | `trips`, `trip_stops`, `trip_fares` | `/trips/{id}`, `/admin/trips` | `API-CAT-02`, `API-SCH-01`–`04` |
| `users` | `user.{…}.ts` | `user_profiles` | `/users`, `/admin/users` | `API-USR-01`, `API-USR-02`, `API-ADM-02`–`04` |

`idempotency_keys` is not in this table: it is an HTTP-middleware concern, not a
module table (registry §3).

---

## 6. File responsibility matrix

Rows are the six module layers plus the six platform folders. "Verification"
names the test family that will prove the boundary **once tests exist**; none of
these tests has been written or executed.

| Layer / folder | Responsibility | Must contain | Must never contain | Verification that will prove it later |
| --- | --- | --- | --- | --- |
| `<prefix>.routes.ts` | Declare the module router and attach middleware | Router declaration; controller wiring; role requirement | Business logic; Prisma; `app.use` mounting | A route-inventory test asserting every registered path matches the registry — planned, not run |
| `<prefix>.controller.ts` | Translate HTTP to a service call | Request parsing; validation invocation; envelope mapping | Business rules; transactions; another module's repository | `TC-API-*` integration tests for status and envelope — planned, not run |
| `<prefix>.service.ts` | Own business rules and transactions | Rule checks; ownership checks; cross-module service calls; transaction boundaries | `req`/`res`; raw SQL outside a repository; another module's tables | `TC-BKG-*`, `TC-INV-*`, `TC-PAY-*` — planned, not run |
| `<prefix>.repository.ts` | Persist and read one module's data | Prisma queries; reviewed raw SQL; unique/constraint error translation | HTTP concerns; business rules; writes to another module's tables | Integration tests against real PostgreSQL — planned, not run |
| `<prefix>.validation.ts` | Reject malformed input at the boundary | Zod schemas; unknown fields rejected (`SEC-005`); bounds | Business rules that need database state; Prisma | `TC-VAL-*` — planned, not run |
| `<prefix>.types.ts` | Describe DTOs and domain types | Pure types; discriminated unions for state | Runtime logic; I/O; framework imports | `tsc --noEmit` — no compiler or `tsconfig` yet, not run |
| `http/middleware/` | Apply cross-cutting pipeline concerns | Request id; logging; CORS; headers; body limit; auth; role; CSRF origin; idempotency; rate limit; validation; error handling | Domain rules; module imports | `TC-SEC-*`, `TC-AUTH-*` — planned, not run |
| `http/errors/` | Represent failure safely | Typed domain errors; stable error codes; safe messages | Stack traces, SQL, secrets, internal identifiers (`SEC-018`) | `TC-ERR-*` — planned, not run |
| `http/responses/` | Shape success output | `{ data, meta }` helpers; cursor encode/decode | Domain logic; database access | Contract tests against `openapi.yaml` — planned, not run |
| `config/` | Parse and validate configuration | Zod env schema; fail-fast; safe error without values | Logged secret values; hardcoded URLs | Startup config test — planned, not run |
| `db/` | Provide the database client | Prisma client singleton | Queries; domain logic; request state | Integration bootstrap test — planned, not run |
| `lib/` | Hold pure, reusable helpers | Logger redaction; money arithmetic; time zone conversion | I/O in `money.ts`/`time.ts`; module imports; secrets | `TC-MONEY-*`, `TC-TIME-*` — planned, not run |

**Concrete boundary examples.**

- `booking.validation.ts` contains the Zod schema and rejects unknown fields; it
  does **not** check whether a hold is still valid, because that needs database
  state and belongs to the service.
- `payment.service.ts` verifies signature, amount, currency, and reference; it
  does **not** call `req.headers` — the controller passes the raw body and
  headers in.
- `inventory.repository.ts` reads `seat_allocations`; it does **not** write
  them — `reservations` owns the write path.

---

## 7. API routing hierarchy

```mermaid
flowchart TD
  Client["Client<br/>browser / payment provider"] --> App["Express app<br/>apps/api/src/app.ts"]
  App --> V1["/api/v1<br/>apps/api/src/http/router.ts"]

  subgraph Identity["Identity"]
    AUTH["/auth<br/>auth.routes.ts"]
    USERS["/users · /admin/users<br/>user.routes.ts"]
    NOTIF["/users/me/notifications<br/>notification.routes.ts"]
  end

  subgraph Catalog["Catalog"]
    STATIONS["/stations · /admin/stations<br/>station.routes.ts"]
    TRAINS["/admin/trains · /admin/coaches<br/>train.routes.ts · coach.routes.ts"]
    SEATS["/admin/coaches/:id/seats<br/>seat.routes.ts"]
    ROUTES["/admin/routes<br/>route.routes.ts"]
  end

  subgraph Journey["Journey"]
    TRIPS["/trips/:id · /admin/trips<br/>trip.routes.ts"]
    SEARCH["/search/trips<br/>search.routes.ts"]
    INVENTORY["/trips/:id/seat-map<br/>inventory.routes.ts"]
  end

  subgraph Booking["Booking"]
    HOLDS["/holds<br/>reservation.routes.ts"]
    BOOKINGS["/bookings · /admin/bookings<br/>booking.routes.ts"]
    CANCEL["/bookings/:id/cancel<br/>cancellation.routes.ts"]
    TICKETS["/bookings/:id/ticket · /tickets/verify<br/>ticket.routes.ts"]
  end

  subgraph Money["Money"]
    PAYMENTS["/bookings/:id/payment · /bookings/:id/payments · /webhooks/payment<br/>payment.routes.ts"]
    REFUNDS["/admin/payments/:id/refund · /admin/refunds<br/>refund.routes.ts"]
  end

  subgraph Administration["Administration"]
    ADMIN["/admin/dashboard · /admin/config<br/>admin.routes.ts"]
    ANALYTICS["/admin/analytics/summary<br/>analytics.routes.ts"]
    AUDIT["/admin/audit<br/>audit.routes.ts"]
  end

  V1 --> AUTH
  V1 --> USERS
  V1 --> NOTIF
  V1 --> STATIONS
  V1 --> TRAINS
  V1 --> SEATS
  V1 --> ROUTES
  V1 --> TRIPS
  V1 --> SEARCH
  V1 --> INVENTORY
  V1 --> HOLDS
  V1 --> BOOKINGS
  V1 --> CANCEL
  V1 --> TICKETS
  V1 --> PAYMENTS
  V1 --> REFUNDS
  V1 --> ADMIN
  V1 --> ANALYTICS
  V1 --> AUDIT

  TRIPS -.->|"service call only, no route"| FARES["fares<br/>fare.service.ts<br/>no route registered"]
  BOOKINGS -.->|"service call only, no route"| FARES
  SEARCH -.->|"service call only, no route"| FARES
```

**Legend.**

| Mark | Meaning |
| --- | --- |
| Solid arrow | An HTTP mount in `http/router.ts` |
| Dashed arrow | An in-process service call; no HTTP route |
| `:id` | Path parameter |
| `/admin/...` | Mounted under the administrative prefix, not a separate module |

**Mount order.** `http/router.ts` is the single assembly point. It mounts the
more specific prefix before the more general one so a generic `:id` route cannot
swallow a sub-path:

1. `/trips` inventory sub-routes (`/trips/:id/seat-map`) before the trip detail
   route (`/trips/:id`).
2. `/users/me/notifications` before `/users`.
3. `/bookings/:id/*` (payment, payments, ticket, cancel) before `/bookings`.
4. `/admin/*` specific prefixes (`/admin/trains`, `/admin/coaches`,
   `/admin/trips`, `/admin/payments`, `/admin/users`, `/admin/refunds`,
   `/admin/audit`, `/admin/analytics`, `/admin/config`) before any generic
   admin handler.

This is a **stated design rule for the not-yet-written router**, not an
observation of running code.

---

## 8. Request pipeline

The middleware order is fixed here so later implementation has one target. It
describes the planned chain; no middleware is registered.

```mermaid
flowchart LR
  REQ["Incoming request"] --> RID["request-id.middleware.ts"]
  RID --> LOG["request-logger.middleware.ts"]
  LOG --> CORS["cors.middleware.ts<br/>security-headers.middleware.ts"]
  CORS --> BODY["body-limit.middleware.ts"]
  BODY --> AUTH{"authenticate.middleware.ts"}

  AUTH -->|"session"| ROLE["authorize.middleware.ts"]
  AUTH -->|"webhook: signature only, no session"| VALID["validate.middleware.ts"]
  ROLE --> VALID

  VALID --> CSRF{"csrf-origin.middleware.ts<br/>state-changing + cookie-auth only"}
  CSRF -->|"webhook: skipped"| IDEM["idempotency.middleware.ts<br/>booking + payment"]
  CSRF -->|"origin allowed"| IDEM
  IDEM --> RATE["rate-limit.middleware.ts"]
  RATE --> CTRL["controller"]
  CTRL --> SVC["service"]
  SVC --> REPO["repository"]
  REPO --> RES["success-envelope.ts<br/>{ data, meta }"]

  AUTH -.->|"401"| ERR["error-handler.middleware.ts"]
  ROLE -.->|"403"| ERR
  VALID -.->|"400"| ERR
  CSRF -.->|"403"| ERR
  RATE -.->|"429"| ERR
  SVC -.->|"domain error"| ERR
  REPO -.->|"database error"| ERR
  ERR --> ERRES["error envelope<br/>{ error }"]
```

**Webhook branch.** `POST /webhooks/payment` skips session authentication and
CSRF. It is authenticated by HMAC signature only (`API-PAY-03`, `SEC-015`) and
must never be treated as a cookie request. All other state-changing routes that
use a cookie session pass through the origin check.

**Notes.**

- Validation runs before CSRF so a malformed body is rejected without an origin
  lookup; this is a design choice, not an observed behaviour.
- Idempotency applies only to `POST /bookings` and `POST /bookings/{id}/payment`
  (`README.md` §1.6). The provider event id is used for the webhook instead.
- The error handler is the terminal sink: every failure edge ends there and
  produces the error envelope, never a stack trace (`SEC-018`).

---

## 9. Frontend-to-backend mapping

Pages come from [`../12-ui-ux/page-api-map.md`](../12-ui-ux/page-api-map.md);
service files come from the real listing under `apps/web/src/lib/api/`. All
services are placeholder files with no executable code.

| Page | Frontend service file | Endpoint(s) | Contract ID |
| --- | --- | --- | --- |
| `P-01` Home | `stations.api.ts`, `search.api.ts` | `GET /stations`; `GET /search/trips` (preview) | `API-CAT-01`, `API-SRC-01` |
| `P-02` Search results | `search.api.ts` | `GET /search/trips` | `API-SRC-01` |
| `P-03` Trip detail | `trips.api.ts`, `inventory.api.ts` | `GET /trips/{id}`; `GET /trips/{id}/seat-map` | `API-CAT-02`, `API-INV-01` |
| `P-04` Login | `auth.api.ts` | `POST /auth/login` | `API-AUTH-02` |
| `P-05` Register | `auth.api.ts` | `POST /auth/register` | `API-AUTH-01` |
| `P-06` Forgot password (deferred) | `auth.api.ts` | — (deferred, `OQ-010`) | none |
| `P-06` Seat selection | `inventory.api.ts`, `reservations.api.ts` | `GET /trips/{id}/seat-map`; `POST /holds` | `API-INV-01`, `API-INV-02` |
| `P-07` Passenger details | `reservations.api.ts` | `GET /holds/{id}` | `API-INV-03` |
| `P-08` Summary | `reservations.api.ts`, `bookings.api.ts` | `GET /holds/{id}`; `POST /bookings` | `API-INV-03`, `API-BKG-01` |
| `P-09` Payment | `payments.api.ts` | `POST /bookings/{id}/payment` | `API-PAY-01` |
| `P-10` Confirmation | `bookings.api.ts` | `GET /bookings/{id}` | `API-BKG-03` |
| `P-11` Ticket | `tickets.api.ts` | `GET /bookings/{id}/ticket` | `API-TKT-01` |
| `P-12` Dashboard | `bookings.api.ts`, `notifications.api.ts` | `GET /bookings`; `GET /users/me/notifications` | `API-BKG-02`, `API-USR-03` |
| `P-13` Booking history | `bookings.api.ts` | `GET /bookings` | `API-BKG-02` |
| `P-14` Booking detail | `bookings.api.ts` | `GET /bookings/{id}`; `POST /bookings/{id}/cancel` | `API-BKG-03`, `API-BKG-04` |
| `P-15` Profile | `users.api.ts` | `GET /users/me`; `PATCH /users/me` | `API-USR-01`, `API-USR-02` |
| `P-16` Operator dashboard | `admin.api.ts` | `GET /admin/dashboard` | `API-ADM-01` |
| `P-17` Trains | `scheduling.api.ts`, `catalog.api.ts` | `GET /trips` (**unregistered**); `POST /admin/trains`; `PATCH /admin/trains/{id}`; `POST /admin/trains/{id}/coaches`; `POST /admin/coaches/{id}/seats` | `API-CAT-05`–`08`; `GET /trips` unregistered (§8) |
| `P-18` Stations | `stations.api.ts`, `catalog.api.ts` | `GET /stations`; `POST /admin/stations`; `PATCH /admin/stations/{id}` | `API-CAT-01`, `API-CAT-03`, `API-CAT-04` |
| `P-19` Routes | `catalog.api.ts` | `POST /admin/routes`; `PATCH /admin/routes/{id}` | `API-CAT-09`, `API-CAT-10` |
| `P-20` Trips | `scheduling.api.ts` | `POST /admin/trips`; `POST /admin/trips/{id}/publish`; `PATCH /admin/trips/{id}/status`; `GET /admin/trips/{id}/manifest` | `API-SCH-01`–`04` |
| Verify (operator) | `tickets.api.ts` | `POST /tickets/verify` | `API-TKT-02` |
| `P-21` Admin dashboard | `admin.api.ts`, `analytics.api.ts` | `GET /admin/dashboard`; `GET /admin/analytics/summary` | `API-ADM-01`, `API-ADM-10` |
| `P-22` Users | `users.api.ts` | `GET /admin/users`; `PATCH /admin/users/{id}/role`; `PATCH /admin/users/{id}/status` | `API-ADM-02`–`04` |
| `P-23` Payments | `refunds.api.ts` | `GET /admin/refunds`; `POST /admin/payments/{id}/refund` | `API-ADM-09`, `API-PAY-04` |
| Audit (admin) | `audit.api.ts` | `GET /admin/audit` | `API-ADM-05` |
| Config (admin) | `admin.api.ts` | `GET /admin/config`; `PATCH /admin/config` | `API-ADM-06`, `API-ADM-07` |

**Notes.**

- `page-api-map.md` uses `P-06` for both "Forgot password" and "Seat selection".
  Both are listed here unchanged; the collision is a defect in that map, not
  fixed by this document.
- `catalog.api.ts` and `scheduling.api.ts` exist as placeholders in the real
  listing. They are not files that this document invents.
- `GET /trips` on `P-17` is the `CF-05` reserved read. It has no contract
  operation and is not registered.

---

## 10. Explicitly not present

The following are **deliberately absent** from the scaffolding and must not be
added by inference:

1. **`POST /webhooks/payment` is never called from the browser.** It is a
   provider-to-server endpoint, signature-authenticated, and not part of the
   client service layer. No `*.api.ts` file targets it.
2. **`POST /auth/forgot-password` and `POST /auth/reset-password` are
   deferred.** They are marked Deferred in `README.md` §1.8 (`OQ-010`), are not
   in the 47-operation catalogue, and have no handler. `auth.routes.ts` must not
   expose them (`CF-08`).
3. **Six LLD-only reads are unregistered:** `GET /trains`, `GET /routes`,
   `GET /trains/{id}/coaches`, `GET /coaches/{id}/seats`, `GET /trips`,
   `GET /trips/{id}/availability` (`CF-05`).
4. **The LLD-only refund and notification paths are unregistered:**
   `POST /admin/refunds`, `GET /bookings/{id}/refund`, `GET /notifications`,
   `PATCH /notifications/{id}/read` (`CF-01`–`CF-04`). The contract paths are
   `API-PAY-04`, `API-ADM-09`, `API-USR-03`, and `API-USR-04`.
5. **`fares` has no endpoint.** It has a full module skeleton and a
   `.routes.ts` file, but `fare.routes.ts` registers nothing. It is called
   in-process by `trips`, `bookings`, and `search` (registry §9 rule 6).
6. **`idempotency_keys` has no module.** It is an HTTP-middleware concern, not
   owned by a domain module.

The authoritative reserved-path list is
[`endpoint-registry.md`](endpoint-registry.md) §8; the conflict register is §7.

---

## 11. Files created and modified in this change

Counts were produced from the real listing (§2), then re-checked with
`Get-ChildItem -Recurse apps,packages -File | Measure-Object`. They are counted,
not remembered.

| Group | Count | How counted |
| --- | --- | --- |
| Module placeholders | 126 | 21 module folders × 6 layer files, enumerated in the listing |
| Platform files under `apps/api/src` (excluding `modules/`) | 26 | `app.ts` + `main.ts` + 2 config + 1 db + 2 errors + 13 middleware + 2 responses + 1 router + 3 lib |
| Shared placeholders | 11 | 5 `api/` + 4 `constants/` + 2 `domain/` |
| Frontend placeholders | 23 | 21 in `apps/web/src/lib/api/` + 2 in `apps/web/src/lib/query/` |
| API documents | 2 | `endpoint-registry.md` + `directory-structure.md` |
| Edited documents | 3 | `docs/10-api/README.md` (§11), `docs/README.md`, `docs/PROGRESS.md` |
| **Total placeholder files** | **186** | 152 API + 23 web + 11 shared |

**Arithmetic checks.**

- API: 126 + 26 = 152. ✓
- Web: 21 + 2 = 23. ✓
- All: 152 + 23 + 11 = 186. ✓

All 186 placeholder files are comment-only. None is executable.

**Created.** `docs/10-api/directory-structure.md`.

**Modified.** `docs/README.md` (index rows, repository state, structure tree),
`docs/PROGRESS.md` (§11 milestone record). `docs/10-api/README.md` §11 already
existed and is not edited beyond its current text.

**Not touched.** `AGENTS.md`, the SRS, every ADR, `openapi.yaml`,
`apps/**`, and `packages/**`.

---

## 12. Pending implementation tasks

Every item below is **not started**. No task here changes the pre-code gate.

| Group | Pending task | State |
| --- | --- | --- |
| Tooling | Create `package.json`, lockfile, `tsconfig.json`, ESLint, Prettier, Vitest/Playwright config | not started — nothing compiles or lints |
| Routing | Register `http/router.ts` in `app.ts` and mount module routers | not started — router exists as a comment only |
| Validation | Replace `<prefix>.validation.ts` placeholders with Zod schemas | not started |
| Services | Implement business rules, ownership, transactions | not started |
| Repositories | Implement Prisma access and constraint-error translation | not started |
| Migrations | Create the Prisma schema and the `btree_gist` exclusion-constraint migration | not started |
| Auth | Wire Better Auth, session verification, role checks | not started |
| Payments | Sandbox provider, webhook signature, idempotency | not started |
| Tests | Unit, integration (real PostgreSQL), end-to-end | not started — no runner exists |

---

## 13. Recommended implementation order

Dependency-ordered. The first step is an **owner action**, not an engineering
task; it is the pre-code gate in `AGENTS.md` §15.2.

1. **Owner: resolve `OQ-023`, `OQ-024`, `OQ-025` and accept or reject the 5
   proposed ADRs.** No code starts before this. This is a decision step, not an
   implementation step.
2. **Monorepo scaffold and tooling (M02).** Workspaces, strict TypeScript,
   lint/format, CI baseline, lockfile.
3. **Prisma schema and exclusion-constraint migration.** `btree_gist`,
   `int4range`, partial predicate on active allocations; test on real
   PostgreSQL.
4. **Authentication.** Better Auth, session verification, role and ownership
   checks.
5. **Catalog.** Stations, trains, coaches, seats, railway routes.
6. **Trips and search.** Trip publication, trip detail, journey search.
7. **Inventory and holds.** Segment seat map, hold creation, expiry, sweeper.
8. **Bookings.** Hold-to-booking transaction, passengers, PNR, fare snapshot.
9. **Payments and webhooks.** Sandbox intent, signature verification,
   idempotent events, reconciliation.
10. **Tickets and refunds.** Ticket rendering, verification, refund recording.
11. **Admin, analytics, and audit.** Dashboard, configuration, read projection,
    append-only audit.
12. **Tests.** Concurrency, integration against real PostgreSQL, and end-to-end
    passenger and operator flows.

Steps 2–12 are engineering work and remain blocked until step 1 completes.

---

## 14. Open questions for the owner

These are the conflict items from `endpoint-registry.md` §7 that need an owner
or architect decision. This document does not decide any of them.

| ID | Question | Blocks |
| --- | --- | --- |
| `CF-02` | Is there a per-booking refund read, or only the `/admin/refunds` queue? | `refunds` routing |
| `CF-05` | Are the six LLD-only reads in v1? `P-17` already depends on `GET /trips`. | `trains`, `routes`, `coaches`, `seats`, `trips`, `inventory` routing |
| `CF-07` | Does `GET /trips/{id}` belong to `trips` or `search`? The `CAT` prefix disagrees. | `trips`, `search` ownership |
| `CF-08` | Confirm forgot/reset password stay deferred (`OQ-010`). | `auth` router surface |
| `CF-11` | Is there a `trip_seat_inventory`-style snapshot table? The data dictionary has none. | schema, `trips` ownership |
| `CF-12` | Which ADR numbering scheme is canonical, `ADR-001`–`014` or `ADR-0001`–`0012`? | every citation, including this document |

**Fare-model ADR gap.** No fare-model ADR exists. `AGENTS.md` §19 lists it as
`ADR-006`, but `docs/07-architecture/adr/README.md` uses `ADR-0006` for
frontend/backend separation. Until a fare-model ADR is written, `fares` has no
approved rule set and `trips`, `bookings`, and `search` must not assume one
(`CF-12`, registry §3).
