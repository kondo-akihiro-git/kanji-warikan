-- ログイン中の計算履歴(最大20件)。スマホ・PCなど、どの端末からでも同じ履歴を見られるようにする
CREATE TABLE IF NOT EXISTS calc_history (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
