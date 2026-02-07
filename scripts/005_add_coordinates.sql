-- Add optional latitude/longitude to activities for nearby filtering
ALTER TABLE public.activities ADD COLUMN IF NOT EXISTS latitude numeric;
ALTER TABLE public.activities ADD COLUMN IF NOT EXISTS longitude numeric;
