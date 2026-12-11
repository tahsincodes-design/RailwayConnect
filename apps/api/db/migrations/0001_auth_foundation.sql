-- =============================================================================
-- RailConnect — Authentication database foundation
-- =============================================================================
-- Target:        Better Auth 1.7.30 (core schema)
-- Status:        Reviewed migration, forward-only
-- Owner module:  auth
-- Applied by:    apps/api/scripts/db-migrate.ts (transactional, checksummed)
--
-- Creates:
--   public."user", public.session, public.account, public.verification
--   public.user_profiles (application-owned role/status)
--   public.user_role, public.user_status enums
--   indexes, foreign keys, role/status guard, profile bootstrap trigger
--
-- Safety:
--   * Non-destructive. No DROP, TRUNCATE, DELETE, or column rewrite.
--   * Aborts before creating anything if a legacy public.users table exists.
--   * Validates that any pre-existing table has the required Better Auth shape.
--   * Never prints or stores credentials.
--
-- Required Better Auth configuration (must match this DDL):
--   advanced: { database: { generateId: "uuid" } }
--   Do NOT add `role` to user.additionalFields. Role lives only in
--   public.user_profiles and is defaulted to PASSENGER here.
--
-- Generated core columns were derived from the Better Auth 1.7.30 schema
-- generator and then extended with application-owned integrity constraints.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 0. Preflight: refuse to create a second user table beside a legacy one.
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  IF to_regclass('public.users') IS NOT NULL THEN
    RAISE EXCEPTION
      'A legacy public.users table exists. Map its rows into public."user" before applying this migration; refusing to create a duplicate user table.';
  END IF;
END
$$;

-- -----------------------------------------------------------------------------
-- 1. Enums
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
      FROM pg_type t
      JOIN pg_namespace n ON n.oid = t.typnamespace
     WHERE n.nspname = 'public' AND t.typname = 'user_role'
  ) THEN
    CREATE TYPE public.user_role AS ENUM ('PASSENGER', 'OPERATOR', 'ADMIN');
  END IF;

  IF NOT EXISTS (
    SELECT 1
      FROM pg_type t
      JOIN pg_namespace n ON n.oid = t.typnamespace
     WHERE n.nspname = 'public' AND t.typname = 'user_status'
  ) THEN
    CREATE TYPE public.user_status AS ENUM ('ACTIVE', 'DISABLED');
  END IF;
END
$$;

-- -----------------------------------------------------------------------------
-- 2. Better Auth core tables (1.7.30 shape)
-- -----------------------------------------------------------------------------
-- Better Auth owns these tables. Column names intentionally stay camelCase to
-- match the adapter's field names; only the application-owned profile uses
-- snake_case.
CREATE TABLE IF NOT EXISTS public."user" (
  id              uuid        NOT NULL DEFAULT pg_catalog.gen_random_uuid(),
  name            text        NOT NULL,
  email           text        NOT NULL,
  "emailVerified" boolean     NOT NULL,
  image           text,
  "createdAt"     timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"     timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT user_pkey PRIMARY KEY (id),
  CONSTRAINT user_email_key UNIQUE (email),
  -- Better Auth may write an empty name (provider profile without a name
  -- claim), so name must stay unconstrained. Application Zod validates it.
  CONSTRAINT user_email_not_blank CHECK (length(btrim(email)) > 0)
);

CREATE TABLE IF NOT EXISTS public.session (
  id            uuid        NOT NULL DEFAULT pg_catalog.gen_random_uuid(),
  "expiresAt"   timestamptz NOT NULL,
  token         text        NOT NULL,
  "createdAt"   timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"   timestamptz NOT NULL,
  "ipAddress"   text,
  "userAgent"   text,
  "userId"      uuid        NOT NULL,
  CONSTRAINT session_pkey PRIMARY KEY (id),
  CONSTRAINT session_token_key UNIQUE (token),
  CONSTRAINT session_user_id_fkey
    FOREIGN KEY ("userId") REFERENCES public."user" (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.account (
  id                       uuid        NOT NULL DEFAULT pg_catalog.gen_random_uuid(),
  "accountId"              text        NOT NULL,
  "providerId"             text        NOT NULL,
  "userId"                 uuid        NOT NULL,
  "accessToken"            text,
  "refreshToken"           text,
  "idToken"                text,
  "accessTokenExpiresAt"   timestamptz,
  "refreshTokenExpiresAt"  timestamptz,
  scope                    text,
  password                 text,
  "createdAt"              timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"              timestamptz NOT NULL,
  CONSTRAINT account_pkey PRIMARY KEY (id),
  CONSTRAINT account_user_id_fkey
    FOREIGN KEY ("userId") REFERENCES public."user" (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.verification (
  id            uuid        NOT NULL DEFAULT pg_catalog.gen_random_uuid(),
  identifier    text        NOT NULL,
  value         text        NOT NULL,
  "expiresAt"   timestamptz NOT NULL,
  "createdAt"   timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"   timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT verification_pkey PRIMARY KEY (id)
);

-- -----------------------------------------------------------------------------
-- 3. Application-owned profile and authoritative role
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_profiles (
  user_id     uuid             NOT NULL,
  role        public.user_role   NOT NULL DEFAULT 'PASSENGER',
  status      public.user_status NOT NULL DEFAULT 'ACTIVE',
  phone       text,
  created_at  timestamptz      NOT NULL DEFAULT now(),
  updated_at  timestamptz      NOT NULL DEFAULT now(),
  CONSTRAINT user_profiles_pkey PRIMARY KEY (user_id),
  CONSTRAINT user_profiles_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES public."user" (id) ON DELETE CASCADE,
  CONSTRAINT user_profiles_phone_format
    CHECK (phone IS NULL OR phone = '' OR phone ~ '^[0-9+ ()-]{7,20}$')
);

-- -----------------------------------------------------------------------------
-- 4. Shape validation
-- -----------------------------------------------------------------------------
-- If a table already existed with an incompatible shape, CREATE TABLE IF NOT
-- EXISTS would silently skip it. Fail loudly instead of letting Better Auth
-- discover the mismatch at runtime.
DO $$
DECLARE
  expected record;
BEGIN
  FOR expected IN
    SELECT *
      FROM (VALUES
        ('user',         'id',                     'uuid',        'NO'),
        ('user',         'name',                   'text',        'NO'),
        ('user',         'email',                  'text',        'NO'),
        ('user',         'emailVerified',          'bool',        'NO'),
        ('user',         'image',                  'text',        'YES'),
        ('user',         'createdAt',              'timestamptz', 'NO'),
        ('user',         'updatedAt',              'timestamptz', 'NO'),
        ('session',      'id',                     'uuid',        'NO'),
        ('session',      'expiresAt',              'timestamptz', 'NO'),
        ('session',      'token',                  'text',        'NO'),
        ('session',      'createdAt',              'timestamptz', 'NO'),
        ('session',      'updatedAt',              'timestamptz', 'NO'),
        ('session',      'ipAddress',              'text',        'YES'),
        ('session',      'userAgent',              'text',        'YES'),
        ('session',      'userId',                 'uuid',        'NO'),
        ('account',      'id',                     'uuid',        'NO'),
        ('account',      'accountId',              'text',        'NO'),
        ('account',      'providerId',             'text',        'NO'),
        ('account',      'userId',                 'uuid',        'NO'),
        ('account',      'accessToken',            'text',        'YES'),
        ('account',      'refreshToken',           'text',        'YES'),
        ('account',      'idToken',                'text',        'YES'),
        ('account',      'accessTokenExpiresAt',   'timestamptz', 'YES'),
        ('account',      'refreshTokenExpiresAt',  'timestamptz', 'YES'),
        ('account',      'scope',                  'text',        'YES'),
        ('account',      'password',               'text',        'YES'),
        ('account',      'createdAt',              'timestamptz', 'NO'),
        ('account',      'updatedAt',              'timestamptz', 'NO'),
        ('verification', 'id',                     'uuid',        'NO'),
        ('verification', 'identifier',             'text',        'NO'),
        ('verification', 'value',                  'text',        'NO'),
        ('verification', 'expiresAt',              'timestamptz', 'NO'),
        ('verification', 'createdAt',              'timestamptz', 'NO'),
        ('verification', 'updatedAt',              'timestamptz', 'NO'),
        ('user_profiles','user_id',                'uuid',        'NO'),
        ('user_profiles','role',                   'user_role',   'NO'),
        ('user_profiles','status',                 'user_status', 'NO'),
        ('user_profiles','phone',                  'text',        'YES'),
        ('user_profiles','created_at',             'timestamptz', 'NO'),
        ('user_profiles','updated_at',             'timestamptz', 'NO')
      ) AS v(table_name, column_name, udt_name, is_nullable)
  LOOP
    IF NOT EXISTS (
      SELECT 1
        FROM information_schema.columns c
       WHERE c.table_schema = 'public'
         AND c.table_name = expected.table_name
         AND c.column_name = expected.column_name
         AND c.udt_name = expected.udt_name
         AND c.is_nullable = expected.is_nullable
    ) THEN
      RAISE EXCEPTION
        'Auth schema validation failed: public.% column % is missing, has the wrong type, or has the wrong nullability.',
        expected.table_name, expected.column_name;
    END IF;
  END LOOP;

  FOR expected IN
    SELECT *
      FROM (VALUES
        ('user',          'user_pkey',                    'p', NULL),
        ('user',          'user_email_key',               'u', NULL),
        ('user',          'user_email_not_blank',         'c', NULL),
        ('session',       'session_pkey',                 'p', NULL),
        ('session',       'session_token_key',            'u', NULL),
        ('session',       'session_user_id_fkey',         'f', 'c'),
        ('account',       'account_pkey',                 'p', NULL),
        ('account',       'account_user_id_fkey',         'f', 'c'),
        ('verification',  'verification_pkey',            'p', NULL),
        ('user_profiles', 'user_profiles_pkey',           'p', NULL),
        ('user_profiles', 'user_profiles_user_id_fkey',   'f', 'c'),
        ('user_profiles', 'user_profiles_phone_format',   'c', NULL)
      ) AS v(table_name, constraint_name, contype, delete_action)
  LOOP
    IF NOT EXISTS (
      SELECT 1
        FROM pg_constraint c
       WHERE c.conrelid = to_regclass(format('public.%I', expected.table_name))
         AND c.conname = expected.constraint_name
         AND c.contype::text = expected.contype
         AND (expected.delete_action IS NULL
              OR c.confdeltype::text = expected.delete_action)
    ) THEN
      RAISE EXCEPTION
        'Auth schema validation failed: constraint % on public.% is missing or has the wrong definition.',
        expected.constraint_name, expected.table_name;
    END IF;
  END LOOP;

  FOR expected IN
    SELECT unnest(ARRAY['user', 'session', 'account', 'verification']) AS table_name
  LOOP
    IF NOT EXISTS (
      SELECT 1
        FROM pg_attrdef d
        JOIN pg_attribute a ON a.attrelid = d.adrelid AND a.attnum = d.adnum
       WHERE d.adrelid = to_regclass(format('public.%I', expected.table_name))
         AND a.attname = 'id'
         AND pg_get_expr(d.adbin, d.adrelid) ILIKE '%gen_random_uuid%'
    ) THEN
      RAISE EXCEPTION
        'Auth schema validation failed: public.% id has no gen_random_uuid() default.',
        expected.table_name;
    END IF;
  END LOOP;
END
$$;

-- -----------------------------------------------------------------------------
-- 5. Indexes
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS session_userId_idx
  ON public.session ("userId");
CREATE INDEX IF NOT EXISTS session_expiresAt_idx
  ON public.session ("expiresAt");

CREATE INDEX IF NOT EXISTS account_userId_idx
  ON public.account ("userId");
-- Better Auth treats (providerId, accountId) as the external identity. It
-- detects duplicates at runtime; enforce the invariant in the database.
CREATE UNIQUE INDEX IF NOT EXISTS account_provider_identity_key
  ON public.account ("providerId", "accountId");

CREATE INDEX IF NOT EXISTS verification_identifier_idx
  ON public.verification (identifier);
CREATE INDEX IF NOT EXISTS verification_expiresAt_idx
  ON public.verification ("expiresAt");

CREATE INDEX IF NOT EXISTS user_profiles_role_idx
  ON public.user_profiles (role);
CREATE INDEX IF NOT EXISTS user_profiles_status_idx
  ON public.user_profiles (status);

-- -----------------------------------------------------------------------------
-- 6. Existing user records: one profile per user, never a duplicate table.
-- -----------------------------------------------------------------------------
INSERT INTO public.user_profiles (user_id)
SELECT u.id
  FROM public."user" u
  LEFT JOIN public.user_profiles p ON p.user_id = u.id
 WHERE p.user_id IS NULL
ON CONFLICT (user_id) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 7. Role/status escalation guard
-- -----------------------------------------------------------------------------
-- The guard is defense-in-depth. API authorization remains mandatory.
--
-- Public registration and Better Auth sign-up never set this GUC, so an
-- attempted privileged INSERT is forced back to PASSENGER/ACTIVE. A role or
-- status UPDATE is rejected unless an explicitly authorized, audited admin
-- transaction sets `railconnect.role_change_authorized` for that transaction.
CREATE OR REPLACE FUNCTION public.enforce_user_profile_privileges()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  -- Accept on/true/1 so a caller cannot silently fail on a truthy spelling.
  authorized boolean := coalesce(
    current_setting('railconnect.role_change_authorized', true),
    'off'
  ) ~* '^(on|true|1)$';
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NOT authorized THEN
      NEW.role := 'PASSENGER';
      NEW.status := 'ACTIVE';
    END IF;
    RETURN NEW;
  END IF;

  IF NOT authorized
     AND (NEW.role IS DISTINCT FROM OLD.role
          OR NEW.status IS DISTINCT FROM OLD.status) THEN
    RAISE EXCEPTION
      'user_profiles.role and user_profiles.status may only be changed by the audited administrative path'
      USING ERRCODE = '42501',
            HINT = 'BEGIN; SET LOCAL railconnect.role_change_authorized = ''on''; ... COMMIT;';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS user_profiles_enforce_privileges ON public.user_profiles;
CREATE TRIGGER user_profiles_enforce_privileges
  BEFORE INSERT OR UPDATE ON public.user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_user_profile_privileges();

DROP TRIGGER IF EXISTS user_profiles_set_updated_at ON public.user_profiles;
CREATE OR REPLACE FUNCTION public.set_user_profile_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER user_profiles_set_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_user_profile_updated_at();

-- Bootstrap a passenger profile for every new Better Auth user. The guard
-- forces PASSENGER/ACTIVE because the GUC is not set on the sign-up path.
CREATE OR REPLACE FUNCTION public.create_user_profile_for_new_user()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.user_profiles (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS user_create_profile ON public."user";
CREATE TRIGGER user_create_profile
  AFTER INSERT ON public."user"
  FOR EACH ROW
  EXECUTE FUNCTION public.create_user_profile_for_new_user();

-- -----------------------------------------------------------------------------
-- 8. Privilege hygiene and documentation
-- -----------------------------------------------------------------------------
-- Newly created tables have no PUBLIC grants, so this REVOKE is normally a
-- no-op. It is kept as an explicit statement of intent: once a dedicated
-- non-owner runtime role exists, only that role receives DML. The owning role
-- (local `postgres`) is exempt from grants and can still alter the schema, so
-- these privileges are not a substitute for the trigger guard.
REVOKE ALL PRIVILEGES ON TABLE
  public."user",
  public.session,
  public.account,
  public.verification,
  public.user_profiles
FROM PUBLIC;

COMMENT ON TABLE public."user" IS
  'Better Auth 1.7.30 core table. Never store the authorization role here; it lives in public.user_profiles.';
COMMENT ON TABLE public.user_profiles IS
  'Application-owned profile and authoritative role/status for a Better Auth user.';
COMMENT ON COLUMN public.user_profiles.role IS
  'Default PASSENGER. Changes require the audited administrative path and SET LOCAL railconnect.role_change_authorized = ''on''.';
COMMENT ON COLUMN public.user_profiles.status IS
  'Default ACTIVE. Changes require the audited administrative path.';

-- -----------------------------------------------------------------------------
-- 9. Migration marker
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  RAISE NOTICE 'RailConnect auth foundation applied: Better Auth 1.7.30 core + user_profiles.';
END
$$;
