DELETE FROM logs WHERE at < CAST(strftime('%s','now') AS INTEGER) - 90*86400;
DELETE FROM attempts WHERE at < CAST(strftime('%s','now') AS INTEGER) - 2*86400;
DELETE FROM sessions WHERE expires < CAST(strftime('%s','now') AS INTEGER);
DELETE FROM password_resets WHERE expires < CAST(strftime('%s','now') AS INTEGER);
