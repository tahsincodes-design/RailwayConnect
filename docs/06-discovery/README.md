# Discovery and Feasibility

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Owner:** Project owner
- **Phase:** A — Project discovery and feasibility
- **Related:** [`../01-project-overview.md`](../01-project-overview.md), [`../17-pre-code-review/decision-register.md`](../17-pre-code-review/decision-register.md)

> **Evidence policy.** This document separates three kinds of statement:
> **Verified** (checkable in this repository), **Reasoned** (an engineering
> judgement with its basis stated), and **Unverified** (believed but not
> confirmed against an external source). Nothing in the *Unverified* category
> may be presented as fact in product copy or in a portfolio write-up.

---

## 1. Vision, mission, and problem statement

These are established in [`01-project-overview.md`](../01-project-overview.md)
§3–§5 and are not duplicated here.

| Element | Canonical location |
| --- | --- |
| Problem statement | Overview §3 |
| Vision | Overview §4 |
| Objectives (`OBJ-001`–`OBJ-009`) | Overview §5 |
| Success metrics (`MET-001`–`MET-008`) | Overview §11 |
| Stakeholders | Overview §8 |
| Target users and personas | Overview §9–§10 |

**Mission (new, one sentence):** demonstrate that a small team can build a
railway reservation system whose seat-allocation invariant is enforced by the
database and proven under concurrency, rather than asserted by the UI.

---

## 2. Business objectives

| ID | Objective | Measure | Type |
| --- | --- | --- | --- |
| `BO-001` | Prove segment-based inventory correctness | Zero overlapping active allocations under a concurrency test | Engineering |
| `BO-002` | Prove payment integrity | Zero duplicate tickets or charges on webhook replay | Engineering |
| `BO-003` | Demonstrate secure multi-role access | 100% of protected endpoints covered by authorization tests | Engineering |
| `BO-004` | Produce a credible portfolio artefact | A reviewer can run the system locally from the README | Portfolio |
| `BO-005` | Keep the simulation legally unambiguous | Disclaimer on every public surface; no official branding | Legal |
| `BO-006` | Stay within zero-cost hosting | Deployed on free tiers only | Economic |

---

## 3. Technical feasibility

**Verdict: feasible.** Each risky capability has a known, documented mechanism.

| Capability | Feasibility | Basis | Residual risk |
| --- | --- | --- | --- |
| Segment-based seat allocation | High | PostgreSQL `EXCLUDE USING gist` with `btree_gist` and `int4range` — a standard, documented feature | Extension availability on Neon must be confirmed (`AGENTS.md` §8.2 caveat) |
| Concurrency safety | High | Exclusion constraint plus row locking inside one transaction | Requires a real PostgreSQL instance to prove (`RISK-001`) |
| Sandbox payments | High | Internal mock; no external dependency | None |
| Better Auth with Express | Medium | Better Auth is designed around framework integration; the Express path needs a spike | `RISK-004` |
| Digital ticket verification | High | HMAC-signed compact token, no external service | Key management must be defined (`OQ-027`) |
| Search performance | Medium | B-tree indexes on trip and stop sequence; dataset is small | Targets are unbenchmarked (`RISK-015`) |
| Deployment on free tiers | Medium | Vercel, Render, Neon all offer free tiers | Cold starts; availability target is not falsifiable (`RISK-007`) |

**Unverified:** the exact current Better Auth integration surface for Express.
This must be confirmed against official documentation before M04, per
`AGENTS.md` §3.1. No version numbers are asserted anywhere in this repository.

---

## 4. Economic feasibility

| Item | Assumption | Basis |
| --- | --- | --- |
| Hosting | Zero cost | Free tiers on Vercel, Render, Neon |
| Payment | Zero cost | Internal sandbox, no gateway |
| Email/SMS | Zero cost | Deferred (`OQ-010`, `OQ-026`) |
| Domain | Optional | Not required for the demo |
| Labour | Student time | `RISK-014` |

**Verdict: feasible at zero marginal cost.** The constraint is time, not money.

---

## 5. Operational feasibility

| Question | Answer |
| --- | --- |
| Can one person operate this? | Yes — no on-call, no SLA, no real customers |
| Is there a support burden? | No; synthetic data only |
| Is there a data-protection burden? | Minimal, provided no real passenger data is entered (`SEC-020`, `BR-DATA-003`) |
| Is there an operational runbook need? | Yes, for the demo environment only |

**Verdict: feasible.** Operational scope is deliberately limited to a
demonstration environment.

---

## 6. Schedule feasibility

The roadmap in `AGENTS.md` §18 lists thirteen milestones with no dates or
effort estimates. This document does not invent them.

| Constraint | Effect |
| --- | --- |
| Solo developer, part-time | Milestones must be small and independently demonstrable |
| Four release slices defined in `05-mvp-scope.md` | Provides natural checkpoints |
| Three Critical decisions unresolved | M03 cannot close until they are decided |

**Verdict: feasible only if the Must-have scope is protected.** `RISK-003`
(scope creep) is the dominant schedule threat.

---

## 7. Legal and ethical considerations

| Concern | Position | Mitigation |
| --- | --- | --- |
| Affiliation | Not affiliated with Bangladesh Railway or any authority | Disclaimer on every public surface (`NFR-LEGAL-001`) |
| Official branding | Not used | No logos or trademarks (`NFR-LEGAL-002`) |
| Ticket validity | Not a real ticket | Explicit simulation notice on tickets |
| Payments | No real money | Sandbox only (`BR-PAYMENT-001`) |
| Personal data | Synthetic only | `BR-DATA-003`, `NFR-PRIVACY-003` |
| Fare/schedule accuracy | Simulated, not official | Stated in the SRS notice and in product copy |
| Scraping or reproducing official data | Not performed | All data is synthetic |

**Unverified:** whether any specific visual element could be confused with an
official mark. This requires human review before any public deployment.

---

## 8. Resource requirements

| Resource | Requirement | State |
| --- | --- | --- |
| Developer | 1, part-time | Available |
| Node.js LTS | Local runtime | Node v24.18.0 present on the audit machine |
| PostgreSQL | Local instance for development and tests | **Not yet provisioned** |
| Neon account | Deployed database | Not provisioned |
| Render account | API hosting | Not provisioned |
| Vercel account | Frontend hosting | Not provisioned |
| Git repository | Version control | Present |

No credentials exist in the repository, and none should until scaffolding.

---

## 9. Project constraints

| ID | Constraint | Source |
| --- | --- | --- |
| `CON-001` | Locked technology stack; no substitutions without approval | `AGENTS.md` §3 |
| `CON-002` | No Redis, queues, or microservices without a documented need | `AGENTS.md` §2.2, §19 |
| `CON-003` | No real payment credentials or card data | `AGENTS.md` §9 |
| `CON-004` | No production passenger data | `AGENTS.md` §8.5 |
| `CON-005` | Zero-cost hosting | `BO-006` |
| `CON-006` | Single developer, part-time | §6 |
| `CON-007` | Database is the final authority for seat overlap | `AGENTS.md` §8.2 |
| `CON-008` | Money as integer poisha; UTC storage | `AGENTS.md` §8.5 |

---

## 10. Assumptions and dependencies

Canonical lists live in SRS §11.1 (`ASM-001`–`ASM-015`) and §11.2
(`DEP-001`–`DEP-010`). The three assumptions with the largest blast radius:

| ID | Assumption | If false |
| --- | --- | --- |
| `ASM-002` | Assigned seats, not coach quotas | The entire inventory model and exclusion constraint are invalid |
| `ASM-006` | Internal sandbox payment | Webhook, secret, and reconciliation work expands substantially |
| `ASM-011` | One trip per train per service date | Scheduling uniqueness rules and search change |

---

## 11. Risk register

Severity = Probability × Impact, using the scale High / Medium / Low.
Owner is the project owner unless stated. Status is `Open` unless resolved.

| Risk ID | Description | Category | Probability | Impact | Severity | Mitigation | Contingency | Owner | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `RISK-001` | Double booking under concurrent requests | Technical | Medium | High | **High** | Exclusion constraint; single transaction; row locking; real-PostgreSQL concurrency test | Fall back to `SERIALIZABLE` isolation with bounded retry; worst case, serialise all allocation writes through a single advisory lock | Dev | Open |
| `RISK-002` | Duplicate or late payment corrupts state | Technical | High | High | **High** | Unique provider event ID; idempotent processing; reconciliation path; replay tests | Mark affected bookings `PAYMENT_REVIEW` and resolve manually with audit | Dev | Open |
| `RISK-003` | Scope creep delays the MVP | Project | High | Medium | **High** | MoSCoW; four release slices; explicit exclusions | Cut all Should-haves; ship the Must set only | Owner | Open |
| `RISK-004` | Better Auth ↔ Express integration is harder than expected | Technical | Medium | High | **High** | Integration spike before M04; single auth authority; ADR-0005 | Verify sessions in Express via the Better Auth server API; worst case, move auth into the API process | Dev | Open |
| `RISK-005` | Timezone or overnight-journey errors | Technical | Medium | High | **High** | UTC storage; explicit day offsets; timezone tests | Store both local service date and absolute instants; add property-based tests | Dev | Open |
| `RISK-006` | Seat map inaccessible or confusing | Usability | Medium | Medium | Medium | List alternative; keyboard tests; manual review | Replace the graphical map with a table-only selector | Dev | Open |
| `RISK-007` | Free-tier cold starts and limits | Operational | Medium | Medium | Medium | Document the limitation; avoid production claims | Accept slower first request; add a warm-up ping | Owner | Open |
| `RISK-008` | Test database strategy unresolved | Technical | Medium | Medium | Medium | `OQ-020`; disposable local PostgreSQL | Use a container per run | Dev | Open |
| `RISK-009` | PII or secrets leak into logs or the client bundle | Security | Medium | High | **High** | Redaction; minimisation; secret scan; no `NEXT_PUBLIC_*` secrets | Rotate any exposed secret immediately; purge logs | Dev | Open |
| `RISK-010` | Role escalation or IDOR | Security | Medium | High | **High** | Central authorization; ownership checks; `404` on foreign resources; tests | Disable affected endpoints until fixed | Dev | Open |
| `RISK-011` | QR or PDF dependency approval delays ticket work | Delivery | Medium | Low | Low | Printable HTML first; PDF deferred (`OQ-012`) | Ship without PDF | Owner | Open |
| `RISK-012` | Branding implies official affiliation | Legal | Medium | High | **High** | Disclaimer; no official marks; content review | Remove any ambiguous element before deployment | Owner | Open |
| `RISK-013` | Trip cancellation with confirmed bookings is complex | Technical | Medium | High | **High** | Administrator approval; refund workflow; staged delivery | Disable trip cancellation in the MVP; cancel individual bookings instead | Dev | Open |
| `RISK-014` | Student time constraints | Project | High | High | **High** | Must-first prioritisation; small milestones | Reduce to Slice 1–3; defer dashboards | Owner | Open |
| `RISK-015` | Performance targets unverifiable on free tiers | Technical | Medium | Low | Low | Label targets as proposed and unbenchmarked | Re-baseline targets after the first load test | Dev | Open |
| `RISK-016` | Canonical rule-ID traceability is lost (`C-2`) | Governance | High | Medium | **High** | `OQ-023`; mapping table; single rule registry | Rebuild traceability from `AGENTS.md` before M04 | Owner | Open |
| `RISK-017` | Documentation set drifts from implementation | Governance | High | Medium | **High** | Documentation is part of Definition of Done; ADRs before code | Freeze development until docs match | Owner | Open |
| `RISK-018` | Deadlock or serialization failures surface only in production-like load | Technical | Medium | Medium | Medium | Bounded retry on `40001`/`40P01`; concurrency tests | Return `409` with a retry hint rather than `500` | Dev | Open |

### 11.1 Risk heat summary

| Severity | Count |
| --- | --- |
| High | 12 |
| Medium | 5 |
| Low | 1 |
| **Total** | **18** |

---

## 12. Competitor analysis

**This section is deliberately limited.** No competitor was researched
externally for this milestone, and no claim about a specific product's features,
pricing, or policies is made here.

### 12.1 Market categories

| Category | Description | Relevance to RailConnect |
| --- | --- | --- |
| Official railway booking portals | Government-operated reservation systems | Not affiliated; not integrated; serves as a domain reference only |
| Travel aggregator platforms | Third-party sites reselling transport | Out of scope; requires commercial agreements |
| Generic ticketing demos and tutorials | Educational implementations | Direct comparison for portfolio evaluation |

### 12.2 Differentiation

| Dimension | Typical tutorial demo | RailConnect |
| --- | --- | --- |
| Inventory model | One counter per trip | Segment-based, per-seat, per-stop-range |
| Overlap protection | Application check | Database exclusion constraint |
| Concurrency | Untested | Tested against real PostgreSQL |
| Payments | Assumed success | Signed events, idempotency, reconciliation |
| Authorization | UI hiding | Server-enforced with ownership tests |

### 12.3 Unverified claims

The following are **not** established and must not be asserted in product copy
or portfolio material without external verification:

- Any statement about how a real railway portal handles quotas or refunds.
- Any statement about competitor pricing.
- Any claim that RailConnect's fare or cancellation policy resembles a real one.

---

## 13. Feasibility verdict

| Dimension | Verdict |
| --- | --- |
| Technical | **Feasible** — every risky capability has a known mechanism |
| Economic | **Feasible** — zero marginal cost |
| Operational | **Feasible** — demonstration scope only |
| Schedule | **Feasible with conditions** — requires Must-first discipline and three Critical decisions |
| Legal | **Feasible with conditions** — requires disclaimer discipline and human branding review |

**Overall: feasible**, conditional on resolving `OQ-023`, `OQ-024`, and
`OQ-025` before implementation begins.
