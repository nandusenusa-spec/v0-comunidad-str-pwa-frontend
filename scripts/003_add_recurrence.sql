-- Add recurrence columns to activities table
ALTER TABLE activities ADD COLUMN IF NOT EXISTS is_recurring boolean NOT NULL DEFAULT false;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS recurring_days text[] DEFAULT '{}';
