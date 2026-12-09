DELETE FROM logs WHERE at < CAST(strftime('%s','now') AS INTEGER) - 90*86400;
DELETE FROM attempts WHERE at < CAST(strftime('%s','now') AS INTEGER) - 2*86400;
DELETE FROM sessions WHERE expires < CAST(strftime('%s','now') AS INTEGER);
DELETE FROM password_resets WHERE expires < CAST(strftime('%s','now') AS INTEGER);
-- 記録した飲み会は作成から5年で削除(プライバシーポリシー・マイページに明記)
DELETE FROM events WHERE created_at < CAST(strftime('%s','now') AS INTEGER) - 5*365*86400;
-- APIアクセス記録は30日
DELETE FROM reqlog WHERE at < CAST(strftime('%s','now') AS INTEGER) - 30*86400;
-- 確認メールのリンクが7日間押されなかった登録は削除(他人のアドレスでの登録を残さない)
DELETE FROM users WHERE verified = 0 AND created_at < CAST(strftime('%s','now') AS INTEGER) - 7*86400;
DELETE FROM email_verifications WHERE expires < CAST(strftime('%s','now') AS INTEGER);
