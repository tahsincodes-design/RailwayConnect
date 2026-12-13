# First Administrator Bootstrap

- **Status:** Proposed — **not executed**
- **Last updated:** 2026-12-13
- **Owner:** `development/authentication-engineer` with `quality/security-engineer`
- **Related:** [`../03-user-roles-and-permissions.md`](../03-user-roles-and-permissions.md) §5,
  [`../../apps/api/db/README.md`](../../apps/api/db/README.md) §3,
  [`checklist.md`](checklist.md), [`AGENTS.md`](../../AGENTS.md) §4, §9

> **No administrator has been provisioned.** This document records the approved
> strategy only. Running any step below requires explicit, written owner
> authorization for a named environment and a named account. Public registration
> always creates `PASSENGER` accounts and must never be modified to do otherwise.

---

## 1. Why a separate bootstrap exists

Roles live only in `public.user_profiles` (`PASSENGER` / `OPERATOR` / `ADMIN`).
Registration creates a `PASSENGER`/`ACTIVE` profile through the database trigger
in `0001_auth_foundation.sql`. The trigger rejects any role or status change made
outside an explicitly authorized transaction:

```text
role/status UPDATE without SET LOCAL railconnect.role_change_authorized = 'on'
  -> rejected by user_profiles_enforce_privileges
```

There is intentionally **no** public or authenticated API that changes a role,
and **no** role-management UI. This is not an omission; a public role-changing
endpoint would be a privilege-escalation hole. The first administrator is
therefore created by a controlled, out-of-band, audited procedure.

---

## 2. Non-negotiable rules

1. **No hardcoded credentials.** The account password is chosen interactively by
   the owner, or supplied from an environment variable that is never committed,
   logged, or echoed. It is never stored in a script, migration, seed, or test.
2. **No public path.** Registration, the auth API, and the web UI never accept a
   role. The `registerSchema` is `.strict()` and rejects `role`/`status`
   (`apps/api/src/modules/auth/auth.validation.ts`, tested by
   `test/auth/registration-privilege.test.ts`).
3. **Normal account first.** The future administrator is created as an ordinary
   passenger through the real registration flow, so Better Auth owns the password
   hash, session rows, and email uniqueness.
4. **Promotion is a transaction.** The role update and its audit record run in one
   transaction with `SET LOCAL railconnect.role_change_authorized = 'on'`. Session
   level `SET` is forbidden (pooled connections leak it).
5. **Least privilege.** The bootstrap runs with a migration/superuser credential
   only when no audited admin service exists yet. Once the admin module ships, it
   is the only path.
6. **Synthetic environment only.** Never bootstrap a production administrator
   without a separate, approved deployment runbook.

---

## 3. Procedure (do not run without authorization)

### 3.1 Create the account normally

1. Register a passenger account through `/register` using the intended
   administrator email and a strong, unique password (12–128 characters).
2. Confirm the account can sign in and that `user_profiles.role` is `PASSENGER`.

### 3.2 Promote it in one transaction

Run as a database operator against the authorized environment only. Supply the
user id out of band; do not paste a password into SQL.

```sql
BEGIN;

SET LOCAL railconnect.role_change_authorized = 'on';

UPDATE public.user_profiles
   SET role = 'ADMIN',
       updated_at = NOW()
 WHERE user_id = $1        -- the intended administrator's user id
   AND role = 'PASSENGER'; -- refuse to re-promote or skip

-- Insert the audit_logs row in this same transaction once the audit table
-- exists. Until then, record the action in the change log referenced below.

COMMIT;
```

Verify exactly one row changed. If `UPDATE 0`, stop: the user id is wrong or the
account is already privileged.

### 3.3 Verify

1. Sign in again. `GET /api/v1/auth/session` must now report `role: "ADMIN"`.
2. The role is re-read from the database on every request, so an old session
   cannot keep a stale role.
3. Visit `/admin`; it must render. Visit `/dashboard` and `/operator`; the guard
   must redirect to `/admin` (no implicit hierarchy).
4. Remove the temporary credential material from the operator's shell history.

---

## 4. Rollback

Demotion uses the same guarded transaction with `role = 'PASSENGER'`. Never
delete a confirmed account or its audit trail. The last active administrator
must not be demoted (`docs/03-user-roles-and-permissions.md` §5.2); check the
count first.

---

## 5. What this milestone does **not** do

- It does not create, seed, or promote any account.
- It does not add a role-change API or admin UI.
- It does not weaken the registration schema or the database trigger.
- It does not enable role changes through environment variables at runtime.

When the `admin` module lands, it owns role changes with an audit record and the
same `SET LOCAL` guard. This document then becomes the one-time exception for the
very first administrator.
