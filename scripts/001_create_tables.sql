-- ============================================================
-- ComunidadSTR  001_create_tables.sql
-- Idempotent: safe to run multiple times.
-- Creates enums, tables, and indexes.
-- ============================================================

-- Enums (idempotent via EXCEPTION handler)
DO $$ BEGIN CREATE TYPE activity_mode     AS ENUM ('OPEN','STRUCTURED','COMPETITIVE'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE membership_status AS ENUM ('joined','left');                   EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE checkin_method    AS ENUM ('mock','gps','qr','peer','auto','retro'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE user_role         AS ENUM ('user','admin');                    EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- profiles
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id         UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email      TEXT        NOT NULL,
  role       user_role   NOT NULL DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- activities
-- ============================================================
CREATE TABLE IF NOT EXISTS public.activities (
  id           UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  territory_id TEXT          NOT NULL DEFAULT 'mvd',
  mode         activity_mode NOT NULL DEFAULT 'OPEN',
  title        TEXT          NOT NULL,
  spot_name    TEXT          NOT NULL,
  starts_at    TIMESTAMPTZ,
  description  TEXT,
  capacity     INT,
  created_by   UUID          REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- ============================================================
-- activity_memberships
-- ============================================================
CREATE TABLE IF NOT EXISTS public.activity_memberships (
  id          UUID              PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_id UUID              NOT NULL REFERENCES public.activities(id) ON DELETE CASCADE,
  user_id     UUID              NOT NULL REFERENCES auth.users(id)       ON DELETE CASCADE,
  status      membership_status NOT NULL DEFAULT 'joined',
  created_at  TIMESTAMPTZ       NOT NULL DEFAULT now(),
  UNIQUE(activity_id, user_id)
);

-- ============================================================
-- checkins
-- ============================================================
CREATE TABLE IF NOT EXISTS public.checkins (
  id          UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_id UUID           NOT NULL REFERENCES public.activities(id) ON DELETE CASCADE,
  user_id     UUID           NOT NULL REFERENCES auth.users(id)       ON DELETE CASCADE,
  method      checkin_method NOT NULL DEFAULT 'mock',
  created_at  TIMESTAMPTZ    NOT NULL DEFAULT now(),
  UNIQUE(activity_id, user_id)
);

-- ============================================================
-- Indexes
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_profiles_email       ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_activities_territory  ON public.activities(territory_id);
CREATE INDEX IF NOT EXISTS idx_activities_starts_at  ON public.activities(starts_at);
CREATE INDEX IF NOT EXISTS idx_memberships_activity  ON public.activity_memberships(activity_id);
CREATE INDEX IF NOT EXISTS idx_memberships_user      ON public.activity_memberships(user_id);
CREATE INDEX IF NOT EXISTS idx_checkins_activity     ON public.checkins(activity_id);
CREATE INDEX IF NOT EXISTS idx_checkins_user         ON public.checkins(user_id);
