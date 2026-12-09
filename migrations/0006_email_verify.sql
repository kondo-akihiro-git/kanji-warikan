-- メールアドレスの確認(登録時に確認メールのリンクを押してもらう)。既存の利用者は確認済み扱い
ALTER TABLE users ADD COLUMN verified INTEGER NOT NULL DEFAULT 1;
CREATE TABLE IF NOT EXISTS email_verifications (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ev_user ON email_verifications(user_id);
