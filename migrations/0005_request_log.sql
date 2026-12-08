-- APIへのアクセス記録(管理画面の「アクセス」用)。IPアドレス・個人を特定する情報は保存しない。30日で削除
CREATE TABLE IF NOT EXISTS reqlog (
  at INTEGER NOT NULL,
  method TEXT NOT NULL,
  path TEXT NOT NULL,
  status INTEGER NOT NULL,
  ms INTEGER NOT NULL,
  country TEXT,
  err TEXT
);
CREATE INDEX IF NOT EXISTS idx_reqlog_at ON reqlog(at);
CREATE INDEX IF NOT EXISTS idx_reqlog_status_at ON reqlog(status, at);
