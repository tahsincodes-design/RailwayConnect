# Authentication database foundation

- **Status:** Applied to the local development database (`railway_db`)
- **Target:** Better Auth **1.7.30** core schema
- **Migration:** [`migrations/0001_auth_foundation.sql`](migrations/0001_auth_foundation.sql)
- **Runner:** [`../scripts/db-migrate.ts`](../scripts/db-migrate.ts)
- **Owner module:** `auth`

This migration creates the Better Auth core tables and the application-owned
profile table that holds the authoritative authorization role.

It is **non-destructive**. It does not drop, truncate, delete, or rewrite
existing data, and it does not touch `bookings`, `payments`, or `trains`.

---

## 1. What is created

| Object | Owner | Purpose |
| --- | --- | --- |
| `public."user"` | Better Auth | Identity record |
| `public.session` | Better Auth | Server-side sessions (revocation by deleting the row) |
| `public.account` | Better Auth | Credential/OAuth accounts; password hash lives here |
| `public.verification` | Better Auth | Verification and reset tokens |
| `public.user_profiles` | Application | Role, status, phone, timestamps |
| `public.user_role` | Application | `PASSENGER`, `OPERATOR`, `ADMIN` |
| `public.user_status` | Application | `ACTIVE`, `DISABLED` |
| `public.schema_migrations` | Runner | Applied migration versions and checksums |

Better Auth-owned tables keep Better Auth's canonical camelCase column names.
Only `user_profiles` uses the project's snake_case convention. Do not add a
`role` column to `public."user"`.

---

## 2. Required Better Auth configuration

The migration uses `uuid` primary keys with a database default of
`gen_random_uuid()`. Better Auth 1.7.30 must be configured to match:

```ts
betterAuth({
  database: pool, // the existing pg Pool from src/config/db.ts
  advanced: {
    database: {
      generateId: "uuid",
    },
  },
  // Do NOT add role to user.additionalFields.
  // Role lives only in public.user_profiles.
});
```

Without `generateId: "uuid"`, Better Auth 1.7.30 generates 32-character text
IDs and inserts fail against the `uuid` columns. This setting is part of the
schema contract, not an optional optimization.

If the project later decides to use text IDs instead, that is a new migration
and a new ADR; do not edit this applied file.

---

## 3. Role and status safety

- `user_profiles.role` defaults to `PASSENGER` in the database.
- A new Better Auth user gets a `PASSENGER` / `ACTIVE` profile automatically
  through the `user_create_profile` trigger.
- Existing `public."user"` rows are backfilled with a profile before triggers
  are installed.
- `user_profiles_enforce_privileges` forces `PASSENGER` / `ACTIVE` on any
  insert that did not come from an explicitly authorized path.
- Any role or status **update** is rejected unless the transaction sets:

```sql
SET LOCAL railconnect.role_change_authorized = 'on';
```

The future admin service must wrap a role change in the same transaction as the
audit record:

```sql
BEGIN;

SET LOCAL railconnect.role_change_authorized = 'on';

UPDATE public.user_profiles
   SET role = 'OPERATOR'
 WHERE user_id = $1;

-- Insert the audit_logs row here, in this same transaction, once the audit
-- table exists.

COMMIT;
```

Use `SET LOCAL` only, inside an explicit transaction. Never use session-level
`SET`: with a pooled connection it survives the transaction and would authorize
a later request. If the pool is reused across code paths, configure
`DISCARD ALL` (or `RESET ALL`) when a connection is returned to the pool. This
is a defense-in-depth guard, not a substitute for least-privilege database
roles; see §6.

The trigger is defense-in-depth. It does **not** replace backend authentication,
authorization, ownership checks, or audit logging (`SEC-006`, `SEC-008`,
`SEC-022`).

Public registration must never send a role. Better Auth sign-up does not set
`railconnect.role_change_authorized`, so a malicious insert cannot create an
`OPERATOR` or `ADMIN` profile.

---

## 4. Running the migration

### 4.1 Prerequisites

1. `apps/api/.env` contains the database settings used by
   `apps/api/src/config/db.ts` (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`,
   `DB_NAME`). Never commit this file and never paste its values into logs or
   reports.
2. You are connected to an authorized development database. The migration
   aborts if a legacy `public.users` table exists.
3. Install dependencies in `apps/api` if they are not installed yet.

### 4.2 Apply

From `apps/api`:

```bash
npm run db:migrate
```

The runner:

1. Creates `public.schema_migrations` if needed.
2. Reads `db/migrations/*.sql` in filename order.
3. Skips files already recorded with the same checksum.
4. Runs each new file inside one transaction under a PostgreSQL advisory lock,
   so two concurrent runs cannot interleave.
5. Records the version and SHA-256 checksum after success.
6. Rolls the whole file back on any error.

Checksums are computed over LF-normalized text. `.gitattributes` pins
`*.sql` to `eol=lf`, so a Windows checkout cannot make an applied migration look
edited.

It never prints connection settings or credentials.

### 4.3 Verify

```bash
npm run db:migrate
```

A second run must report `skip ... (already applied)`.

Once `better-auth` is installed in the API package, verify compatibility with
the official CLI using the same configuration the API will use:

```bash
npx auth@1.7.30 check schema --config <path-to-auth-config>
```

The check reads the live database and reports missing columns or type
mismatches. It does not apply changes.

`check schema` is necessary but **not sufficient**. Better Auth 1.7.30 treats
`uuid` as a valid string type, so it can pass while `generateId` is omitted and
every insert then fails at runtime. Add a real email/password sign-up, sign-in,
and session smoke test against a disposable database after installing
`better-auth`. The insert must be rejected if the configuration and schema
disagree.

### 4.4 Manual application (fallback)

Prefer the runner. If `tsx` is unavailable, apply with `psql` and record the
checksum manually:

```bash
psql -v ON_ERROR_STOP=1 --single-transaction \
  -f db/migrations/0001_auth_foundation.sql
```

Then insert the row that the runner would have written:

```sql
INSERT INTO public.schema_migrations (version, checksum)
VALUES ('0001_auth_foundation.sql', '<sha256-of-the-file>');
```

Use PowerShell `Get-FileHash -Algorithm SHA256` or `sha256sum` to compute the
checksum, then **normalize line endings to LF before hashing** if the file has
CRLF. `.gitattributes` pins `*.sql` to `eol=lf`, so a normal checkout already
matches. Do not skip the checksum record: the runner rejects edited applied
files.

---

## 5. Rules for future changes

- Migrations are forward-only. Never edit an applied file; add a new one.
- No destructive SQL without explicit owner approval: no `DROP TABLE`,
  `TRUNCATE`, `DELETE`, or type rewrite of populated columns.
- Do not add `role` to `public."user"` or to Better Auth
  `user.additionalFields`.
- Keep `public.user_profiles` as the only source of authorization roles.
- Run against a direct, least-privilege migration credential in deployed
  environments, never a pooled runtime credential. The current runner reuses
  the development `pg` pool configuration; adapting it to `DIRECT_URL` is part
  of the deployment milestone.
- Test auth flows against a disposable database before touching shared data.

---

## 6. Known limitations

- `better-auth` is **not installed** in `apps/api/package.json` yet. The SQL is
  generated from the published 1.7.30 schema and must be re-verified with
  `auth@1.7.30 check schema` after installation, followed by a real sign-up /
  sign-in smoke test (see §4.3).
- The database role used locally is `postgres`. Column-level privilege
  separation for role changes is therefore enforced by the trigger, not by
  PostgreSQL grants. A dedicated API role and a separate admin role are a
  deployment-hardening task.
- No `GRANT` is issued to a runtime role. When the API stops connecting as the
  table owner, a follow-up migration must grant `SELECT, INSERT, UPDATE, DELETE`
  on the five auth tables to that role, and grant `UPDATE` on
  `user_profiles (role, status)` only to the audited administrative path.
  Missing this makes Better Auth fail with `permission denied` at M13.
- The trigger cannot verify that an `audit_logs` row was written because the
  audit table does not exist yet. Until it does, the admin service must write the
  audit row in the same transaction; the database cannot enforce that.
- The existing `pg` pool does not reset session state on release. Until it does,
  SQL-level role changes must use `SET LOCAL` in an explicit transaction and no
  code path may issue a session-level `SET`.
- The migration stores only the Better Auth core schema. Plugin tables (for
  example two-factor authentication) are deliberately absent and require their
  own review before use.
