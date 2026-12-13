# Security Architecture

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** I — Security plan
- **Related:** [`threat-model.md`](threat-model.md), [`checklist.md`](checklist.md), [`../03-user-roles-and-permissions.md`](../03-user-roles-and-permissions.md), [`AGENTS.md`](../../AGENTS.md) §9

> Every control below traces to a `SEC-###` requirement in `AGENTS.md` §9 or a
> `BR-*` rule. Where a control is only planned, it says so. No control is
> described as implemented, because no code exists.

---

## 1. Security principles

1. **Deny by default.** Every endpoint is protected unless explicitly public.
2. **Server decides.** Role, ownership, price, availability, and payment status
   are never taken from the client.
3. **Least privilege.** Passengers see their own data; operators see what
   operations require; administrators see what oversight requires.
4. **Defence in depth.** Validation, authorization, database constraints, and
   audit are independent layers.
5. **Fail closed.** A dependency failure denies the action rather than allowing
   it.
6. **No secrets in the browser.** Only `NEXT_PUBLIC_*` non-sensitive values ship.

---

## 2. Authentication

| Control | Design | Traces |
| --- | --- | --- |
| Provider | Better Auth, email/password first | `SEC-013` |
| Hashing | Better Auth's supported algorithm; no custom crypto | `SEC-013` |
| Session | Server-side session row, revocable | `SEC-011` |
| Cookie | `HttpOnly`, `Secure` in production, `SameSite=Lax` (or `None` only if cross-site is unavoidable) | `SEC-011` |
| Session lifetime | Absolute expiry plus idle timeout (proposed 7 days / 24 h) | `L-5` |
| Revocation | Logout deletes the session row; disabling a user invalidates sessions | `SEC-011` |
| Registration | Creates `PASSENGER` only | `BR-AUTH-001` |
| Password policy | 12–128 characters, no forced composition, blocklist of common passwords | `OQ-013` |
| Email verification | Deferred with password reset | `OQ-010` |
| MFA / OAuth | Out of MVP | `OQ-014` |

**Known limitation.** With email verification deferred, an attacker can register
with an address they do not control. In a simulation with no real notifications,
the impact is limited to account naming, not data exposure. Recorded as a
limitation, not hidden.

---

## 3. Authorization

### 3.1 Model

Three roles: `PASSENGER`, `OPERATOR`, `ADMIN`. Role is stored in
`user_profiles` and read from the database on **every** request. The database
defaults new profiles to `PASSENGER` and rejects role or status changes outside
the audited administrative path; see
[`apps/api/db/README.md`](../../apps/api/db/README.md).

### 3.2 Enforcement order

```text
authenticate -> load role from DB -> check permission -> check ownership -> service
```

| Layer | Question | Failure |
| --- | --- | --- |
| Authentication | Is there a valid session? | `401` |
| Permission | Does the role allow this action? | `403` |
| Ownership | Does this principal own this object? | `404` (not `403`) |
| Domain state | Does the business rule allow it now? | `409` / `422` |

### 3.3 Object ownership

| Resource | Rule |
| --- | --- |
| Booking | `booking.user_id = principal.userId` |
| Hold | `reservation.user_id = principal.userId` |
| Payment | Via its booking |
| Ticket | Via its booking |
| Notification | `notification.user_id = principal.userId` |
| Audit | Administrator only; no ownership concept |

Ownership is applied **in the query** (`WHERE user_id = $1`), not by fetching and
then comparing. This avoids accidental leakage through timing or error messages.

### 3.4 Privilege escalation controls

- A client-supplied `role` field is rejected by the schema, not ignored silently.
- Public registration cannot set a role.
- Only an administrator can change a role, and the change is audited.
- The last active administrator cannot be demoted, disabled, or deleted.
- A user cannot change their own role.
- Operator permissions do not include user administration.

Full matrix: [`../03-user-roles-and-permissions.md`](../03-user-roles-and-permissions.md).

The one-time bootstrap for the very first administrator is documented in
[`admin-bootstrap.md`](admin-bootstrap.md). It is **not executed** and requires
explicit owner authorization.

---

## 4. Input validation

| Control | Design | Traces |
| --- | --- | --- |
| Schema validation | Zod at every boundary; unknown fields rejected | `SEC-005` |
| Body size | 100 KB default; 1 MB for admin bulk operations | `SEC-017` |
| String bounds | Explicit `min`/`max` on every string | `M-6` |
| Numeric bounds | Stop sequences, ages, seat counts, money | `SEC-005` |
| Enum allowlists | Statuses, classes, roles, sort fields | `SEC-005` |
| Path parameters | UUID format enforced | `SEC-005` |
| Query parameters | Parsed and bounded; unknown sort rejected | `SEC-005` |
| File uploads | **None.** No upload endpoint exists | — |

---

## 5. Injection and browser controls

| Threat | Control | Traces |
| --- | --- | --- |
| SQL injection | Prisma parameterised queries; raw SQL only for the constraint, reviewed, with bound parameters | `SEC-016` |
| NoSQL injection | Not applicable (PostgreSQL only) | — |
| XSS | React escaping by default; no `dangerouslySetInnerHTML`; strict CSP | `SEC-017` |
| Stored XSS via names | Rendered as text; length-bounded; no HTML allowed | `SEC-017` |
| CSRF | Strict `Origin` check on cookie-authenticated state changes; `SameSite=Lax` | `SEC-012` |
| Open redirect | Return URLs validated against an allowlist of internal paths | `SEC-023` |
| Clickjacking | `X-Frame-Options: DENY` and CSP `frame-ancestors 'none'` | `SEC-017` |
| MIME sniffing | `X-Content-Type-Options: nosniff` | `SEC-017` |
| Referrer leakage | `Referrer-Policy: strict-origin-when-cross-origin` | `SEC-017` |

### 5.1 CORS

- Explicit allowlist: the deployed frontend origin and `http://localhost:3000`.
- `credentials: true` only for that allowlist.
- Never `*` together with credentials (`SEC-009`).
- `OPTIONS` preflight cached for 10 minutes.
- The webhook endpoint is exempt from CORS because it is server-to-server.

### 5.2 Security headers

```text
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
  img-src 'self' data:; connect-src 'self' https://railconnect-api.onrender.com;
  frame-ancestors 'none'; base-uri 'self'; form-action 'self'
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

`'unsafe-inline'` for styles is a known concession for Tailwind's runtime
injection; it must be reviewed before deployment.

---

## 6. Rate limiting and abuse prevention

| Surface | Limit | Purpose |
| --- | --- | --- |
| Registration | 5 / hour / IP | Account spam |
| Login | 10 / 15 min / IP + email | Brute force |
| Password reset | 3 / hour / email | Enumeration and spam (deferred) |
| Search | 60 / min / IP | Scraping |
| Hold creation | 20 / 10 min / user | Seat hoarding |
| Booking creation | 10 / 10 min / user | Booking spam |
| Payment initiation | 10 / 10 min / user | Payment spam |
| Webhook | 300 / min / provider | Flooding |
| Ticket verification | 120 / min / operator | Brute force on tokens |

Additional controls:

- One `ACTIVE` reservation per `(user, trip)` — prevents a single account holding
  an entire coach.
- Seat count per booking capped by configuration.
- Failed-login counter with exponential backoff.
- Generic authentication errors to prevent enumeration.

**Limitation.** Counters are in-process, so with multiple API instances the
effective limit multiplies. Acceptable at MVP scale; documented in
[`ADR-0011`](../07-architecture/adr/ADR-0011-redis-criteria.md).

---

## 7. Payment security

| Control | Design | Traces |
| --- | --- | --- |
| No card data | The sandbox has no card fields | `SEC-014` |
| No live keys | Sandbox only; no external provider | `SEC-025` |
| Amount authority | Server computes from the fare snapshot | `BR-BOOKING-014` |
| Signature | HMAC-SHA256 over `timestamp + "." + rawBody` | `SEC-015` |
| Timestamp tolerance | 300 seconds | `SEC-015` |
| Replay | `UNIQUE(provider, provider_event_id)` | `SEC-015` |
| Amount check | Exact match on minor units and currency | `BR-PAYMENT-004` |
| Reference check | Booking reference must resolve | `BR-PAYMENT-004` |
| Redirect trust | A frontend success redirect is never proof | `BR-PAYMENT-003` |
| Late payment | Reconciled, never overwrites | `BR-PAYMENT-007` |
| Secret storage | `PAYMENT_WEBHOOK_SECRET` in the environment only | `SEC-002` |

**Verification order** (must not be reordered): signature → timestamp →
uniqueness → amount → currency → reference → state transition.

---

## 8. Secret management

| Rule | Implementation |
| --- | --- |
| No secrets in source | `.env.example` has empty placeholders only | 
| No secrets in logs | Redaction of `Authorization`, `Cookie`, `Set-Cookie`, passwords, tokens |
| No secrets in the client | Only `NEXT_PUBLIC_*` non-sensitive values |
| No secrets in errors | The error contract never echoes configuration |
| Rotation | `BETTER_AUTH_SECRET` and `PAYMENT_WEBHOOK_SECRET` rotatable; ticket keys carry a key id |
| Least privilege | Separate migration credentials (`DIRECT_URL`) from runtime (`DATABASE_URL`) |
| Environment separation | Development, test, and demo use different values |

The agent never prints environment values; it only reports presence (`SEC-003`).

---

## 9. Logging and audit

| Event | Logged | Audited |
| --- | --- | --- |
| Login success/failure | Yes, without the password | Failure yes |
| Role change | Yes | **Yes** |
| User disabled | Yes | **Yes** |
| Trip published or cancelled | Yes | **Yes** |
| Refund issued | Yes | **Yes** |
| Config change | Yes | **Yes** |
| Payment webhook rejected | Yes, without the payload | **Yes** |
| Authorization denial on a privileged route | Yes | **Yes** |
| Seat conflict | Metric only | No |
| Validation failure | Metric only | No |

Log shape: structured JSON with `requestId`, `route`, `status`, `durationMs`,
`actorId` (hashed or internal only), and no payload bodies.

**Never logged:** passwords, session tokens, cookies, `Authorization` headers,
card data (none exists), full webhook payloads, or full email addresses.

---

## 10. Data protection and privacy

| Control | Design | Traces |
| --- | --- | --- |
| Data minimisation | Name, age, optional contact only | `SEC-020` |
| No national ID | Not collected | `SEC-020` |
| No card data | Not collected | `SEC-014` |
| Synthetic data | Development and tests use synthetic data only | `BR-DATA-003` |
| Retention | Bookings retained; sessions deleted on expiry | `OQ-018` |
| Account deletion | Not in MVP; documented as a gap | `OQ-018` |
| Analytics | None by default | `NFR-PRIVACY-004` |
| Third-party scripts | None | `NFR-PRIVACY-004` |

**Known limitation.** There is no self-service account deletion. For a simulation
with synthetic data this is acceptable, but it must be resolved before any
production-like use.

---

## 11. Dependency and supply-chain security

| Control | Design |
| --- | --- |
| Minimal dependencies | Every addition justified in the task report |
| Lockfile | Committed; exact versions pinned |
| Audit | `npm audit` in CI once the scaffold exists |
| No telemetry by default | A dependency that phones home is rejected |
| No canary or RC | Stable releases only |
| Review | A new runtime dependency needs a documented justification |

---

## 12. Secure development rules

- Validate at the boundary; never trust a cast.
- Authorize in the service, not only in the route.
- Use the database for invariants, not just application checks.
- Return `404` for foreign resources where existence is sensitive.
- Never log a request body by default.
- Never disable a security control to make a test pass.
- Treat webhook payloads and provider responses as untrusted (`SEC-026`).

---

## 13. Residual risks

| Risk | Residual level | Reason |
| --- | --- | --- |
| In-process rate limiting across instances | Medium | No Redis in the MVP |
| No email verification | Medium | Deferred dependency |
| No MFA | Low | Simulation, no sensitive data |
| CSP `unsafe-inline` for styles | Low | Tailwind constraint; to be reviewed |
| Free-tier cold starts exposing timeouts | Low | No sensitive operation depends on latency |
| Operator scope is global | Medium | `OQ-016` |
| No account deletion | Medium | `OQ-018` |

Each is recorded in the readiness report rather than presented as solved.
