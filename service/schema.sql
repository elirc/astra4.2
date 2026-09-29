CREATE TABLE IF NOT EXISTS reminders (
  id         TEXT PRIMARY KEY,
  owner      TEXT NOT NULL,
  title      TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 80),
  message    TEXT NOT NULL CHECK (length(message) <= 500),
  version    INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS reminders_owner ON reminders (owner, updated_at);
