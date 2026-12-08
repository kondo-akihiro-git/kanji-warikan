ALTER TABLE users ADD COLUMN last_login INTEGER;
ALTER TABLE users ADD COLUMN login_count INTEGER NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS user_settings (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  json TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS password_resets (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at INTEGER NOT NULL,
  type TEXT NOT NULL,
  user_id TEXT,
  anon TEXT,
  path TEXT,
  lang TEXT,
  meta TEXT
);
CREATE INDEX IF NOT EXISTS idx_logs_at ON logs(at);
CREATE INDEX IF NOT EXISTS idx_logs_type_at ON logs(type, at);
CREATE INDEX IF NOT EXISTS idx_logs_user ON logs(user_id, at);
