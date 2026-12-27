/**
 * 001_init.sql — core schema for AzLingo backend.
 *
 * Tables:
 *   migrations        — schema migration bookkeeping (created by the runner)
 *   contact_messages  — "Contact us" form submissions
 *   demo_requests     — "Request a demo" / talk-to-sales leads
 *   newsletter_subs   — newsletter subscribers
 *   audit_log         — lightweight activity log
 */

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── Contact messages ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS contact_messages (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT        NOT NULL CHECK (length(btrim(name)) BETWEEN 2 AND 120),
  email       TEXT        NOT NULL CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  company     TEXT,
  subject     TEXT,
  message     TEXT        NOT NULL CHECK (length(btrim(message)) BETWEEN 5 AND 5000),
  locale      TEXT        NOT NULL DEFAULT 'az' CHECK (locale IN ('az', 'en', 'ru')),
  status      TEXT        NOT NULL DEFAULT 'new'
                    CHECK (status IN ('new', 'in_progress', 'resolved', 'spam')),
  ip          INET,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_messages_email   ON contact_messages (lower(email));

-- ── Demo / sales leads ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS demo_requests (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT        NOT NULL CHECK (length(btrim(name)) BETWEEN 2 AND 120),
  email       TEXT        NOT NULL CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  company     TEXT,
  phone       TEXT,
  plan        TEXT        CHECK (plan IS NULL OR plan IN ('Free', 'Pro', 'Business', 'On-Prem')),
  message     TEXT,
  locale      TEXT        NOT NULL DEFAULT 'az' CHECK (locale IN ('az', 'en', 'ru')),
  status      TEXT        NOT NULL DEFAULT 'new'
                    CHECK (status IN ('new', 'contacted', 'qualified', 'won', 'lost')),
  source      TEXT        NOT NULL DEFAULT 'website',
  ip          INET,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_demo_requests_status ON demo_requests (status, created_at DESC);

-- ── Newsletter subscribers ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS newsletter_subs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email       TEXT        NOT NULL UNIQUE CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  locale      TEXT        NOT NULL DEFAULT 'az' CHECK (locale IN ('az', 'en', 'ru')),
  confirmed   BOOLEAN     NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Audit log ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_log (
  id          BIGSERIAL PRIMARY KEY,
  entity      TEXT        NOT NULL,
  entity_id   TEXT,
  action      TEXT        NOT NULL,
  actor       TEXT,
  details     JSONB       NOT NULL DEFAULT '{}'::jsonb,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_log_entity ON audit_log (entity, created_at DESC);

-- ── updated_at trigger ───────────────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_contact_messages_updated ON contact_messages;
CREATE TRIGGER trg_contact_messages_updated
  BEFORE UPDATE ON contact_messages
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_demo_requests_updated ON demo_requests;
CREATE TRIGGER trg_demo_requests_updated
  BEFORE UPDATE ON demo_requests
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
