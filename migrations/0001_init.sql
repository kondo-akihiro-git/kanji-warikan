CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  pw TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  event_date TEXT NOT NULL,
  expense INTEGER NOT NULL,
  people INTEGER NOT NULL,
  organizers INTEGER NOT NULL,
  discount INTEGER NOT NULL,
  profit_mode TEXT NOT NULL,
  profit_target INTEGER NOT NULL,
  unit INTEGER NOT NULL,
  guest_price INTEGER NOT NULL,
  organizer_price INTEGER NOT NULL,
  base_price INTEGER NOT NULL,
  collected INTEGER NOT NULL,
  profit INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_events_user_date ON events(user_id, event_date);
CREATE TABLE IF NOT EXISTS attempts (
  kind TEXT NOT NULL,
  key TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_attempts ON attempts(kind, key, at);
