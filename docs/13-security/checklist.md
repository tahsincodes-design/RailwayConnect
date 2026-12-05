# Security Testing Checklist

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** I — Security verification plan
- **Related:** [`README.md`](README.md), [`threat-model.md`](threat-model.md), [`../14-testing/README.md`](../14-testing/README.md)

> **Nothing on this list has been executed.** No application exists. Every item is
> `NOT RUN` and must be checked before any public deployment. The status column
> exists so the list is usable later, not to imply progress.

Status values: `NOT RUN`, `PASS`, `FAIL`, `N/A`.

---

## 1. Authentication

| ID | Check | Method | Status |
| --- | --- | --- | --- |
| `ST-AUTH-01` | Password is hashed with a modern algorithm | Inspect the stored hash format | NOT RUN |
| `ST-AUTH-02` | Session cookie is `HttpOnly` | Inspect `Set-Cookie` | NOT RUN |
| `ST-AUTH-03` | Session cookie is `Secure` in production | Inspect the deployed response | NOT RUN |
| `ST-AUTH-04` | Session cookie has a `SameSite` policy | Inspect `Set-Cookie` | NOT RUN |
| `ST-AUTH-05` | Logout revokes the session server-side | Reuse the old cookie after logout | NOT RUN |
| `ST-AUTH-06` | Disabling a user invalidates live sessions | Disable, then request a protected route | NOT RUN |
| `ST-AUTH-07` | Login errors do not reveal whether an account exists | Compare responses for unknown vs wrong password | NOT RUN |
| `ST-AUTH-08` | Registration rejects a client-supplied role | Send `role: "ADMINISTRATOR"` | NOT RUN |
| `ST-AUTH-09` | Password length bounds are enforced | Submit 11 and 129 characters | NOT RUN |
| `ST-AUTH-10` | Session has an absolute expiry | Inspect the session row | NOT RUN |

## 2. Authorization

| ID | Check | Method | Status |
| --- | --- | --- | --- |
| `ST-AUTHZ-01` | Every non-public route rejects an anonymous request | Request each route without a cookie | NOT RUN |
| `ST-AUTHZ-02` | Passenger cannot call operator routes | Role matrix test | NOT RUN |
| `ST-AUTHZ-03` | Operator cannot call administrator routes | Role matrix test | NOT RUN |
| `ST-AUTHZ-04` | Passenger cannot read another passenger's booking | Two-user test | NOT RUN |
| `ST-AUTHZ-05` | Passenger cannot cancel another passenger's booking | Two-user test | NOT RUN |
| `ST-AUTHZ-06` | Passenger cannot download another passenger's ticket | Two-user test | NOT RUN |
| `ST-AUTHZ-07` | Foreign resources return `404`, not `403` | Compare status codes | NOT RUN |
| `ST-AUTHZ-08` | Role is read from the database, not the token | Change the role, reuse the old session | NOT RUN |
| `ST-AUTHZ-09` | Last administrator cannot be demoted or disabled | Attempt both | NOT RUN |
| `ST-AUTHZ-10` | User cannot change their own role | `PATCH /users/me` with `role` | NOT RUN |
| `ST-AUTHZ-11` | Operator cannot read the audit log | Role test | NOT RUN |

## 3. Input validation

| ID | Check | Method | Status |
| --- | --- | --- | --- |
| `ST-INP-01` | Unknown fields are rejected | Add `"isAdmin": true` to bodies | NOT RUN |
| `ST-INP-02` | Oversized bodies are rejected | Send 2 MB | NOT RUN |
| `ST-INP-03` | String bounds are enforced | Send 10,000-character names | NOT RUN |
| `ST-INP-04` | UUID parameters are validated | Send `../../etc/passwd` | NOT RUN |
| `ST-INP-05` | Sort fields are allowlisted | Send `?sort=password` | NOT RUN |
| `ST-INP-06` | Numeric ranges are enforced | Send negative seat counts and ages | NOT RUN |
| `ST-INP-07` | Enum values are allowlisted | Send an unknown status | NOT RUN |
| `ST-INP-08` | SQL metacharacters are inert | Send `' OR 1=1--` in text fields | NOT RUN |
| `ST-INP-09` | XSS payloads render as text | Submit `<script>alert(1)</script>` as a name | NOT RUN |

## 4. Session and transport

| ID | Check | Method | Status |
| --- | --- | --- | --- |
| `ST-SES-01` | CORS rejects an unlisted origin | Request with `Origin: https://evil.test` | NOT RUN |
| `ST-SES-02` | CORS is not `*` with credentials | Inspect preflight response | NOT RUN |
| `ST-SES-03` | CSRF origin check blocks a foreign origin | State change with a forged `Origin` | NOT RUN |
| `ST-SES-04` | HSTS is present in production | Inspect headers | NOT RUN |
| `ST-SES-05` | CSP is present and has no unsafe scripts | Inspect headers | NOT RUN |
| `ST-SES-06` | `X-Frame-Options` or `frame-ancestors` is set | Inspect headers | NOT RUN |
| `ST-SES-07` | Open redirect is blocked | `?returnUrl=https://evil.test` | NOT RUN |

## 5. Payment

| ID | Check | Method | Status |
| --- | --- | --- | --- |
| `ST-PAY-01` | Webhook without a signature is rejected | Post an unsigned event | NOT RUN |
| `ST-PAY-02` | Webhook with a wrong signature is rejected | Flip one byte | NOT RUN |
| `ST-PAY-03` | Stale timestamp is rejected | Send `X-Timestamp` 10 minutes old | NOT RUN |
| `ST-PAY-04` | Amount mismatch is rejected | Send a lower amount | NOT RUN |
| `ST-PAY-05` | Currency mismatch is rejected | Send `USD` | NOT RUN |
| `ST-PAY-06` | Unknown reference is rejected | Send a random reference | NOT RUN |
| `ST-PAY-07` | Duplicate event has one effect | Deliver the same event twice | NOT RUN |
| `ST-PAY-08` | Concurrent duplicates have one effect | Deliver in parallel | NOT RUN |
| `ST-PAY-09` | Client-supplied amount is ignored | Send `amountMinor` in the initiate body | NOT RUN |
| `ST-PAY-10` | Late payment does not overwrite | Expire the hold, then send success | NOT RUN |
| `ST-PAY-11` | No card fields exist | Inspect the payment schema | NOT RUN |
| `ST-PAY-12` | Refund cannot exceed the captured amount | Request double | NOT RUN |

## 6. Inventory and concurrency

| ID | Check | Method | Status |
| --- | --- | --- | --- |
| `ST-INV-01` | Exclusion constraint exists | Query `pg_constraint` | NOT RUN |
| `ST-INV-02` | `btree_gist` is installed | Query `pg_extension` | NOT RUN |
| `ST-INV-03` | Overlapping concurrent holds: one succeeds | Two parallel requests | NOT RUN |
| `ST-INV-04` | Adjacent segments both succeed | Sequential and parallel | NOT RUN |
| `ST-INV-05` | Released seats are reusable | Release, then rebook the same range | NOT RUN |
| `ST-INV-06` | Expired holds do not block | Insert with a pre-expired hold | NOT RUN |
| `ST-INV-07` | Multi-seat partial conflict persists nothing | Conflict on the third seat | NOT RUN |
| `ST-INV-08` | Deadlock returns `409`, not `500` | Force opposite insert order | NOT RUN |
| `ST-INV-09` | Client cannot extend a hold | Attempt a patch on `expiresAt` | NOT RUN |

## 7. Logging and privacy

| ID | Check | Method | Status |
| --- | --- | --- | --- |
| `ST-LOG-01` | Passwords never appear in logs | Grep logs after a login | NOT RUN |
| `ST-LOG-02` | Session tokens never appear in logs | Grep after a request | NOT RUN |
| `ST-LOG-03` | `Authorization` and `Cookie` are redacted | Inspect the serialiser | NOT RUN |
| `ST-LOG-04` | Errors contain no stack traces | Force a `500` | NOT RUN |
| `ST-LOG-05` | Errors contain no SQL | Force a constraint violation | NOT RUN |
| `ST-LOG-06` | Audit rows exist for privileged actions | Perform each action | NOT RUN |
| `ST-LOG-07` | Audit rows cannot be updated or deleted | Attempt via the ORM | NOT RUN |
| `ST-LOG-08` | No secret appears in the client bundle | Search the build output | NOT RUN |
| `ST-LOG-09` | No third-party analytics script is loaded | Inspect network requests | NOT RUN |

## 8. Abuse and rate limiting

| ID | Check | Method | Status |
| --- | --- | --- | --- |
| `ST-ABU-01` | Login is throttled | 20 rapid attempts | NOT RUN |
| `ST-ABU-02` | Registration is throttled | 10 rapid attempts | NOT RUN |
| `ST-ABU-03` | Hold creation is throttled | 30 rapid holds | NOT RUN |
| `ST-ABU-04` | One active hold per user per trip | Create two | NOT RUN |
| `ST-ABU-05` | Seat limit per booking is enforced | Request 11 seats | NOT RUN |
| `ST-ABU-06` | Search is throttled | 100 rapid searches | NOT RUN |
| `ST-ABU-07` | `429` includes `Retry-After` | Inspect the response | NOT RUN |

## 9. Dependencies and configuration

| ID | Check | Method | Status |
| --- | --- | --- | --- |
| `ST-DEP-01` | `npm audit` has no high or critical findings | Run in CI | NOT RUN |
| `ST-DEP-02` | No telemetry dependency is installed | Review the dependency tree | NOT RUN |
| `ST-DEP-03` | `.env` is not committed | `git ls-files` | NOT RUN |
| `ST-DEP-04` | `.env.example` has empty values | Inspect the file | NOT RUN |
| `ST-DEP-05` | No real credentials exist in the repository | Secret scan | NOT RUN |
| `ST-DEP-06` | Runtime and migration credentials differ | Inspect configuration names | NOT RUN |
| `ST-DEP-07` | `NEXT_PUBLIC_*` contains no secret | Inspect the build config | NOT RUN |

---

## 10. Sign-off

| Gate | Requirement |
| --- | --- |
| Local development | Sections 1–4 pass |
| Before merge | Sections 1–9 pass, or each exception is recorded |
| Before demo deployment | All sections pass |
| Before any public announcement | All sections pass plus a human review of branding and disclaimers |

No section has been run. This checklist is a plan, not a result.
