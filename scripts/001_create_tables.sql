-- ComunidadSTR Database Schema
-- PostgreSQL / Supabase

-- Create enums for activity mode and membership status
CREATE TYPE activity_mode AS ENUM ('OPEN', 'STRUCTURED', 'COMPETITIVE');
CREATE TYPE membership_status AS ENUM ('joined', 'left');
CREATE TYPE checkin_method AS ENUM ('mock', 'gps', 'qr', 'peer', 'auto', 'retro');

-- 1) Activities table
CREATE TABLE IF NOT EXISTS public.activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  territory_id TEXT NOT NULL DEFAULT 'mvd',
  mode activity_mode NOT NULL DEFAULT 'OPEN',
  title TEXT NOT NULL,
  spot_name TEXT NOT NULL,
  starts_at TIMESTAMPTZ,
  description TEXT,
  capacity INT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2) Activity memberships table
CREATE TABLE IF NOT EXISTS public.activity_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_id UUID NOT NULL REFERENCES public.activities(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status membership_status NOT NULL DEFAULT 'joined',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(activity_id, user_id)
);

-- 3) Check-ins table
CREATE TABLE IF NOT EXISTS public.checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_id UUID NOT NULL REFERENCES public.activities(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  method checkin_method NOT NULL DEFAULT 'mock',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(activity_id, user_id)
);

-- Enable Row Level Security on all tables
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checkins ENABLE ROW LEVEL SECURITY;

-- RLS Policies for activities
-- Anyone authenticated can read activities
CREATE POLICY "activities_select_authenticated" ON public.activities
  FOR SELECT TO authenticated
  USING (true);

-- Authenticated users can insert activities
CREATE POLICY "activities_insert_authenticated" ON public.activities
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = created_by OR created_by IS NULL);

-- RLS Policies for activity_memberships
-- Users can read only their own memberships
CREATE POLICY "memberships_select_own" ON public.activity_memberships
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Users can insert only their own memberships
CREATE POLICY "memberships_insert_own" ON public.activity_memberships
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can update only their own memberships
CREATE POLICY "memberships_update_own" ON public.activity_memberships
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for checkins
-- Users can read only their own check-ins
CREATE POLICY "checkins_select_own" ON public.checkins
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Users can insert only their own check-ins
CREATE POLICY "checkins_insert_own" ON public.checkins
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_activities_territory ON public.activities(territory_id);
CREATE INDEX IF NOT EXISTS idx_activities_starts_at ON public.activities(starts_at);
CREATE INDEX IF NOT EXISTS idx_memberships_activity ON public.activity_memberships(activity_id);
CREATE INDEX IF NOT EXISTS idx_memberships_user ON public.activity_memberships(user_id);
CREATE INDEX IF NOT EXISTS idx_checkins_activity ON public.checkins(activity_id);
CREATE INDEX IF NOT EXISTS idx_checkins_user ON public.checkins(user_id);
