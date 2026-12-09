import type { Handler } from '../_lib/types';
import { currentUser, fail, json, sameOrigin, setCookie } from '../_lib/http';
import { isAdminEmail } from '../_lib/admin';
import { DEFAULT_SETTINGS, parseSettings } from '../_lib/settings';
import { logEvent } from '../_lib/log';

export const onRequestGet: Handler = async (c) => {
  const u = await currentUser(c);
  // 未ログインは正常な状態なので200で返す(401だとブラウザの開発者画面に毎ページ赤いエラーが出るため)
  if (!u) return json({ email: null }, 200, { 'Set-Cookie': 'kw_in=; Path=/; Secure; SameSite=Lax; Max-Age=0' });
  const row = await c.env.DB.prepare('SELECT json FROM user_settings WHERE user_id = ?').bind(u.id).first<{ json: string }>();
  let settings = null;
  try { settings = row ? parseSettings(JSON.parse(row.json)) : null; } catch { settings = null; }
  return json({ email: u.email, admin: isAdminEmail(c.env.ADMIN_EMAILS, u.email), settings: settings ?? DEFAULT_SETTINGS, hasSettings: !!settings },
    200, { 'Set-Cookie': 'kw_in=1; Path=/; Secure; SameSite=Lax; Max-Age=2592000' });
};

/** アカウントと保存データを完全削除 */
export const onRequestDelete: Handler = async (c) => {
  if (!sameOrigin(c.request)) return fail(403, 'forbidden');
  const u = await currentUser(c);
  if (!u) return fail(401, 'unauthorized');
  await c.env.DB.batch([
    c.env.DB.prepare('DELETE FROM events WHERE user_id = ?').bind(u.id),
    c.env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id),
    c.env.DB.prepare('DELETE FROM user_settings WHERE user_id = ?').bind(u.id),
    c.env.DB.prepare('DELETE FROM calc_history WHERE user_id = ?').bind(u.id),
    c.env.DB.prepare('DELETE FROM password_resets WHERE user_id = ?').bind(u.id),
    c.env.DB.prepare('UPDATE logs SET user_id = NULL WHERE user_id = ?').bind(u.id),
    c.env.DB.prepare('DELETE FROM users WHERE id = ?').bind(u.id),
  ]);
  await logEvent(c.env, { type: 'account_delete' });
  return json({ ok: true }, 200, { 'Set-Cookie': setCookie('', 0) });
};
