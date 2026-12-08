-- 記録した飲み会の通貨(計算は1つの通貨だけで行う)。既存の記録は円
ALTER TABLE events ADD COLUMN currency TEXT NOT NULL DEFAULT 'JPY';
