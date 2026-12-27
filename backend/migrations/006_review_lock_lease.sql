ALTER TABLE review_tasks
  ADD COLUMN IF NOT EXISTS lock_expires_at TIMESTAMPTZ;

-- Expire any stale locks older than 5 minutes
UPDATE review_tasks
SET assigned_to = NULL, assigned_at = NULL, lock_expires_at = NULL
WHERE state = 'pending' AND assigned_to IS NOT NULL AND lock_expires_at IS NULL;
