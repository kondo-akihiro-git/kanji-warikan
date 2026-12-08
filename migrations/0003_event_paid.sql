-- 実際に集金した(支払い済み)かどうか。集計は paid=1 のみ対象
ALTER TABLE events ADD COLUMN paid INTEGER NOT NULL DEFAULT 0;
