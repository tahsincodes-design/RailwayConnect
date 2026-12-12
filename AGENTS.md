# AGENTS.md

Authoritative engineering guide for **RailConnect** (working title).

This file applies to every human contributor and every AI agent working in this
repository. Read it before inspecting, planning, or changing anything. When a
request conflicts with this document, stop and ask for clarification instead of
guessing.

- **Last updated:** 2026-12-12
- **Current milestone:** 01 - Project instructions and documentation foundation
- **Repository state:** documentation only; no application code, dependencies, or database yet

---

## 1. How to use this document

### 1.1 Reading order

Before any task:

1. Read this file.
2. Read `docs/README.md` and the documents relevant to the task.
3. Inspect the existing repository and current milestone scope.
4. Identify affected modules, files, dependencies, risks, and edge cases.
5. Present a short implementation plan.
6. Wait for approval when the task changes architecture, adds dependencies, or
   is a major implementation.

### 1.2 Precedence

When sources disagree, use this order:

1. Explicit approval from the project owner for the current task.
2. This file (`AGENTS.md`).
3. Approved documents under `docs/`, including accepted ADRs.
4. Existing code and conventions.
5. General best practice.

If two authoritative sources conflict, stop and raise the conflict. Do not
silently choose one.

### 1.3 Change control

This file is a controlled document. Update it only when a rule genuinely
changes, and explain the change in the task report. Architectural decisions
must be recorded as ADRs under `docs/adr/` before implementation.

---

## 2. Project overview

RailConnect is a full-stack railway ticket booking web application for the
Bangladesh market. It is an independent educational and portfolio project that
simulates a railway reservation system.

Passengers will be able to:

- Search train journeys and view schedules.
- Compare routes, fares, and availability.
- Select seats for a specific journey segment.
- Hold seats temporarily and create a booking.
- Complete a simulated or sandbox payment.
- Download a digital ticket.
- View and manage their own bookings.

### 2.1 Legal and ethical disclaimer

RailConnect is **not affiliated with Bangladesh Railway** or any government
transport authority. It must never claim to sell official railway tickets.
Every public-facing surface must make the simulated nature of the product clear.
Do not use official logos, trademarks, or branding without written permission.

### 2.2 Non-goals

The following are out of scope unless explicitly approved:

- Real ticket sales or integration with a real railway reservation system.
- Real payment processing, live payment credentials, or storing card data.
- Production passenger data.
- Native mobile applications.
- Microservices, event streaming platforms, or Kubernetes.
- Redis or another cache/queue before a documented need and approval.
- Premature optimization, speculative abstractions, or unused features.
- Final visual identity before design approval.

---

## 3. Locked technology stack

The stack below is agreed. **Do not substitute, add, or remove a technology
without explicit approval.** Version numbers must be verified against official
documentation at installation time; never invent a version.

| Layer | Technology | Notes |
| --- | --- | --- |
| Frontend | Next.js (App Router) | React Server Components by default; client components only when needed |
| Frontend language | TypeScript | Strict mode |
| Styling | Tailwind CSS | Design tokens; mobile-first |
| UI components | shadcn/ui | Accessible primitives, owned in-repo |
| Icons | Lucide React | Consistent icon set |
| Client data | TanStack Query | Server-state caching and mutations |
| Forms | React Hook Form | With Zod resolvers |
| Validation | Zod | Shared request/response schemas where practical |
| Backend | Node.js + Express.js + TypeScript | REST API, modular monolith |
| Database | PostgreSQL | Neon in deployed environments |
| ORM | Prisma | Migrations committed to version control |
| Cache/queue | Redis | **Only when justified and approved**; not part of the baseline |
| Authentication | Better Auth | Email/password first; RBAC in our domain layer |
| Unit/integration tests | Vitest | Backend and shared logic |
| API integration tests | Supertest | Exercise Express routes against a real test database |
| End-to-end tests | Playwright | Critical passenger and admin flows |
| Frontend deployment | Vercel | |
| Backend deployment | Render | |
| Database deployment | Neon | PostgreSQL |

### 3.1 Version policy

- Use current, stable, mutually compatible releases.
- Verify official documentation and peer-dependency requirements before adding
  or upgrading a package.
- Pin exact versions in the lockfile and commit the lockfile.
- Use an active Node.js LTS release; record the required version in the
  scaffolded project.
- Do not use canary, nightly, release-candidate, or deprecated packages unless
  explicitly approved.
- Do not copy version numbers from blog posts, memory, or generated snippets
  without verification.

### 3.2 Dependency policy

- Add a dependency only when it removes meaningful complexity or risk.
- Prefer the platform, the standard library, and existing dependencies.
- Justify every new runtime dependency in the task report: purpose,
  alternatives considered, maintenance status, license, and security posture.
- Do not add a dependency for a few lines of straightforward code.
- Remove unused dependencies promptly.
- Never add a package that phones home, collects telemetry by default, or
  requires production credentials for local development.

---

## 4. Roles and access model

| Role | Purpose | Key permissions |
| --- | --- | --- |
| `PASSENGER` | Public customer | Search, book, pay, view and manage own bookings |
| `OPERATOR` | Operational staff | Manage schedules, trips, trains, seat inventory, and operational views within assigned scope |
| `ADMIN` | Platform administration | User and role management, system configuration, audit access, full oversight |

Rules:

- Public registration creates **passenger accounts only**.
- A role supplied by the client is never trusted. Roles are read from the
  database on the server for every authorization decision.
- Privileged accounts are created only through an authorized administrative
  process, such as a controlled seed command or an existing administrator.
- Role changes and other privileged actions are audited.
- Authorization is deny-by-default. Every protected endpoint checks both
  authentication and the specific permission required.
- Object-level authorization is mandatory: a passenger may access only their
  own bookings, tickets, and payment records.

---

## 5. Proposed repository layout

The layout below is **proposed and requires approval** before scaffolding. It is
recorded now so documentation and imports have a target. No application folders
exist yet.

```text
railconnect/
├─ apps/
│  ├─ web/                  # Next.js App Router frontend
│  └─ api/                  # Express REST API
├─ packages/
│  └─ shared/               # Shared Zod schemas, DTO types, constants, pure domain helpers
├─ docs/                    # Project documentation and ADRs
├─ .gitignore
├─ AGENTS.md
└─ README.md                # Added when the scaffold exists
```

Environment files live with the application that reads them:

- `apps/api/.env` — local API configuration and secrets. Ignored by Git.
- `apps/api/.env.example` — empty placeholders and comments only.
- `apps/web/.env` — local public web configuration. Ignored by Git.
- `apps/web/.env.example` — empty placeholders and comments only.

Do not add a root `.env` or root `.env.example`; each app owns its own files.

Guidelines:

- `packages/shared` contains only code that is genuinely shared and free of
  runtime-specific dependencies. It must not become a dumping ground.
- Frontend and backend must not import each other's source directly.
- Database access belongs to the API. The frontend never talks to PostgreSQL
  directly.
- Avoid adding a `packages/config` layer until repeated configuration proves it
  necessary.

If a different repository strategy is approved, update this section and record
an ADR.

---

## 6. Architecture

### 6.1 Style

RailConnect is a **modular monolith**:

- One deployable API with clear internal module boundaries.
- One frontend application.
- Modules communicate through explicit service interfaces, not by reaching into
  each other's tables.
- Keep boundaries pragmatic. Do not introduce queues, event buses, or separate
  services without a demonstrated need.

### 6.2 Modules

| Module | Responsibility |
| --- | --- |
| `auth` | Registration, login, sessions, password reset, role checks |
| `users` | Passenger profiles and account lifecycle |
| `catalog` | Stations, trains, routes, route stops, coaches, seats |
| `scheduling` | Scheduled trips, service dates, timetables, exceptions |
| `inventory` | Segment availability, seat holds, allocations, expiry |
| `bookings` | Booking lifecycle, passengers, PNRs, fare snapshots |
| `payments` | Sandbox payment intents, webhooks, idempotency, reconciliation |
| `tickets` | Digital ticket rendering and download |
| `admin` | Operator and administrator workflows |
| `audit` | Append-only audit records for privileged actions |

### 6.3 Layering and dependency rules

Within the API, use a thin, practical layering:

```text
route / controller  ->  validation  ->  service / use case  ->  data access
```

- Routes parse HTTP, apply middleware, and delegate. No business logic.
- Validation happens at the boundary with Zod. Reject unknown fields.
- Services own business rules, transactions, and authorization decisions that
  depend on domain state.
- Data access uses Prisma. Raw SQL is allowed only for constraints or queries
  Prisma cannot express, and requires review and tests.
- Cross-module calls go through the owning module's service interface.
- A module must not write directly to another module's tables.
- Avoid generic repository abstractions unless they remove real duplication.
- Dependencies point inward toward domain rules, not outward toward frameworks.

### 6.4 Runtime boundaries

- The API is stateless apart from the database and, if approved, Redis.
- Sessions and authorization are verified on the server for every protected
  request.
- The frontend may cache data but is never a source of truth for price, role,
  ownership, availability, or payment status.
- Long-running work such as hold expiry must not depend on a frontend request.

### 6.5 Background work

Time-based rules (hold expiry, reconciliation, cleanup) require a reliable
server-side mechanism. The exact approach is an open decision:

- A scheduled job on Render, or
- A small worker process, or
- Lazy expiry inside booking transactions plus a periodic sweeper.

Whatever is chosen, correctness must not rely on a user visiting a page. Redis
or a job framework requires approval.

---

## 7. Domain language

Use these terms consistently in code, API contracts, tests, and documentation.

| Term | Meaning |
| --- | --- |
| **Station** | A physical boarding or destination point |
| **Route** | An ordered set of stations served by a train |
| **Route stop** | One station's position and timing within a route |
| **Train** | A service definition: name, number, operator, coaches, and route |
| **Trip** | A train scheduled on a specific service date with its own inventory and status |
| **Coach** | A carriage within a train, with a class and layout |
| **Seat** | A physical seat position within a coach |
| **Segment** | The journey between a boarding stop and a destination stop on one trip |
| **Fare** | The server-calculated price for a segment, class, and passenger category |
| **Seat hold** | A temporary, expiring claim on one or more seats for a segment |
| **Seat allocation** | A confirmed or held occupancy of a seat over a stop range |
| **Booking** | The commercial record linking a passenger, trip, segment, seats, fare, and payment |
| **PNR** | The unique, human-readable booking reference shown to the passenger |
| **Payment** | A sandbox payment attempt and its verified provider state |
| **Payment event** | An idempotent record of a provider callback or status change |
| **Ticket** | The passenger-facing digital document derived from a confirmed booking |

### 7.1 Train versus trip

A **train** is reusable master data. A **trip** is one dated run of that train.
Availability, fares, and seat occupancy belong to the trip, never to the train
alone. Two trips of the same train on different dates have independent
inventory.

### 7.2 Segment-based availability

Availability is not a single number per trip. A seat is available for a
specific boarding-to-destination interval. The same seat may be sold to
different passengers on non-overlapping segments of the same trip, subject to
operational policy.

Example with stop sequence `1..6` and half-open intervals `[origin, destination)`:

- `A -> D` is `[1, 4)`.
- `B -> E` is `[2, 5)`.
- These overlap and cannot use the same seat.
- `A -> B` is `[1, 2)` and `B -> C` is `[2, 3)`.
- These do not overlap and may use the same seat if policy allows immediate
  reuse.

A turnaround or cleaning buffer, if required, is an additional business rule,
not an implementation detail.

---

## 8. Business rules

Rules are numbered for traceability. Detailed versions belong in
`docs/03-business-rules.md`; this section is the engineering baseline.

| ID | Rule |
| --- | --- |
| BR-001 | Trains and scheduled trips are distinct entities. Inventory and bookings always reference a trip. |
| BR-002 | A route has ordered stops with a stable sequence. Segment validity is based on stop order, not station name alone. |
| BR-003 | A valid segment has `originStopSequence < destinationStopSequence` on the same trip. |
| BR-004 | A seat must never be allocated to overlapping segments of the same trip. Overlap means `existing.originStopSequence < requested.destinationStopSequence && requested.originStopSequence < existing.destinationStopSequence` on half-open stop ranges. |
| BR-005 | Overlap prevention is enforced by the database, not only by application checks. Application checks are for user experience; constraints are the final arbiter. |
| BR-006 | Booking and hold creation use atomic database transactions. Partial seat assignments are never persisted. |
| BR-007 | Seats are held for a configurable, server-controlled period. Holds expire automatically and cannot be extended by the client. |
| BR-008 | An expired hold releases its seats. Expired-but-unswept records must not block new inventory; the chosen design must handle this explicitly. |
| BR-009 | A booking is confirmed only after the backend verifies payment success, amount, currency, and booking reference. |
| BR-010 | Duplicate payment events are processed idempotently. Replaying an event must not create a second booking, a second charge, or a second ticket. |
| BR-011 | A payment that arrives after hold expiry is never used to silently overwrite another booking. It is reconciled: rebook only if inventory is still available, otherwise refund or flag for review. |
| BR-012 | PNRs are generated on the server, unique, non-sequential, and contain no personal data. The internal booking ID is separate. |
| BR-013 | All money is stored and calculated in integer minor units. For BDT, the minor unit is poisha (`1 BDT = 100 poisha`). Floating-point money is forbidden. |
| BR-014 | The server computes fares. Client-supplied prices, discounts, totals, roles, ownership, and payment status are ignored. |
| BR-015 | The fare snapshot at confirmation is stored on the booking and does not change retroactively. |
| BR-016 | Passengers can access only their own bookings, tickets, and payments. Operators and administrators access only what their role permits. |
| BR-017 | Booking status changes follow an explicit state machine. Invalid transitions are rejected and audited where privileged. |
| BR-018 | Confirmed bookings are not hard-deleted. Cancellation changes status and preserves an audit trail. |
| BR-019 | Timestamps are stored in UTC and displayed in `Asia/Dhaka`. Trip service dates and stop times are modelled explicitly to handle overnight journeys. |
| BR-020 | Limits such as maximum seats per booking, hold duration, cancellation windows, and refund policy are configuration values, not hardcoded UI assumptions. |
| BR-021 | All privileged actions are auditable: actor, action, target, timestamp, and outcome, without storing secrets. |
| BR-022 | Test and development environments use synthetic data only. Real passenger data is never used. |

### 8.1 Booking lifecycle

The following states are provisional until the booking ADR is accepted:

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT
    PENDING_PAYMENT --> CONFIRMED: payment verified
    PENDING_PAYMENT --> EXPIRED: hold expires
    PENDING_PAYMENT --> CANCELLED: passenger cancels
    CONFIRMED --> CANCELLED: cancellation policy allows
    CONFIRMED --> COMPLETED: journey completed
    EXPIRED --> PAYMENT_REVIEW: late payment received
    PAYMENT_REVIEW --> REFUNDED: sandbox refund completed
    PAYMENT_REVIEW --> CONFIRMED: rebooked, inventory available
```

Rules for the state machine:

- Only the server may transition a booking.
- Transitions are validated inside a transaction.
- A transition that loses a race returns a conflict, never a partial success.
- Every payment-related transition is traceable to a stored payment event.

### 8.2 Seat overlap enforcement

The preferred database-level mechanism is a PostgreSQL exclusion constraint over
`(trip_id, seat_id, stop-range)` using `btree_gist` and an `int4range` with
half-open bounds. Illustrative SQL, to be reviewed and adapted in the schema ADR:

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

`seat_allocations.status` is an allocation state (`HELD`, `CONFIRMED`,
`RELEASED`), not the booking state shown in section 8.1. Keep the two state
machines separate and document their relationship.

Important caveats:

- Prisma cannot express exclusion constraints in `schema.prisma`; use a
  reviewed raw SQL migration and document it.
- Confirm extension availability on Neon before committing to this design.
- A partial predicate on status alone does not exclude stale, expired rows.
  Hold creation must expire or release stale holds in the same transaction, and
  a periodic sweeper must clean up. The exact approach is an ADR.
- If the product later supports coach-level quotas instead of assigned seats,
  this model must be redesigned. Do not mix the two silently.
- Concurrency tests against a real PostgreSQL instance are mandatory. Do not
  simulate this rule only with mocks.

### 8.3 Holds and expiry

- A hold records the trip, seats, segment, owner, creation time, and expiry.
- Expiry is based on server time, never client time.
- The client may display a countdown but cannot extend or revive a hold.
- Payment confirmation must re-check hold validity and inventory atomically.
- If the hold expired before payment confirmation, follow BR-011.
- Expiry cleanup must be observable and testable.

### 8.4 Payments and idempotency

- Use a sandbox or mock payment provider only. Never use live keys.
- The backend verifies payment status directly with the provider or a verified
  webhook. A frontend success redirect is not proof of payment.
- Verify webhook signatures, timestamp tolerance, amount, currency, and booking
  reference before changing state.
- Store provider event IDs with a unique constraint. Insert the event and
  process it in one transaction, or use an equivalent compare-and-set pattern.
- A duplicate event returns the previously recorded outcome.
- An event for an unknown booking is rejected and logged without leaking data.
- Amount mismatches, currency mismatches, and overpayments are never accepted
  silently.
- Never store PAN, CVV, full card numbers, or provider secret keys.

### 8.5 Money and time

- Store amounts as integers in poisha, with an explicit currency code (`BDT`).
- Format for display only at the edge.
- Reject negative or zero fares unless a documented rule allows them.
- Store instants as `timestamptz` in UTC.
- Store a trip's local service date separately from absolute instants.
- Use `Asia/Dhaka` for display and operational cutoffs. Bangladesh has no
  daylight saving time, but do not hardcode offsets; use the IANA zone.
- Do not add a date library until the need and choice are approved.

---

## 9. Security requirements

These are mandatory. Security is reviewed at every milestone, not added at the
end.

| ID | Requirement |
| --- | --- |
| SEC-001 | Never hardcode credentials, API keys, tokens, or secrets in source, tests, fixtures, or documentation. |
| SEC-002 | Secrets live only in environment variables or the deployment platform's secret store. |
| SEC-003 | Never print, log, paste, or disclose real environment variable values. Report only whether a variable is present. |
| SEC-004 | Never commit `.env` files. Keep `.env.example` with empty placeholders and explanatory comments. |
| SEC-005 | Validate every request body, query, and route parameter with a strict schema. Reject unknown fields. |
| SEC-006 | Authenticate and authorize on the backend for every protected operation. Never rely on hidden UI. |
| SEC-007 | Enforce object-level ownership. Return `404` rather than confirming the existence of another user's resource when appropriate. |
| SEC-008 | Read roles and permissions from trusted server-side state. Never accept a role from the client. |
| SEC-009 | Configure CORS with an explicit allowlist. Never use `*` together with credentials. |
| SEC-010 | Apply rate limiting to authentication, registration, booking, payment, and other abuse-prone endpoints. |
| SEC-011 | Use secure session cookies: `HttpOnly`, `Secure` in production, and an appropriate `SameSite` policy. Support revocation. |
| SEC-012 | Protect cookie-authenticated state-changing requests against CSRF using the framework's supported mechanism or a strict origin check. |
| SEC-013 | Use Better Auth's supported password hashing and session handling. Never implement custom cryptography. |
| SEC-014 | Never store real card data. Use only sandbox payment flows and hosted or tokenized sandbox interfaces. |
| SEC-015 | Verify webhook signatures and enforce idempotency before processing payment events. |
| SEC-016 | Use parameterized queries through Prisma. Raw SQL requires review, justification, and tests. |
| SEC-017 | Apply security headers (for example, Helmet on Express and an appropriate CSP on the frontend) once the scaffold exists. |
| SEC-018 | Do not leak stack traces, SQL errors, internal identifiers, or secrets in API responses. |
| SEC-019 | Redact `Authorization`, `Cookie`, `Set-Cookie`, passwords, tokens, and payment data from logs. Do not log unnecessary personal data. |
| SEC-020 | Collect the minimum passenger data required. Do not collect national ID, passport, or card data unless a documented requirement and approval exist. |
| SEC-021 | Use least-privilege database credentials. Separate migration credentials from runtime credentials where practical. |
| SEC-022 | Audit privileged and security-relevant actions with an append-only record. |
| SEC-023 | Prevent open redirects. Validate return URLs against an allowlist. |
| SEC-024 | Keep dependencies minimal and reviewed. Run available audits and address actionable findings. |
| SEC-025 | Never point development, tests, or demos at a production database. Never use real payment services without explicit approval. |
| SEC-026 | Treat all external input, including webhook payloads and third-party responses, as untrusted. |

---

## 10. API conventions

### 10.1 General

- Base path: `/api/v1`.
- JSON request and response bodies; UTF-8.
- `camelCase` for JSON fields; `snake_case` for database identifiers.
- ISO 8601 UTC instants in transport (for example,
  `2026-12-06T18:30:00.000Z`).
- Return only the data the caller needs. Never return password hashes, session
  tokens, internal secrets, or another passenger's data.
- Every response carries a request ID for correlation.
- The API is the source of truth for availability, fare, ownership, role, and
  payment status.

### 10.2 Response shapes

Single resource:

```json
{
  "data": {
    "id": "..."
  }
}
```

Collection:

```json
{
  "data": [],
  "meta": {
    "nextCursor": null
  }
}
```

Error:

```json
{
  "error": {
    "code": "SEAT_UNAVAILABLE",
    "message": "The selected seat is no longer available for this journey segment.",
    "requestId": "..."
  }
}
```

- `message` is safe for display and contains no internal details.
- `details` may carry field-level validation information, never secrets.
- Error codes are stable, documented, and machine-readable.

### 10.3 Status codes

| Code | Use |
| --- | --- |
| `200` | Successful read or update |
| `201` | Resource created |
| `204` | Successful operation with no body |
| `400` | Malformed request or schema validation failure |
| `401` | Missing or invalid authentication |
| `403` | Authenticated but not permitted |
| `404` | Not found, or intentionally hidden from this caller |
| `409` | Conflict: seat taken, duplicate, invalid state transition, idempotency mismatch |
| `422` | Well-formed request that violates a business rule and is not a conflict |
| `429` | Rate limit exceeded |
| `500` | Unexpected server error |
| `503` | Dependency unavailable |

### 10.4 Pagination, filtering, and sorting

- Prefer cursor-based pagination for bookings and other growing collections.
- Cap `limit` server-side.
- Allowlist sort fields and filters. Never pass arbitrary field names to the ORM.
- Search endpoints must validate and bound input length.

### 10.5 Idempotency

- `POST /bookings` and payment initiation require an `Idempotency-Key` header.
- Store the key, a request fingerprint, and the resulting response.
- A replay with the same key and same request returns the original outcome.
- A replay with the same key and a different request returns `409`.
- Payment webhooks use the provider event ID as the idempotency key.
- Define a retention window and document it.

### 10.6 Versioning and documentation

- Breaking changes require a new API version or an approved migration plan.
- The OpenAPI specification will live at `docs/06-api-specification.md` or a
  dedicated `docs/api/openapi.yaml` once approved.
- API documentation must match implemented behavior. Do not document endpoints
  that do not exist.

---

## 11. Database conventions

- PostgreSQL is the only primary datastore.
- Prisma is the ORM and migration tool. Migrations are committed.
- Use `prisma migrate dev` locally and `prisma migrate deploy` in deployed
  environments. Never use `prisma db push` against a shared or production
  database.
- Prisma models use `PascalCase` singular names. Map tables to `snake_case`
  plural names with `@@map`, and columns to `snake_case` with `@map`.
- Primary keys are UUIDs unless an ADR chooses otherwise. PNRs are separate,
  human-facing references.
- Use `timestamptz` for instants. Include `createdAt` and `updatedAt` on
  mutable records.
- Use database enums or constrained values for statuses. Avoid magic strings.
- Foreign keys are explicit. Use restrictive deletes for financial and booking
  records; do not cascade-delete bookings, payments, or audit records.
- Add indexes for foreign keys and known access paths, including trip and
  service date, trip and seat, booking PNR, and payment event uniqueness.
- Enforce invariants in the database where possible: uniqueness, checks,
  foreign keys, and exclusion constraints.
- Use `CHECK` constraints for non-negative money and valid stop ordering where
  practical.
- Store money as integer minor units plus a currency code. Never use `Float`.
- Soft delete only where a real requirement exists. Prefer explicit statuses for
  bookings and payments.
- Do not store derived values that can drift unless they are intentional
  snapshots with a documented reason.
- Seed data must be synthetic, deterministic, and safe to run repeatedly.
- Test databases are isolated and disposable. Never run destructive commands
  against a shared database.
- Redis is not part of the schema and is not introduced without approval.

---

## 12. Coding standards

### 12.1 TypeScript

- `strict: true` is mandatory.
- Avoid `any`. Use `unknown` and narrow it.
- Avoid non-null assertions unless the invariant is proven and documented.
- Prefer `type` for unions and DTOs; use `interface` for extensible object
  contracts. Be consistent within a module.
- Validate external data at the boundary; do not cast it into trusted types.
- Use discriminated unions for state machines and result types.
- Handle all promise rejections. Do not leave floating promises.
- Prefer immutable data and pure functions for domain rules.
- Keep functions small enough to test and name clearly.
- Comments explain **why**, not what the code obviously does.
- No dead code, commented-out code, or unused exports.

### 12.2 Naming

| Kind | Convention | Example |
| --- | --- | --- |
| Files (general) | `kebab-case` | `seat-availability.service.ts` |
| React component files | `kebab-case`, `PascalCase` export | `booking-summary.tsx` exports `BookingSummary` |
| Framework files | Required names | `page.tsx`, `layout.tsx`, `route.ts` |
| Types and interfaces | `PascalCase` | `BookingSummary` |
| Variables and functions | `camelCase` | `calculateFare` |
| Constants | `UPPER_SNAKE_CASE` | `MAX_SEATS_PER_BOOKING` |
| Database tables | `snake_case` plural | `seat_allocations` |
| Database columns | `snake_case` | `origin_stop_sequence` |
| API JSON fields | `camelCase` | `originStopSequence` |
| Env variables | `UPPER_SNAKE_CASE` | `DATABASE_URL` |

### 12.3 Frontend

- Default to Server Components. Add `"use client"` only for interactivity,
  browser APIs, or client-side state.
- Use TanStack Query for client-side server state. Do not duplicate it in a
  global store.
- Use React Hook Form with Zod for non-trivial forms.
- Keep business rules out of components. Components render state and dispatch
  intent.
- Build accessible interfaces: semantic HTML, labels, keyboard support, visible
  focus, sufficient contrast, and announced errors.
- Use shadcn/ui primitives and Tailwind tokens rather than one-off styles.
- Provide meaningful loading, empty, success, and error states.
- No unnecessary animation. Respect `prefers-reduced-motion`.
- Do not finalize colors, typography, or branding before design approval.
- Do not expose secrets through `NEXT_PUBLIC_*`. Only non-sensitive values may
  use that prefix.

### 12.4 Backend

- Keep route handlers thin. Put use cases in services.
- Validate input before it reaches business logic.
- Use a central error handler and typed domain errors.
- Use transactions for multi-step state changes.
- Handle unique-constraint and serialization failures explicitly; retry only
  when safe and bounded.
- Do not swallow errors. Convert them to safe responses and log the cause
  without secrets.
- Use structured logging with request IDs. Do not use `console.log` for
  application logging once a logger is established.
- Apply Helmet, CORS, rate limiting, and body-size limits at the app boundary.
- Do not trust headers such as `X-Forwarded-For` unless the proxy is configured
  and trusted.
- Use UTC internally.

### 12.5 Shared code

- Share schemas, DTO types, constants, and pure domain helpers only.
- Never share server-only secrets, database clients, or Node-specific modules
  with the browser bundle.
- Keep the shared package framework-agnostic.

---

## 13. Testing

### 13.1 Test levels

- **Unit (Vitest):** pure domain rules, fare calculation, segment overlap,
  state transitions, PNR formatting, validation schemas.
- **Integration (Vitest + Supertest):** Express routes against a real disposable
  PostgreSQL database, including auth, authorization, transactions, and
  constraint behavior.
- **End-to-end (Playwright):** critical passenger flows and key operator/admin
  flows in a running application.

### 13.2 Mandatory coverage for critical behavior

At minimum, tests must cover:

- Overlapping and adjacent segment allocation on the same seat.
- Concurrent booking attempts for the same seat and segment.
- Hold expiry and release.
- Payment confirmation after expiry.
- Duplicate payment webhook delivery.
- Amount and currency mismatch.
- Server-side fare calculation ignoring client prices.
- PNR uniqueness and collision handling.
- Passenger cannot read or modify another passenger's booking.
- Role escalation attempts are rejected.
- Public registration cannot create privileged accounts.
- Input validation rejects unknown or malformed fields.
- Rate limiting on abuse-prone endpoints.

### 13.3 Rules

- Concurrency and constraint behavior must be tested against real PostgreSQL,
  not mocked.
- Tests must be deterministic. Control time with fake timers where appropriate.
- Each test creates or cleans its own data. Do not depend on test order.
- Never point tests at a shared or production database.
- Never use real payment credentials or real payment services.
- Do not chase coverage percentages. Cover risk and critical paths.
- Fix flaky tests. If unavoidable, quarantine with a tracked issue; never ignore
  failures silently.
- A test is not "passing" unless it was actually executed in this environment.
  Report exact commands and results.

### 13.4 Planned commands

These commands do not exist yet and must not be claimed as run:

```text
npm run lint
npm run typecheck
npm run test
npm run test:integration
npm run test:e2e
```

The real commands will be defined during scaffolding and documented here.

---

## 14. Git and collaboration

- Use Conventional Commits: `feat:`, `fix:`, `docs:`, `test:`, `refactor:`,
  `chore:`, `build:`, `ci:`.
- Branch names: `feat/...`, `fix/...`, `docs/...`, `chore/...`.
- Keep commits focused and reviewable.
- Commit lockfiles.
- Never commit `.env` files, secrets, credentials, generated build output, or
  dependency folders.
- Do not rewrite shared history or force-push without approval.
- Do not commit, push, open a pull request, or deploy without explicit approval.
- Ask before destructive commands such as `git reset --hard`, history rewrites,
  database resets, `DROP`, bulk deletes, or removing a worktree with local
  changes.
- Preserve unrelated user work. Investigate unfamiliar changes before editing or
  deleting them.

---

## 15. Documentation

Documentation lives in `docs/`. `docs/README.md` is the index and defines the
planned structure.

Rules:

- Documentation is part of the definition of done, not an afterthought.
- Update the relevant document in the same task as the code change.
- Record significant architectural decisions as ADRs before or with
  implementation.
- ADRs are immutable once accepted. Supersede them with a new ADR rather than
  rewriting history.
- Use Mermaid for diagrams where practical.
- Keep business rule IDs (`BR-###`), security rule IDs (`SEC-###`), and ADR
  numbers (`ADR-####`) stable.
- Do not duplicate rules across documents. Link to the canonical source.
- Mark documents with status and last-updated date.
- Do not document planned behavior as if it already exists.

Required documentation set:

- Project overview
- Software Requirements Specification
- Business rules
- System architecture
- Architecture Decision Records
- Database design
- API specification
- User flows
- Design system
- Security plan
- Testing plan
- Development roadmap
- Deployment plan
- Development progress

### 15.1 Delivered documentation map

The set above is delivered under `docs/` in the following layout. It was added
when the pre-code engineering milestone completed; no existing rule changed.

```text
docs/
├─ 01-project-overview.md
├─ 02-software-requirements-specification.md
├─ 03-user-roles-and-permissions.md
├─ 04-use-cases-and-user-stories.md
├─ 05-mvp-scope.md
├─ 06-discovery/
├─ 07-architecture/          # HLD, LLD, adr/ADR-0001…ADR-0012
├─ 08-diagrams/              # architecture, uml, data-flow, flowcharts,
│                            # sequence, state-machines, deployment
├─ 09-database/              # model, seat-inventory, data-dictionary
├─ 10-api/                   # contract prose and openapi.yaml
├─ 11-algorithms/
├─ 12-ui-ux/                 # design system, wireframes, page-api map
├─ 13-security/              # plan, threat model, checklist
├─ 14-testing/               # strategy, test cases, traceability matrix
├─ 15-infrastructure/
├─ 16-project-management/    # roadmap, backlog
├─ 17-pre-code-review/       # gap analysis, decisions, checklist, readiness
├─ PROGRESS.md
└─ README.md
```

Business rules remain in `02-software-requirements-specification.md` §5. A
dedicated rules document is proposed but not created, because moving rule IDs is
a controlled change (`OQ-021`, `OQ-023`).

### 15.2 Pre-code approval gate

Application implementation does not begin until the owner has:

1. Resolved `OQ-023` (rule-ID reconciliation) and approved the corresponding
   update to this file.
2. Accepted or rejected the proposed ADRs listed in
   `docs/07-architecture/adr/README.md`.
3. Accepted `OQ-024` (concurrency control) and `OQ-025` (hold and payment
   atomicity), because they define correctness for the two riskiest operations.
4. Confirmed the milestone numbering in `OQ-022`.

Status, evidence, and the current verdict are recorded in
`docs/17-pre-code-review/readiness-report.md`. That report is the authoritative
gate record; this section only states the condition.

---

## 16. Environment and configuration

- All configuration comes from environment variables. No hardcoded URLs,
  credentials, or environment-specific behavior.
- Each application owns its environment files: `apps/api/.env` and
  `apps/web/.env`. Do not add root-level environment files.
- Each app's `.env.example` contains empty placeholders and comments only.
- Real `.env` files are local and ignored by Git.
- Validate the environment at startup with Zod and fail fast with a safe error
  that does not print secret values.
- Use separate values for development, test, and deployed environments.
- `NEXT_PUBLIC_*` is reserved for non-sensitive values that are safe to ship to
  the browser.
- Never expose database URLs, auth secrets, webhook secrets, or provider keys to
  the frontend.

Provisional variable names (final names are confirmed during scaffolding):

| Variable | Scope | Secret |
| --- | --- | --- |
| `NODE_ENV` | API, web | No |
| `APP_NAME` | API, web | No |
| `APP_BASE_URL` | API | No |
| `WEB_ORIGIN` | API | No |
| `NEXT_PUBLIC_AUTH_URL` | Web | No |
| `NEXT_PUBLIC_API_URL` | Web | No |
| `NEXT_PUBLIC_API_BASE_URL` | Web | No |
| `API_PORT` | API | No |
| `CORS_ALLOWED_ORIGINS` | API | No |
| `DATABASE_URL` | API | Yes |
| `DIRECT_URL` | API, migrations | Yes |
| `BETTER_AUTH_SECRET` | API | Yes |
| `BETTER_AUTH_URL` | API | No |
| `BETTER_AUTH_TRUSTED_ORIGINS` | API | No |
| `SEAT_HOLD_DURATION_MINUTES` | API | No |
| `MAX_SEATS_PER_BOOKING` | API | No |
| `PAYMENT_PROVIDER` | API | No |
| `PAYMENT_SANDBOX_API_KEY` | API | Yes |
| `PAYMENT_WEBHOOK_SECRET` | API | Yes |
| `REDIS_URL` | API | Yes; unused until approved |

---

## 17. Definition of done

A task is complete only when all applicable items are true:

- The approved scope is implemented; unrelated files are untouched.
- TypeScript strict checks pass.
- Lint passes.
- Relevant unit, integration, and end-to-end tests pass and were actually run.
- New business rules and edge cases are tested.
- Authorization, ownership, validation, and secret handling were reviewed.
- No secrets, real passenger data, or live payment credentials were introduced.
- Error, loading, empty, and success states are handled for UI work.
- Accessibility was considered and checked for UI work.
- Database changes include a reviewed migration and rollback/forward-fix plan.
- Documentation and ADRs are updated.
- The task report lists commands run, actual results, files changed, decisions,
  limitations, and the recommended next milestone.
- No commit, push, or deployment was performed without approval.

---

## 18. Roadmap and current status

The roadmap is proposed and may change with approval.

| Milestone | Scope | Status |
| --- | --- | --- |
| M01 | Project instructions, documentation foundation, `.gitignore` | Complete (2026-12-06) |
| M02 | Monorepo scaffold, tooling, strict TypeScript, lint/format, CI baseline | Not started |
| M03 | Documentation baseline: SRS, business rules, architecture, ERD, API spec, ADRs | Not started |
| M04 | Authentication, sessions, RBAC, passenger registration | Not started |
| M05 | Domain schema and synthetic seed: stations, trains, routes, trips, coaches, seats | Not started |
| M06 | Journey search and schedule browsing | Not started |
| M07 | Segment availability and time-limited seat holds | Not started |
| M08 | Booking creation, PNR generation, passenger details | Not started |
| M09 | Sandbox payments, webhook verification, idempotency, expiry reconciliation | Not started |
| M10 | Digital ticket, booking management, cancellation flow | Not started |
| M11 | Operator and administrator workflows | Not started |
| M12 | Security hardening, accessibility, performance, end-to-end coverage | Not started |
| M13 | Deployment to Vercel, Render, and Neon; operational runbook | Not started |

Do not start the next milestone automatically. Recommend it and stop.

---

## 19. Open architectural decisions

These decisions require approval and an ADR before the relevant implementation.
Defaults below are leanings, not decisions.

| ID | Decision | Blocks | Lean |
| --- | --- | --- | --- |
| ADR-001 | Repository strategy: npm workspaces monorepo versus separate repositories; package manager choice | M02 | Single repository with npm workspaces |
| ADR-002 | Where Better Auth runs and how the Express API verifies sessions | M04 | One auth authority with server-side verification; avoid split sessions |
| ADR-003 | Seat inventory model: assigned seats versus coach quotas; exclusion-constraint design and stale-hold handling | M05, M07 | Assigned seats with a PostgreSQL exclusion constraint |
| ADR-004 | Hold duration, maximum seats per booking, and expiry job mechanism | M07 | Configurable hold with lazy expiry plus a scheduled sweeper |
| ADR-005 | Sandbox payment provider or internal mock, and webhook simulation strategy | M09 | Internal sandbox with signed, replayable events |
| ADR-006 | Fare model: flat, distance-based, class-based, or rule table; passenger categories | M05, M08 | Simple rule table with server-side calculation |
| ADR-007 | Cancellation, refund, and no-show policy | M10 | Explicit status transitions with sandbox refunds |
| ADR-008 | Test database strategy: local PostgreSQL, container, or Neon branch | M02, M03 | Disposable local PostgreSQL with isolated test databases |
| ADR-009 | Identifier strategy and PNR format | M05, M08 | UUID primary keys; random non-sequential PNR |
| ADR-010 | Deployment topology, cross-origin cookies, CORS, and CSRF strategy | M13 | Explicit allowlists; secure cookies; strict origin checks |
| ADR-011 | Localization: English only initially versus English and Bengali | M06 | English first, structure ready for Bengali |
| ADR-012 | Logging and observability approach | M02, M12 | Structured JSON logs with request IDs; no third-party telemetry by default |
| ADR-013 | Whether Redis is justified for rate limiting, sessions, or jobs | Deferred | Do not introduce until a measured need exists |
| ADR-014 | Data retention and account deletion policy | M04, M12 | Minimal retention for synthetic demo data; documented deletion behavior |

---

## 20. Instructions for AI agents

Follow this operating procedure for every task.

### 20.1 Before changing files

1. Read `AGENTS.md`, `docs/README.md`, and the documents relevant to the task.
2. Inspect the repository state and current milestone.
3. State the scope, affected files, dependencies, risks, and edge cases.
4. Present a plan. Ask for approval for architectural changes, new
   dependencies, destructive actions, or major implementations.
5. Do not expand scope because something "would be nice."

### 20.2 While working

- Implement only the approved task.
- Do not modify unrelated files.
- Do not delete or rewrite existing functionality without approval.
- Do not add dependencies or change the stack without approval.
- Do not invent package versions, APIs, configuration keys, or test results.
- Verify official documentation before introducing or upgrading a dependency.
- Do not print, echo, or inspect real environment variable values. Checking
  whether a variable is defined is acceptable; printing its value is not.
- Do not run destructive database, Git, or filesystem commands without
  approval.
- Do not commit, push, open a pull request, or deploy without approval.
- Keep secrets out of source, logs, tests, screenshots, and reports.
- Use synthetic data only.

### 20.3 After working

1. Run the relevant lint, type-check, and tests that actually exist.
2. Report the exact commands executed and their actual results.
3. Never claim a test passed unless it was executed successfully in this
   environment.
4. List created and modified files.
5. Explain important implementation decisions and trade-offs.
6. Report known limitations, unresolved issues, and follow-up work.
7. Update relevant documentation and ADRs.
8. Recommend the next milestone without starting it.
9. Stop when the approved scope is complete.

### 20.4 When uncertain

Ask. Specifically, ask when:

- A requirement is ambiguous or contradictory.
- A change would alter architecture, data model, security posture, or stack.
- A dependency or version is not verified.
- A destructive operation seems necessary.
- Existing work looks uncommitted or unrelated.
- A test cannot be run.
- A secret or real credential appears to be required.

Do not guess and do not hide uncertainty.

---

## 21. Project status note

Milestone 01 establishes instructions and documentation only. There is no
Next.js application, Express server, Prisma schema, database, dependency
installation, or feature implementation yet. Any command or file that implies
otherwise is planned, not existing.

The next milestone must be approved before work begins.

---

## 22. Specialized multi-agent environment

Development is coordinated by specialized OpenCode agents instead of a single
general-purpose agent. The configuration is additive: it does not change any rule
in this document, the stack, the requirements, or an approved ADR.

### 22.1 Location and registration

- Agent definitions: `.opencode/agents/**/*.md` (Markdown frontmatter plus prompt).
- Project configuration: `opencode.jsonc` (`default_agent`, global permissions).
- Agent IDs are derived from the file path, for example
  `development/reservation-engineer`.
- Full inventory, permission matrix, and workflows:
  `docs/18-multi-agent/README.md`.

### 22.2 Agents

| Category | Agents |
| --- | --- |
| Primary | `orchestrator` (default), `planner` (read-only) |
| Architecture | `architecture/system-architect`, `architecture/requirements-analyst`, `architecture/api-architect` |
| Development | `development/frontend-engineer`, `backend-engineer`, `database-engineer`, `authentication-engineer`, `railway-domain-engineer`, `reservation-engineer`, `payment-engineer`, `integration-engineer` |
| Design | `design/ui-ux-designer`, `design/design-system-engineer`, `design/accessibility-specialist` |
| Quality | `quality/security-engineer`, `quality/test-engineer`, `quality/code-reviewer`, `quality/debugging-engineer`, `quality/performance-engineer` |
| Operations | `operations/devops-engineer`, `operations/documentation-engineer`, `operations/project-manager` |

### 22.3 Rules that the configuration enforces

1. **Least privilege.** Every agent starts from `edit * → deny` and receives only
   the paths it owns. Reviewers, analysts, and planners cannot edit at all.
2. **No delegation loops.** Only the Orchestrator may launch subagents;
   `experimental.subagent_depth` is `1`.
3. **No automatic release actions.** `git push`, `git commit`, history rewrites,
   `npm publish`, deployment commands, and destructive database commands are denied
   in `opencode.jsonc`.
4. **Shell is opt-in.** Commands ask by default; only read-only inspection and
   verification commands are pre-approved.
5. **One writer per file per round.** Parallelism is limited to disjoint file sets.
6. **Read-only review.** `security-engineer`, `code-reviewer`,
   `accessibility-specialist`, `performance-engineer`, and `requirements-analyst`
   propose remediation and never apply it.
7. **Evidence over assertion.** No agent may report a test, render, or measurement
   that did not run.

### 22.4 Precedence

When an agent's prompt and this document disagree, this document wins. When this
document and an owner instruction disagree, the owner decides. The pre-code gate in
§15.2 and `docs/17-pre-code-review/readiness-report.md` still applies to every
agent, including the Orchestrator.
