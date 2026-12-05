# Decision Register

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Owner:** Project owner
- **Related:** [`gap-analysis.md`](gap-analysis.md), [`../07-architecture/adr/README.md`](../07-architecture/adr/README.md)

> Every entry below is **unresolved unless marked Accepted**. Recommended
> options are engineering recommendations, not approved policy. The project
> owner decides. "Blocks development" means the affected milestone cannot start
> without a decision; it does not block unrelated work.

---

## 1. How to read this register

| Column | Meaning |
| --- | --- |
| **ID** | Stable identifier. `OQ-###` continues the existing sequence from SRS §11.4 |
| **Importance** | Critical / High / Medium / Low |
| **Recommended** | The engineering recommendation, with rationale |
| **Alternatives** | Viable options considered |
| **Blocks** | The milestone that cannot proceed without this decision, or `No` |
| **Status** | Pending / Accepted / Superseded |

---

## 2. Product and business decisions

| ID | Decision | Importance | Recommended | Alternatives | Blocks | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `OQ-001` | Seat hold duration | High | 10 minutes, server-controlled | 5 / 15 / 20 minutes | M07 | Pending |
| `OQ-002` | Maximum seats per booking | High | 6 | 4 / 8 / unlimited | M07 | Pending |
| `OQ-003` | Booking horizon and sales cutoff | High | 60 days ahead; sales stop 30 min before departure | 30/90 days; 15/60 min cutoff | M06 | Pending |
| `OQ-004` | Cancellation cutoff | High | No cancellation within 2 hours of departure | 1 / 4 / 6 hours | M10 | Pending |
| `OQ-005` | Refund tiers | High | 100% over 24 h; 50% from 2–24 h; 0% under 2 h; 100% for operator cancellation | Flat 100%; flat 0%; tiered differently | M10 | Pending |
| `OQ-006` | Fare model | High | Distance-based per km and class, with a minimum fare; no taxes or fees | Flat per segment; class-only; rule table | M05, M08 | Pending |
| `OQ-007` | Passenger categories | Medium | Adult and child; child 50%; infants without a seat deferred | Adult only; adult/child/senior | M05, M08 | Pending |
| `OQ-008` | Passenger data fields | High | Name, age or DOB, passenger type, optional contact; no gender, NID, passport | Add gender; add NID | M05 | Pending |
| `OQ-009` | PNR format | Medium | 6–8 characters, Crockford Base32, random, unique | 10-digit numeric; UUID prefix | M08 | Pending |
| `OQ-015` | Gender-based seat quotas | Medium | None in MVP | Separate coach sections | M07 | Pending |
| `OQ-016` | Operator scope | Medium | Global operator scope in MVP; route-level later | Route-scoped from day one | M11 | Pending |
| `OQ-017` | Can administrators book as passengers | Medium | No; use a separate passenger account | Allow dual role | M04 | Pending |
| `OQ-018` | Data retention and account deletion | Medium | Define before any production-like use; synthetic data only in MVP | Immediate purge; indefinite retention | M12 | Pending |
| `OQ-019` | Audit retention | Low | Retain for the demo lifecycle; define export later | Fixed 90-day window | No | Pending |

## 3. Authentication and access decisions

| ID | Decision | Importance | Recommended | Alternatives | Blocks | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `OQ-010` | Email verification and password reset | High | Defer both until an email provider is approved; document the limitation | Approve a provider now; disable reset entirely | M04 | Pending |
| `OQ-013` | Password policy | Medium | Minimum 12 characters, maximum 128, no forced composition rules | 8-character minimum with composition | M04 | Pending |
| `OQ-014` | MFA and Google OAuth | Low | Out of MVP | MFA from day one | No | Pending |
| `OQ-023` | Canonical rule-ID reconciliation (`C-2`) | **Critical** | Keep `AGENTS.md` `BR-001`–`BR-022` as canonical and add an explicit `BR-<AREA>-### → BR-0##` and `NFR-SECURITY-### → SEC-###` mapping; create `06-business-rules/` and correct the `AGENTS.md` §8 pointer | Renumber the 65 area rules to `BR-023+`; or keep two registries with a mapping table | M03 | Pending |
| `OQ-029` | Initial administrator bootstrap | High | A documented one-off seed command requiring an environment-supplied password; never a hardcoded credential and never public registration | Manual SQL insert; invite flow | M04 | Pending |

## 4. Architecture and data decisions

| ID | Decision | Importance | Recommended | Alternatives | Blocks | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `OQ-011` | Payment sandbox | High | Internal mock provider emitting signed, replayable events; no external service | Stripe test mode; other sandbox | M09 | Pending |
| `OQ-020` | Test database strategy | High | Disposable local PostgreSQL with isolated per-run databases | Neon branch per run; container per run | M02, M03 | Pending |
| `OQ-024` | Concurrency control for seat allocation | **Critical** | PostgreSQL exclusion constraint as the final authority, plus `SERIALIZABLE`-equivalent row locking (`SELECT … FOR UPDATE`) on the target allocation rows inside a single transaction, with bounded retry on `40001`/`40P01` | Optimistic versioning; advisory locks; Redis locks | M07 | Pending |
| `OQ-025` | Hold-to-booking and payment-to-confirmation atomicity | **Critical** | Single conditional `UPDATE … WHERE status='HELD' AND expires_at > now()` returning the affected row count; commit only when exactly one row is updated | Pessimistic lock then update; serializable transaction | M07, M09 | Pending |
| `OQ-026` | Notification delivery | Medium | Out of MVP; in-app notification records only, no outbound email/SMS | Email provider now; SMS gateway | No | Pending |
| `OQ-027` | Ticket verification token format | Medium | HMAC-SHA256 over a compact payload with a versioned key ID; token identifies the ticket, never grants access | Signed JWT; UUID lookup only | M10 | Pending |
| `OQ-028` | Backup, RPO, and RTO | Medium | Neon automated backups; RPO ≤ 24 h, RTO ≤ 8 h for the demo environment | Daily dump to object storage | M13 | Pending |

## 5. Delivery and operations decisions

| ID | Decision | Importance | Recommended | Alternatives | Blocks | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `OQ-012` | Ticket format | Medium | Printable HTML with a signed token; PDF deferred | PDF via a library | M10 | Pending |
| `OQ-021` | Documentation numbering | Medium | Adopt the numbered directory structure in `docs/README.md`; `PROGRESS.md` stays at the root of `docs/` as the single progress record | Renumber `PROGRESS.md` to `16-progress.md` | No | Pending |
| `OQ-022` | Milestone numbering | High | Re-baseline the roadmap: requirements = M02, pre-code engineering = M03, scaffold = M04, and renumber the remainder; update `AGENTS.md` §18 in the same approved change | Keep `AGENTS.md` numbering and relabel this work | M04 | Pending |
| `OQ-030` | Error tracking and observability vendor | Low | Structured JSON logs plus provider-native logs; no third-party APM in MVP | Sentry free tier | No | Pending |
| `OQ-031` | Hosting cost ceiling | Low | Zero-cost tiers only (Vercel Hobby, Render free, Neon free) | Paid tier for always-on API | No | Pending |

---

## 6. Decisions already fixed by `AGENTS.md`

These are **not** open. They are listed so the register is complete and so no
future document silently reopens them.

| Topic | Decision | Source |
| --- | --- | --- |
| Architecture style | Modular monolith, one API, one frontend | `AGENTS.md` §6.1 |
| Database | PostgreSQL only | `AGENTS.md` §11 |
| ORM | Prisma, migrations committed, no `db push` on shared databases | `AGENTS.md` §11 |
| Frontend | Next.js App Router, Server Components by default | `AGENTS.md` §3, §12.3 |
| API style | REST under `/api/v1` | `AGENTS.md` §10.1 |
| Authentication | Better Auth, email/password first | `AGENTS.md` §3 |
| Cache/queue | Redis only when justified and approved | `AGENTS.md` §3, §19 ADR-013 |
| Money | Integer minor units (poisha), currency `BDT` | `AGENTS.md` §8.5 |
| Time | UTC storage, `Asia/Dhaka` display | `AGENTS.md` §8.5 |
| Seat model | Assigned seats, segment-based availability | `AGENTS.md` §7.2 |
| Overlap authority | PostgreSQL exclusion constraint | `AGENTS.md` §8.2 |
| Hosting | Vercel + Render + Neon | `AGENTS.md` §3 |

---

## 7. Decision summary

| Importance | Count | Blocks development |
| --- | --- | --- |
| Critical | 3 | `OQ-023`, `OQ-024`, `OQ-025` |
| High | 13 | `OQ-001`, `OQ-002`, `OQ-003`, `OQ-004`, `OQ-005`, `OQ-006`, `OQ-008`, `OQ-010`, `OQ-011`, `OQ-020`, `OQ-022`, `OQ-029`, and `H-4` security scope |
| Medium | 13 | Non-blocking individually; several block specific milestones |
| Low | 4 | No |

**Three decisions block the architecture baseline itself**: the rule-ID
reconciliation, the concurrency strategy, and the confirmation atomicity. These
are documented as proposed designs in `07-architecture/` and `09-database/` so
that review can proceed, but they are **not approved**.
