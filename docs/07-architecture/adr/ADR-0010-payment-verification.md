# ADR-0010 — Sandbox payment verification and idempotency

- **Status:** Proposed
- **Date:** 2026-12-06
- **Deciders:** Project owner
- **Source:** `AGENTS.md` §8.4, §9 SEC-014, SEC-015; `BR-PAYMENT-*`; `OQ-011`
- **Related:** [`../../13-security/threat-model.md`](../../13-security/threat-model.md), [`../../10-api/README.md`](../../10-api/README.md)

## Context

The product must simulate payment without touching real money, while still
demonstrating the properties a real integration requires: signature
verification, replay protection, amount/currency checks, idempotency, and
handling of a payment that arrives after the hold expired.

`AGENTS.md` §8.4 is explicit: a frontend success redirect is never proof of
payment; duplicate events must not create a second booking, charge, or ticket.

## Alternatives considered

| Alternative | Assessment |
| --- | --- |
| Trust the frontend redirect | **Rejected.** `BR-PAYMENT-003` |
| Real provider in test mode (e.g. a hosted sandbox) | Adds an external dependency, credentials, and network failure modes; `AGENTS.md` §2.2 discourages |
| Internal mock with no signature | **Rejected.** Would not demonstrate webhook authenticity or replay protection |
| **Internal sandbox emitting HMAC-signed, replayable events** | Proposed |
| Polling provider status only, no webhook | Simpler, but hides the duplicate/late-event problems the project exists to demonstrate |

## Decision

An **internal sandbox payment component**:

1. `POST /bookings/:id/payment` creates a `payments` row (`PENDING`) with a
   server-computed amount in poisha and currency `BDT`. The client never supplies
   the amount.
2. The sandbox produces an event with:
   `provider_event_id`, `payment_reference`, `amount_minor`, `currency`,
   `status`, `occurred_at`, and an HMAC-SHA256 signature over the canonical
   payload plus a timestamp.
3. `POST /webhooks/payment` verifies, in order: signature, timestamp tolerance,
   event uniqueness, amount, currency, and booking reference. Any failure →
   reject, log, **no state change**.
4. Processing is one transaction: insert `payment_events`
   (`UNIQUE(provider, provider_event_id)`) and perform the state transition.
5. A duplicate event returns the **previously recorded outcome** (`200`, same
   body), not a second transition.
6. A late success for an expired hold goes to `PAYMENT_REVIEW` and is reconciled
   (`BR-PAYMENT-007`): rebook only if inventory is still free, otherwise record
   a refund, otherwise flag for manual review. It never overwrites another
   booking.

Idempotency key for payment initiation: client-supplied `Idempotency-Key`
header, stored with a request fingerprint and the resulting response.

## Rationale

- Exercises the real failure modes without real money or credentials.
- HMAC + timestamp demonstrates replay protection honestly.
- Storing the event and the transition together means a crash cannot leave a
  recorded event with no state change, or vice versa.
- Returning the prior outcome makes duplicate delivery safe for any caller.

## Consequences

**Positive**

- No real payment dependency, no card data, no PCI scope.
- Replay, late payment, and amount mismatch are all testable offline.
- The contract matches what a real provider integration would require.

**Negative**

- The sandbox is code we must write and test; it is not a neutral third party.
- Signature key management is still required (`PAYMENT_WEBHOOK_SECRET`).
- A real provider integration later will require adapting the event mapping.

## Trade-offs

We accept writing and testing a mock provider in exchange for a deterministic,
credential-free demonstration of payment integrity.

## Invariants

| Invariant | Enforcement |
| --- | --- |
| One captured payment per booking | `UNIQUE(booking_id)` on successful payment |
| One event processed once | `UNIQUE(provider, provider_event_id)` |
| Amount cannot be client-supplied | Server computes from the fare snapshot |
| Late payment never overwrites | Conditional transition + `PAYMENT_REVIEW` |
| No card data stored | Sandbox has no card fields at all |

**Not approved.** Requires owner decision (`OQ-011`).
