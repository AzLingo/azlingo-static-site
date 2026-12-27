-- Individual reviewer accounts, task ownership, and progress events.
CREATE TABLE IF NOT EXISTS reviewer_accounts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username        TEXT NOT NULL UNIQUE CHECK (username = lower(username) AND length(username) BETWEEN 3 AND 40),
  display_name    TEXT NOT NULL CHECK (length(btrim(display_name)) BETWEEN 1 AND 100),
  password_hash   TEXT NOT NULL,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_by      TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login_at   TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS review_tasks (
  task_id         TEXT PRIMARY KEY,
  video_id        TEXT NOT NULL,
  clip_path       TEXT NOT NULL,
  title           TEXT,
  assigned_to     TEXT,
  state           TEXT NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'approved', 'rejected')),
  assigned_at     TIMESTAMPTZ,
  completed_at    TIMESTAMPTZ,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_review_tasks_assigned_state ON review_tasks (assigned_to, state);

CREATE TABLE IF NOT EXISTS review_activity (
  id                BIGSERIAL PRIMARY KEY,
  reviewer_username TEXT NOT NULL,
  task_id           TEXT NOT NULL,
  event_type        TEXT NOT NULL CHECK (event_type IN ('opened', 'listened', 'verified', 'edited', 'rejected')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  details           JSONB NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (reviewer_username, task_id, event_type)
);
CREATE INDEX IF NOT EXISTS idx_review_activity_user_event ON review_activity (reviewer_username, event_type, created_at DESC);
