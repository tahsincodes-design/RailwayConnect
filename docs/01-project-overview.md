# RailConnect Project Overview

- **Status:** Approved baseline; pending decisions are marked `OQ-###`
- **Last updated:** 2026-12-06
- **Owner:** Project owner
- **Related:** [`02-software-requirements-specification.md`](02-software-requirements-specification.md), [`03-user-roles-and-permissions.md`](03-user-roles-and-permissions.md), [`04-use-cases-and-user-stories.md`](04-use-cases-and-user-stories.md), [`05-mvp-scope.md`](05-mvp-scope.md)

> **Simulation notice:** RailConnect is an independent educational and portfolio
> project. It is not affiliated with Bangladesh Railway or any government
> transport authority. It does not sell official railway tickets. All schedules,
> fares, quotas, cancellation rules, and refund rules are simulated product rules,
> not official Bangladesh Railway regulations.

---

## 1. Purpose

This document explains why RailConnect exists, who it serves, what it includes,
and how success is judged. It is the shared context for the requirements,
architecture, design, testing, and delivery documents.

## 2. Background

Railway travel is important to many passengers in Bangladesh, but a realistic
booking workflow is difficult to demonstrate in a student project. Real systems
must handle many stations, dated trips, segment-based seat availability,
concurrent reservations, temporary holds, payment callbacks, cancellations, and
role-based operations.

RailConnect simulates that workflow with synthetic data. It is designed to show
correct engineering behaviour rather than to reproduce an official railway
service.

## 3. Problem statement

Simple booking demos often treat a train as a single inventory pool and ignore
the difficult parts of the domain. RailConnect must address:

- Passengers need clear journey search, schedules, fares, and segment-specific
  availability.
- A seat may be reused on non-overlapping segments of the same trip, but never
  on overlapping segments.
- Concurrent passengers may attempt to reserve the same seat at the same time.
- Seats must be held temporarily and released automatically after expiry.
- Payments may arrive late, out of order, or more than once.
- Passengers must never access another passenger's bookings, tickets, or payment
  records.
- Operators need controlled schedule and inventory tools.
- Administrators need user, role, policy, audit, and reconciliation controls.
- The project must remain legally and ethically clear as a simulation.

## 4. Vision

> RailConnect will be a trustworthy simulated railway booking platform that makes
> journey discovery, segment-aware seat reservation, sandbox payment, and digital
> ticketing clear and verifiable, while demonstrating production-grade security,
> accessibility, and concurrency correctness.

## 5. Objectives

| ID | Objective | Proposed success measure |
| --- | --- | --- |
| `OBJ-001` | Deliver an end-to-end passenger booking flow | Search → hold → booking → sandbox payment → confirmed ticket works in one Playwright flow |
| `OBJ-002` | Implement segment-aware availability | Adjacent segments may reuse a seat; overlapping segments may not |
| `OBJ-003` | Prevent double allocation under concurrency | A concurrent reservation test produces exactly one winner for the same seat and segment |
| `OBJ-004` | Handle holds and payment failures safely | Expired holds release seats; late and duplicate payments are reconciled without double booking |
| `OBJ-005` | Enforce role-based access and ownership | Every protected endpoint has authorization and cross-owner tests |
| `OBJ-006` | Provide operator and administrator control | Operators manage trips and inventory; administrators manage roles, policies, and audit |
| `OBJ-007` | Deliver an accessible, responsive interface | WCAG 2.2 AA checklist completed for critical flows |
| `OBJ-008` | Produce maintainable, documented software | Strict TypeScript, lint, tests, ADRs, and requirement traceability |
| `OBJ-009` | Keep the simulation legally and ethically clear | Disclaimer visible; no official branding or real payment processing |

Performance and concurrency targets are defined in
[`02-software-requirements-specification.md`](02-software-requirements-specification.md#4-non-functional-requirements)
and require approval where marked as proposed.

## 6. Scope

**Product:** responsive web application for passengers, railway operators, and
administrators.

**Market:** Bangladesh-focused simulation.

**Currency:** BDT, stored as integer poisha (`1 BDT = 100 poisha`).

**Timezone:** `Asia/Dhaka` for service dates and display; UTC for stored instants.

**Language:** English for MVP; Bengali deferred.

**Railway model:** multiple stations, ordered routes, scheduled trips, coaches,
assigned seats, segment-based availability, simulated fares, and simulated
cancellation policies.

**Payments:** internal sandbox only. No live payment credentials, no real card
data, and no real money movement.

**Ticketing:** digital ticket with a signed verification token and printable
view. PDF generation is pending a dependency decision (`OQ-012`).

**Data:** synthetic seed data only.

## 7. In-scope and out-of-scope features

### 7.1 In scope

- Public journey search and schedule browsing.
- Passenger registration, login, logout, and profile management.
- Segment-aware seat availability and seat map.
- Time-limited seat holds with automatic expiry.
- Booking creation, passenger details, PNR generation, and fare snapshot.
- Sandbox payment initiation, webhook verification, idempotency, and reconciliation.
- Digital ticket generation, viewing, printing, and operator verification.
- Passenger booking management and simulated cancellation/refund.
- Operator management of stations, trains, routes, coaches, seats, trips, and inventory.
- Administrator management of users, roles, fares, policies, audit, and payment review.
- Role-specific dashboards.
- Accessibility, security, audit, and documentation requirements.

### 7.2 Out of scope for the MVP

| Excluded item | Reason |
| --- | --- |
| Real ticket sales or Bangladesh Railway integration | Legal and ethical boundary |
| Live payment processing or real card data | Security and approval boundary |
| Real passenger data | Privacy |
| Native mobile applications | Web-first scope |
| SMS or production email notifications | Provider not selected (`OQ-010`) |
| Multi-currency and multi-language | Deferred |
| Gender-based quotas, waitlists, and tatkal-style quotas | Unverified policy; complexity |
| Booking modification and partial cancellation | Deferred |
| Offline ticket verification | Deferred |
| Advanced analytics and revenue reporting | Deferred |
| Microservices, Redis, queues, Kubernetes | Not justified for MVP |

## 8. Stakeholders

| Stakeholder | Interest | Influence |
| --- | --- | --- |
| Project owner / student developer | Deliver a credible portfolio project | High |
| Academic supervisor or evaluator | Requirements quality, correctness, documentation | High |
| Passengers | Search, book, pay, and manage trips | High |
| Railway operator (simulated) | Manage schedules, trips, and inventory | Medium |
| Administrator | Govern users, roles, policies, and audit | High |
| QA and security reviewer | Verify correctness, security, accessibility | Medium |
| Future maintainers | Understand decisions and extend safely | Medium |
| Vercel, Render, Neon | Hosting and database dependencies | Low |
| Sandbox payment component | Simulated payment outcomes | Medium |
| Bangladesh Railway | Not affiliated; no operational involvement | None |

## 9. Target users

**Passengers**

- Students travelling between home and university.
- Workers and business travellers who value schedule reliability.
- Families booking multiple seats together.
- Elderly and first-time digital users who need clear guidance.
- Passengers with accessibility needs who require keyboard and screen-reader support.
- Mobile-first users on constrained connections.

**Railway operators**

- Operations staff who publish trips, monitor occupancy, and verify tickets.
- Staff who need simple, auditable tools rather than a complex enterprise system.

**Administrators**

- Platform owners who manage accounts, roles, fares, policies, payment exceptions,
  and audit records.

## 10. User personas

| Persona | Profile | Goals | Pains | Needs |
| --- | --- | --- | --- | --- |
| **Nusrat, 22** | University student, Dhaka–Chattogram, mobile-only, price-sensitive | Find a cheap morning train and book quickly | Unclear availability, slow pages, confusing seat maps | Fast search, clear fares, mobile layout, simple payment |
| **Rahim, 45** | Small business owner, frequent traveller | Reliable schedule and a preferred seat | Last-minute seat loss, unclear booking status | Accurate trip details, seat choice, PNR, ticket access |
| **Ayesha, 34** | Parent booking for a family | Reserve adjacent seats and understand cancellation rules | Multiple passenger forms, unclear refunds | Family seat selection, clear policy, accessible flow |
| **Karim, 38** | Railway operator | Publish trips and monitor occupancy | Manual spreadsheets, accidental schedule changes | Trip creation, inventory overview, manifest, audit |
| **Farhana, 31** | Platform administrator | Control roles and resolve payment exceptions | Weak audit trail, unclear ownership | User management, role controls, audit, reconciliation |

Personas are illustrative and use synthetic details. They do not represent real
individuals.

## 11. Success metrics

These are proposed targets for the MVP and require approval where marked.

| ID | Metric | Target |
| --- | --- | --- |
| `MET-001` | Critical end-to-end flows passing | 100% of MVP critical flows |
| `MET-002` | Double allocations in concurrency tests | 0 |
| `MET-003` | Protected endpoints with authorization tests | 100% |
| `MET-004` | Cross-owner access attempts blocked | 100% |
| `MET-005` | Payment replay producing duplicate tickets | 0 |
| `MET-006` | WCAG 2.2 AA checklist for critical flows | Complete |
| `MET-007` | Search response time at target load | P95 ≤ 1.5 s |
| `MET-008` | Booking/hold response time excluding sandbox | P95 ≤ 2.0 s |

## 12. Glossary

| Term | Meaning |
| --- | --- |
| **Station** | A physical boarding or destination point |
| **Route** | An ordered set of stations served by a train |
| **Route stop** | One station's position and timing within a route |
| **Train** | A reusable service definition: number, name, operator, coaches, route |
| **Trip** | A train scheduled on a specific service date with its own inventory |
| **Coach** | A carriage within a train, with a class and layout |
| **Seat** | A physical seat position within a coach |
| **Segment** | The journey between a boarding stop and a destination stop on one trip |
| **Fare** | The server-calculated price for a segment, class, and passenger category |
| **Seat hold** | A temporary, expiring claim on seats for a segment |
| **Seat allocation** | A held or confirmed occupancy of a seat over a stop range |
| **Booking** | The commercial record linking passenger, trip, segment, seats, fare, and payment |
| **PNR** | The unique, human-readable booking reference shown to the passenger |
| **Payment event** | An idempotent record of a sandbox callback or status change |
| **Ticket** | The passenger-facing digital document derived from a confirmed booking |

## 13. Related documents

- [`02-software-requirements-specification.md`](02-software-requirements-specification.md)
- [`03-user-roles-and-permissions.md`](03-user-roles-and-permissions.md)
- [`04-use-cases-and-user-stories.md`](04-use-cases-and-user-stories.md)
- [`05-mvp-scope.md`](05-mvp-scope.md)
- [`../AGENTS.md`](../AGENTS.md)
