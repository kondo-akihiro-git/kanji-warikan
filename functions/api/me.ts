import type { Handler } from '../_lib/types';
import { currentUser, fail, json, sameOrigin, setCookie } from '../_lib/http';

export const onRequestGet: Handler = async (c) => {
  const u = await currentUser(c);
  return u ? json({ email: u.email }) : fail(401, 'unauthorized');
};

/** アカウントと保存データを完全削除 */
export const onRequestDelete: Handler = async (c) => {
  if (!sameOrigin(c.request)) return fail(403, 'forbidden');
  const u = await currentUser(c);
  if (!u) return fail(401, 'unauthorized');
  await c.env.DB.batch([
    c.env.DB.prepare('DELETE FROM events WHERE user_id = ?').bind(u.id),
    c.env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id),
    c.env.DB.prepare('DELETE FROM users WHERE id = ?').bind(u.id),
  ]);
  return json({ ok: true }, 200, { 'Set-Cookie': setCookie('', 0) });
};
