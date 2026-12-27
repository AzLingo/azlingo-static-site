ALTER TABLE review_tasks
  ADD COLUMN IF NOT EXISTS trashed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS trash_expires_at TIMESTAMPTZ;

ALTER TABLE review_tasks
  DROP CONSTRAINT IF EXISTS review_tasks_state_check;

ALTER TABLE review_tasks
  ADD CONSTRAINT review_tasks_state_check CHECK (state IN ('pending', 'approved', 'rejected', 'flagged', 'trashed'));
