# RailConnect User Roles and Permissions

- **Status:** Approved baseline; pending decisions are marked `OQ-###`
- **Last updated:** 2026-12-06
- **Owner:** Project owner
- **Related:** [`02-software-requirements-specification.md`](02-software-requirements-specification.md), [`04-use-cases-and-user-stories.md`](04-use-cases-and-user-stories.md)

> Role definitions in this document describe a simulation. They are not
> Bangladesh Railway job descriptions or official permission models.

---

## 1. Role Model

| Role | Purpose | Default scope |
| --- | --- | --- |
| **Public visitor** | Unauthenticated user | Public catalog, search, registration, login |
| **Passenger** | Registered customer | Own profile, holds, bookings, payments, tickets |
| **Railway Operator** | Operational staff | Stations, trains, routes, coaches, seats, trips, inventory, manifests, ticket verification |
| **Administrator** | Platform administrator | Users, roles, fares, policies, audit, payment reconciliation, refunds, configuration |
| **System actor** | Internal process | Hold expiry, PNR generation, ticket generation, payment processing, reconciliation |
| **Sandbox payment actor** | Simulated external service | Signed payment events; no real card data or real money |

### 1.1 Role principles

- Roles are not assumed to form a strict hierarchy. Each permission is explicit.
- Public registration creates `PASSENGER` only.
- Privileged accounts are created or promoted only by an administrator.
- Roles are read from the database for every authorization decision.
- The client cannot assign, infer, or override a role.
- The last active administrator cannot be demoted, disabled, or deleted.
- Administrator accounts should not be used for passenger bookings. A separate
  passenger account should be used (`OQ-017`).
- Operators are globally scoped in the MVP; route-level scoping is a future
  enhancement (`OQ-016`).
- An endpoint with no explicit permission rule is denied.

---

## 2. Permission Matrix

Legend:

- **Yes** — allowed.
- **No** — denied.
- **Own** — only the authenticated user's own records.
- **Scoped** — only data needed for the assigned operational role, with audit and
  data minimisation.

| Capability | Public | Passenger | Operator | Administrator |
| --- | --- | --- | --- | --- |
| Browse stations, schedules, and fares | Yes | Yes | Yes | Yes |
| Search journeys | Yes | Yes | Yes | Yes |
| Register / log in | Yes | Yes | Yes | Yes |
| Manage own profile | No | Own | Own | Own |
| Create seat hold | No | Yes | No | No |
| Create booking and pay | No | Yes | No | No |
| View own bookings | No | Own | No | No |
| Cancel own booking | No | Own, policy permitting | No | No |
| Download own ticket | No | Own | No | No |
| Verify a ticket | No | No | Yes | Yes |
| View operational booking manifest | No | No | Scoped | Yes |
| View passenger PII | No | Own | Scoped, minimal | Yes, audited |
| Manage stations | No | No | Yes | Yes |
| Manage trains, coaches, and seats | No | No | Yes | Yes |
| Manage routes and stops | No | No | Yes | Yes |
| Create, publish, or cancel trips | No | No | Yes | Yes |
| Manage trip inventory | No | No | Yes | Yes |
| Configure fares and policies | No | No | No | Yes |
| Manage users and roles | No | No | No | Yes |
| View audit log | No | No | No | Yes |
| Reconcile payments and refunds | No | No | No | Yes |
| Configure system settings | No | No | No | Yes |
| Export operational reports | No | No | Scoped | Yes |
| Create privileged accounts | No | No | No | Yes |
| Use an administrator account to book as a passenger | No | No | No | No |

### 2.1 Permission-to-requirement trace

| Permission area | Functional requirements | Business rules |
| --- | --- | --- |
| Registration and sessions | `FR-AUTH-001`, `FR-AUTH-002` | `BR-AUTH-001`, `BR-AUTH-002`, `BR-AUTH-008` |
| User and role administration | `FR-AUTH-004` | `BR-AUTH-003`, `BR-AUTH-006` |
| Profile management | `FR-AUTH-005` | `BR-AUTH-005` |
| Catalog management | `FR-CATALOG-001`–`FR-CATALOG-005` | `BR-CATALOG-001`–`BR-CATALOG-006` |
| Scheduling | `FR-SCHEDULE-001`–`FR-SCHEDULE-003` | `BR-SCHEDULE-001`–`BR-SCHEDULE-008` |
| Search | `FR-SEARCH-001`–`FR-SEARCH-003` | `BR-RESERVATION-012` |
| Holds and inventory | `FR-INVENTORY-001`–`FR-INVENTORY-005` | `BR-RESERVATION-001`–`BR-RESERVATION-012` |
| Booking | `FR-BOOKING-001`–`FR-BOOKING-005` | `BR-BOOKING-001`–`BR-BOOKING-011` |
| Payment | `FR-PAYMENT-001`–`FR-PAYMENT-005` | `BR-PAYMENT-001`–`BR-PAYMENT-010` |
| Ticket | `FR-TICKET-001`–`FR-TICKET-003` | `BR-TICKET-001`–`BR-TICKET-005` |
| Dashboards | `FR-DASH-001`–`FR-DASH-003` | `BR-AUTH-004` |
| Audit and configuration | `FR-ADMIN-001` | `BR-DATA-005`, `BR-AUTH-006` |

---

## 3. Authorization Rules

1. **Server-side enforcement.** Every protected API endpoint checks
   authentication and permission on the server. Hiding a UI control is not a
   security control.
2. **Role from database.** The role is loaded from trusted server state. A role
   in a request body, query parameter, JWT claim, or local storage is ignored.
3. **Deny by default.** New endpoints start inaccessible until an explicit
   permission rule and tests exist.
4. **Object ownership.** Role permission and record ownership are separate
   checks. A passenger may have permission to view bookings but may view only
   their own.
5. **No existence leaks.** A request for another passenger's booking, ticket, or
   payment returns `404`, not `403`, when confirming existence would leak data.
6. **Immediate role changes.** Role changes take effect for subsequent
   authorization decisions. Sessions are re-evaluated or revoked where
   supported.
7. **Last administrator protection.** The system rejects demotion, disabling, or
   deletion of the last active administrator.
8. **Privileged audit.** User creation, role changes, account disabling, fare
   changes, policy changes, refunds, and payment review actions are audited.
9. **Operator minimisation.** Operators see passenger data only when needed for
   an operational task, and only within their scope.
10. **Administrator separation.** Administrator accounts are for administration,
    not passenger booking. This prevents mixing administrative and passenger
    data.
11. **No client trust.** Prices, payment status, ownership, availability, and
    role are never accepted from the client.
12. **Rate limiting.** Authentication, search, hold, booking, payment, and ticket
    verification endpoints are rate-limited.

---

## 4. Object Ownership Rules

| Resource | Owner | Passenger access | Operator access | Administrator access |
| --- | --- | --- | --- | --- |
| Profile | User | Own | Own | Own |
| Seat hold | Creating passenger | Own | No | No |
| Booking | Booking passenger | Own | Scoped manifest | All, audited |
| Payment | Booking passenger | Own status | No | All, audited |
| Ticket | Booking passenger | Own download | Verify only | Verify and audit |
| Audit event | Platform | No | No | Read |
| Catalog record | Platform | Read public data | Manage | Manage |
| Trip | Platform | Read public data | Manage | Manage |

Ownership rules:

- A hold can be used only by the passenger who created it.
- A booking belongs to the passenger who created it.
- A ticket inherits booking ownership.
- A payment record is visible to its booking owner in a safe, limited form.
- An operator may view a manifest for an operational trip but may not edit
  passenger details or download arbitrary tickets.
- An administrator may access records for administration, with audit.

---

## 5. Privileged Account Provisioning

### 5.1 Creation

- Only an administrator can create an operator or administrator account.
- The initial administrator is created through a controlled, documented
  bootstrap process, not public registration.
- The bootstrap process must not use a hardcoded password or committed secret.
- Privileged accounts require a unique email and a strong password.
- The creating administrator records a reason.

### 5.2 Role changes

- Roles are assigned from the approved role list only.
- A role change requires a reason and creates an audit record.
- The last active administrator cannot be demoted or disabled.
- A user cannot assign themselves a higher role.
- Role changes apply immediately.

### 5.3 Account disabling

- Disabling an account revokes its sessions where supported.
- Disabled accounts cannot authenticate.
- Disabling the last administrator is rejected.
- Re-enabling an account is audited.

---

## 6. Audit Requirements

Every privileged or security-relevant action records:

- Actor user ID and role.
- Action type.
- Target type and target ID.
- Timestamp in UTC.
- Outcome (success or failure).
- Reason, where required.
- Request ID for correlation.
- Safe metadata only; no passwords, tokens, card data, or unnecessary PII.

Audited actions include:

- Privileged account creation.
- Role assignment or revocation.
- Account disable or re-enable.
- Fare or policy changes.
- Trip publication, cancellation, or schedule exception.
- Refund and payment review actions.
- Ticket verification.
- Failed authorization attempts on sensitive endpoints.
- Configuration changes.

Audit records are append-only. They are not editable through the application.

---

## 7. Authorization Acceptance Criteria

| ID | Criterion |
| --- | --- |
| `AC-AUTHZ-001` | An unauthenticated request to a protected endpoint returns `401`. |
| `AC-AUTHZ-002` | A passenger requesting another passenger's booking receives `404`. |
| `AC-AUTHZ-003` | A passenger cannot create, update, or delete catalog or trip records. |
| `AC-AUTHZ-004` | A passenger cannot assign a role or change account status. |
| `AC-AUTHZ-005` | An operator cannot manage users, roles, fares, policies, or audit records. |
| `AC-AUTHZ-006` | An operator can manage only the operational records permitted by the matrix. |
| `AC-AUTHZ-007` | An administrator can access administrative functions, with audit. |
| `AC-AUTHZ-008` | The last active administrator cannot be demoted, disabled, or deleted. |
| `AC-AUTHZ-009` | Public registration cannot create an operator or administrator. |
| `AC-AUTHZ-010` | A client-supplied role or permission is ignored. |
| `AC-AUTHZ-011` | A disabled account cannot authenticate or use an existing session. |
| `AC-AUTHZ-012` | A role change takes effect on the next authorization decision. |
| `AC-AUTHZ-013` | A ticket can be downloaded only by its owner. |
| `AC-AUTHZ-014` | Ticket verification is limited to operators and administrators. |
| `AC-AUTHZ-015` | Sensitive denials and privileged actions are audited without secrets or unnecessary PII. |

---

## 8. Related Documents

- [`01-project-overview.md`](01-project-overview.md)
- [`02-software-requirements-specification.md`](02-software-requirements-specification.md)
- [`04-use-cases-and-user-stories.md`](04-use-cases-and-user-stories.md)
- [`05-mvp-scope.md`](05-mvp-scope.md)
