# STRIDE Threat Model

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** I — Threat modelling
- **Related:** [`README.md`](README.md), [`checklist.md`](checklist.md), [`../08-diagrams/data-flow/README.md`](../08-diagrams/data-flow/README.md)

> Threats are identified against the designed system, not an implemented one. Each
> has a mitigation **and** a verification strategy. Likelihood and impact are
> qualitative; no quantitative risk score is invented.

---

## 1. Trust boundaries

```mermaid
flowchart TB
    subgraph TB0["Untrusted: public internet"]
        U["Anonymous user"]
        ATK["Attacker"]
    end

    subgraph TB1["Semi-trusted: browser session"]
        B["Authenticated browser"]
    end

    subgraph TB2["Trusted: Vercel edge"]
        NX["Next.js server"]
    end

    subgraph TB3["Trusted: Render"]
        API["Express API"]
        JOB["Sweeper"]
    end

    subgraph TB4["Highly trusted: Neon"]
        PG[("PostgreSQL")]
    end

    subgraph TB5["Untrusted payload, authenticated channel"]
        SB["Sandbox payment"]
    end

    U -->|"TB-1 HTTPS"| NX
    ATK -->|"TB-1 HTTPS"| NX
    B -->|"TB-2 HTTPS + cookie"| NX
    NX -->|"TB-3 HTTPS JSON + CORS"| API
    API -->|"TB-4 TLS + credentials"| PG
    JOB -->|"TB-4 TLS"| PG
    SB -->|"TB-5 signed webhook"| API

    NOTE["Every boundary crossing re-validates input.<br/>No trust is inherited from a previous boundary."]
    NOTE -.-> TB1
    NOTE -.-> TB3
```

| Boundary | Crossing | Control |
| --- | --- | --- |
| `TB-1` | Internet → Vercel | TLS, WAF-equivalent platform controls, input validation |
| `TB-2` | Browser → API | Session cookie, CORS allowlist, CSRF origin check |
| `TB-3` | Vercel → Render | Explicit allowlist, no shared implicit trust |
| `TB-4` | Render → Neon | TLS, least-privilege credentials, parameterised queries |
| `TB-5` | Sandbox → API | HMAC signature, timestamp, idempotency |

---

## 2. Spoofing

| ID | Component | Scenario | Impact | Likelihood | Severity | Mitigation | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `T-S-01` | Auth | Credential stuffing against login | Account takeover | Medium | High | Rate limit, generic errors, failed-login backoff, 12-char minimum | Login throttle test; enumeration test |
| `T-S-02` | Session | Stolen session cookie replayed | Full account access | Low | High | `HttpOnly`, `Secure`, `SameSite`, revocation, short idle timeout | Cookie attribute test; revocation test |
| `T-S-03` | Webhook | Forged payment event | Free ticket | Medium | High | HMAC signature, timestamp tolerance, secret rotation | Signature-tamper test; stale-timestamp test |
| `T-S-04` | Auth | Registration with a role field | Privilege escalation | Medium | High | Strict schema rejects unknown fields; role forced server-side | Payload with `role: ADMIN` must return `400` |
| `T-S-05` | Ticket | Forged QR token | Invalid boarding | Low | Medium | HMAC signature, key id, live booking check | Tampered-token test |

---

## 3. Tampering

| ID | Component | Scenario | Impact | Likelihood | Severity | Mitigation | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `T-T-01` | Booking | Client sends a lower `totalMinor` | Revenue loss (simulated) | Medium | Medium | Server computes fare; client price ignored | Test asserts the client total is ignored |
| `T-T-02` | Payment | Webhook amount altered | Underpayment accepted | Medium | High | Exact amount and currency match | Amount-mismatch test |
| `T-T-03` | Inventory | Client submits arbitrary `seatIds` | Seat theft | Medium | High | Seats validated against the trip; exclusion constraint | Foreign-seat test |
| `T-T-04` | Catalog | Operator edits a published route | Existing bookings change retroactively | Low | High | Route versioning; trips snapshot stops | Edit-after-publish test |
| `T-T-05` | Request | Parameter pollution (`?sort=price;DROP`) | Injection | Low | High | Allowlisted sort; parameterised queries | Fuzz test on query parameters |
| `T-T-06` | Trip | Service date changed after publication | Inventory mismatch | Low | Medium | Date immutable after publish | Update attempt returns `409` |

---

## 4. Repudiation

| ID | Component | Scenario | Impact | Likelihood | Severity | Mitigation | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `T-R-01` | Admin | Administrator denies a role change | No accountability | Medium | Medium | Append-only audit with actor, target, reason, request id | Audit row exists for every privileged action |
| `T-R-02` | Payment | User denies paying | Dispute without evidence | Low | Medium | Payment events retained with payload hash | Event row exists after webhook |
| `T-R-03` | Cancellation | User denies cancelling | Refund dispute | Low | Medium | Cancellation audit with timestamp and actor | Audit assertion |
| `T-R-04` | Ticket | Operator denies verifying a ticket | Boarding dispute | Low | Low | Verification audit | Audit assertion |

---

## 5. Information disclosure

| ID | Component | Scenario | Impact | Likelihood | Severity | Mitigation | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `T-I-01` | Booking | IDOR: passenger reads another's booking | PII leak | Medium | High | Ownership in the query; `404` not `403` | Two-user test on every booking route |
| `T-I-02` | Ticket | Ticket download by a non-owner | PII leak | Medium | High | Ownership via booking | Two-user test |
| `T-I-03` | Auth | Account enumeration via error messages | Targeted attacks | Medium | Medium | Generic `401`/`409`; constant-time comparison | Response-equality test |
| `T-I-04` | Errors | Stack trace or SQL error leaked | Reconnaissance | Medium | Medium | Central error handler; safe contract | Forced-error test asserts no internals |
| `T-I-05` | Logs | Password or token written to logs | Credential leak | Low | High | Redaction; no body logging | Log-inspection test |
| `T-I-06` | Operator | Manifest exposes contact details | Privacy | Low | Medium | Manifest returns names and seats only | Response-shape test |
| `T-I-07` | Frontend | Secret in a `NEXT_PUBLIC_*` variable | Full compromise | Low | High | Only non-sensitive public values | Bundle scan in CI |
| `T-I-08` | Audit | Audit log readable by an operator | Oversight leak | Low | Medium | Administrator-only route | Role test |

---

## 6. Denial of service

| ID | Component | Scenario | Impact | Likelihood | Severity | Mitigation | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `T-D-01` | Holds | Automated seat hoarding | Inventory starvation | **High** | **High** | Per-user hold limit, one active hold per trip, short expiry, rate limit | Hoarding simulation |
| `T-D-02` | Search | Scraping the timetable | Resource exhaustion | Medium | Medium | Rate limit, bounded page size | Load test at the limit |
| `T-D-03` | Auth | Login flood | Lockout of real users | Medium | Medium | Per-IP and per-account limits with backoff | Throttle test |
| `T-D-04` | Webhook | Event flood | Processing saturation | Low | Medium | Provider rate limit, idempotent short-circuit | Flood test |
| `T-D-05` | Database | Connection exhaustion | Total outage | Medium | High | Pooled connections, bounded pool, timeouts | Pool-saturation test |
| `T-D-06` | Payload | Oversized request body | Memory exhaustion | Low | Medium | Body size limit | Large-body test returns `413` |

---

## 7. Elevation of privilege

| ID | Component | Scenario | Impact | Likelihood | Severity | Mitigation | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `T-E-01` | Authz | Passenger calls an admin endpoint | Full compromise | Medium | **High** | Server-side role check on every route | Role matrix test |
| `T-E-02` | Authz | Operator grants themselves administrator | Full compromise | Low | High | Role changes are administrator-only | Operator attempt returns `403` |
| `T-E-03` | Authz | User changes their own role via `PATCH /users/me` | Escalation | Medium | High | `role` not in the patch schema | Schema-rejection test |
| `T-E-04` | Session | Disabled user keeps a live session | Continued access | Medium | Medium | Session invalidated on disable; role re-read per request | Disable-then-request test |
| `T-E-05` | Admin | Last administrator demoted | Permanent lockout | Low | High | Last-admin guard | Guard test |
| `T-E-06` | Authz | Ownership bypass via a guessed UUID | Data access | Medium | High | Ownership predicate in the query | UUID-guessing test |

---

## 8. Business-logic abuse

| ID | Component | Scenario | Impact | Likelihood | Severity | Mitigation | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `T-B-01` | Booking | Overlapping seat claims via concurrency | Double booking | Medium | **High** | Exclusion constraint + single transaction | Concurrency test on real PostgreSQL |
| `T-B-02` | Payment | Duplicate webhook creates two tickets | Double issuance | Medium | High | Unique event id; `UNIQUE(booking_id)` on tickets | Replay test |
| `T-B-03` | Payment | Pay after expiry, keep the seat | Seat theft | Medium | High | Conditional confirmation; `PAYMENT_REVIEW` | Late-payment test |
| `T-B-04` | Cancellation | Cancel twice for two refunds | Financial loss | Medium | High | Row lock; partial unique index on refunds | Double-cancel test |
| `T-B-05` | Booking | One hold converted twice | Duplicate booking | Medium | High | `UNIQUE(bookings.reservation_id)` | Double-convert test |
| `T-B-06` | Refund | Refund exceeds the captured amount | Financial loss | Low | High | Amount ≤ captured, checked and constrained | Over-refund test |
| `T-B-07` | Inventory | Book a segment the trip does not serve | Invalid ticket | Medium | Medium | Segment validation against `trip_stops` | Reversed-segment test |
| `T-B-08` | Inventory | Adjacent-segment reuse treated as overlap | Lost inventory | Medium | Medium | Half-open ranges | Adjacent-range test |
| `T-B-09` | Holds | Client extends a hold | Inventory starvation | Medium | Medium | Expiry server-controlled; no extend endpoint | Extend-attempt test |
| `T-B-10` | PNR | Predictable PNR enables enumeration | Privacy | Low | Medium | Random Crockford Base32, 7 chars | PNR entropy review |
| `T-B-11` | Trip | Cancel a trip with confirmed bookings without refunds | Passenger harm | Low | High | Cancellation requires the refund path | Trip-cancel test |

---

## 9. Threat summary

| STRIDE category | Count | Highest severity |
| --- | --- | --- |
| Spoofing | 5 | High |
| Tampering | 6 | High |
| Repudiation | 4 | Medium |
| Information disclosure | 8 | High |
| Denial of service | 6 | High |
| Elevation of privilege | 6 | High |
| Business logic | 11 | High |
| **Total** | **46** | — |

---

## 10. Attack trees for the two highest-risk paths

### 10.1 Free ticket via payment manipulation

```text
Goal: obtain a CONFIRMED booking without paying
├─ Forge a webhook
│  ├─ Guess the HMAC secret           -> 256-bit secret, not guessable
│  ├─ Replay a valid event            -> unique event id; prior outcome returned
│  └─ Modify the amount               -> amount check rejects
├─ Skip payment and call confirm       -> no such endpoint exists
├─ Race payment against expiry         -> conditional update; PAYMENT_REVIEW
└─ Reuse another booking's payment     -> reference check + ownership
```

**Conclusion.** The path requires the webhook secret. No client-side path exists.

### 10.2 Double booking

```text
Goal: two active allocations on the same seat and overlapping range
├─ Bypass the application check
│  └─ Still blocked by the exclusion constraint
├─ Exploit a race window
│  └─ Constraint is evaluated at insert; one transaction fails
├─ Reuse a RELEASED row
│  └─ Partial predicate excludes RELEASED
├─ Exploit an expired hold
│  └─ In-transaction release before insert
└─ Use a second API instance
   └─ Constraint lives in the database, not in process memory
```

**Conclusion.** The only way to double-book is to drop the constraint. A migration
test asserts it exists.

---

## 11. Out of scope

| Threat | Why out of scope |
| --- | --- |
| Real payment fraud | No real payments |
| Real railway data tampering | No integration |
| Nation-state adversaries | Not a realistic threat model for a portfolio project |
| Physical security | No physical infrastructure |
| Insider database access | Single-owner project; least privilege still applied |

---

## 12. Verification strategy summary

| Verification | Threat coverage |
| --- | --- |
| Authorization matrix tests | `T-E-01`…`06`, `T-I-01`…`02` |
| Concurrency tests on real PostgreSQL | `T-B-01`, `T-B-04`, `T-B-05` |
| Webhook signature and replay tests | `T-S-03`, `T-T-02`, `T-B-02` |
| Schema-rejection tests | `T-S-04`, `T-E-03`, `T-T-05` |
| Rate-limit tests | `T-S-01`, `T-D-01`…`03` |
| Error-contract tests | `T-I-03`, `T-I-04` |
| Log-redaction inspection | `T-I-05` |
| Bundle secret scan | `T-I-07` |

Test case IDs are in [`../14-testing/test-cases.md`](../14-testing/test-cases.md).
