# ADR-0005 — Better Auth as the single auth authority

- **Status:** Proposed
- **Date:** 2026-12-06
- **Deciders:** Project owner
- **Source:** `AGENTS.md` §3, §19 ADR-002
- **Related:** [`OQ-010`](../../17-pre-code-review/decision-register.md), `RISK-004`

## Context

Authentication must run somewhere: inside the Express API, inside Next.js, or in
a separate service. The frontend is deployed to Vercel and the API to Render, so
cookies and sessions cross an origin boundary. Split auth would create two
session authorities and a class of bugs where the UI believes a user is
authenticated and the API disagrees.

## Alternatives considered

| Alternative | Assessment |
| --- | --- |
| Auth inside Next.js, API trusts a JWT | Rejected. Creates two authorities and a token-verification surface |
| Auth inside Next.js with the API calling back to Next.js | Rejected. Adds a network hop and a circular dependency |
| Custom auth in Express | Rejected. `SEC-013` forbids custom cryptography |
| **Better Auth inside the API process** | Proposed |

## Decision

Better Auth runs in the Express API process and is the only auth authority. The
Next.js frontend holds the session cookie and calls the API; it never makes
authorization decisions of its own.

## Rationale

- One source of truth for sessions and roles.
- The API already owns the database and the role column.
- Authorization happens where the data lives, satisfying `SEC-006` and `SEC-008`.
- Avoids a second session store.

## Consequences

**Positive**

- Single authority; no split-brain sessions.
- Role is read from the database at the point of authorization.
- Revocation takes effect immediately for API calls.

**Negative**

- Cross-origin cookies require careful `SameSite`, `Secure`, and CORS
  configuration.
- Server Components cannot read the session without calling the API or sharing a
  secret.
- The Better Auth ↔ Express integration surface must be verified before M04.

## Trade-offs

We accept cross-origin cookie complexity in exchange for eliminating a whole
class of session-consistency bugs.

## Open questions

- Exact Better Auth Express integration and session-verification API.
- Whether Server Components fetch the session through the API or a shared
  server-side helper.
- Email verification and password reset are deferred (`OQ-010`).

**Not approved.** Requires an integration spike and owner approval.
