-- ============================================================
-- 004_checkin_code_and_schedule.sql
-- Adds: checkin_code (6-digit host code) + recurring_schedule (per-day times)
-- Idempotent: safe to run multiple times.
-- ============================================================

-- 1. Add checkin_code column
ALTER TABLE public.activities ADD COLUMN IF NOT EXISTS checkin_code text;

-- 2. Backfill existing rows with random 6-digit codes
UPDATE public.activities
SET checkin_code = lpad(floor(random() * 1000000)::text, 6, '0')
WHERE checkin_code IS NULL;

-- 3. Set NOT NULL + default for new rows
ALTER TABLE public.activities ALTER COLUMN checkin_code SET NOT NULL;
ALTER TABLE public.activities ALTER COLUMN checkin_code SET DEFAULT lpad(floor(random() * 1000000)::text, 6, '0');

-- 4. Add recurring_schedule for per-day times
-- Format: [{"day": "monday", "time": "18:00"}, ...]
ALTER TABLE public.activities ADD COLUMN IF NOT EXISTS recurring_schedule jsonb DEFAULT '[]';
