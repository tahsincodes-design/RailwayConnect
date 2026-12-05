# Architecture Decision Records

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Owner:** Project owner
- **Related:** [`../HLD.md`](../HLD.md), [`../LLD.md`](../LLD.md), [`../../17-pre-code-review/decision-register.md`](../../17-pre-code-review/decision-register.md)

> ADRs are immutable once **Accepted**. To change a decision, add a new ADR that
> supersedes the old one; never rewrite an accepted decision (`AGENTS.md` §15).

---

## 1. Status legend

| Status | Meaning |
| --- | --- |
| **Accepted** | Approved and binding. Already fixed by `AGENTS.md` or explicitly approved |
| **Proposed** | Recommended, awaiting owner approval. Not binding |
| **Superseded** | Replaced by a later ADR |
| **Rejected** | Considered and not adopted |

---

## 2. Register

| ADR | Title | Status | Related decision |
| --- | --- | --- | --- |
| [ADR-0001](ADR-0001-modular-monolith.md) | Modular monolith over microservices | Accepted | `AGENTS.md` §6.1 |
| [ADR-0002](ADR-0002-postgresql.md) | PostgreSQL as the only datastore | Accepted | `AGENTS.md` §11 |
| [ADR-0003](ADR-0003-prisma.md) | Prisma as ORM and migration tool | Accepted | `AGENTS.md` §11 |
| [ADR-0004](ADR-0004-rest-api.md) | REST API under `/api/v1` | Accepted | `AGENTS.md` §10 |
| [ADR-0005](ADR-0005-better-auth.md) | Better Auth as the single auth authority | Proposed | `OQ-010`, `RISK-004` |
| [ADR-0006](ADR-0006-frontend-backend-separation.md) | Separate frontend and backend deployments | Accepted | `AGENTS.md` §5, §6 |
| [ADR-0007](ADR-0007-transaction-strategy.md) | Transaction and isolation strategy | Proposed | `OQ-024`, `OQ-025` |
| [ADR-0008](ADR-0008-seat-inventory.md) | Seat inventory representation | Proposed | `OQ-024` |
| [ADR-0009](ADR-0009-segment-reservation.md) | Route segment reservation with exclusion constraint | Proposed | `AGENTS.md` §8.2 |
| [ADR-0010](ADR-0010-payment-verification.md) | Sandbox payment verification and idempotency | Proposed | `OQ-011` |
| [ADR-0011](ADR-0011-redis-criteria.md) | Redis adoption criteria | Accepted | `AGENTS.md` §19 ADR-013 |
| [ADR-0012](ADR-0012-deployment.md) | Deployment architecture | Accepted | `AGENTS.md` §3 |

---

## 3. Required sections

Every ADR contains: Decision ID, title, status, context, alternatives
considered, decision, rationale, consequences, and trade-offs.

---

## 4. Superseding

To supersede: create `ADR-NNNN-<title>.md` with `Status: Accepted`, state
`Supersedes: ADR-XXXX` in the header, and update the old ADR's status to
`Superseded` **without** altering its decision text.
