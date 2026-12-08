import type { Handler } from '../../_lib/types';
import { COOKIE, body, cookieOf, currentUser, fail, json, sameOrigin } from '../../_lib/http';
import { hashPassword, sha256Hex, verifyPassword } from '../../_lib/crypto';
import { okPassword } from '../../_lib/validate';
import { logEvent } from '../../_lib/log';
import { noteAttempt, tooMany } from '../../_lib/http';

/** ログイン中のパスワード変更(現在のパスワード必須)。他の端末のセッションは破棄 */
export const onRequestPost: Handler = async (c) => {
  if (!sameOrigin(c.request)) return fail(403, 'forbidden');
  const u = await currentUser(c);
  if (!u) return fail(401, 'unauthorized');
  const b = (await body(c.request)) as { current?: unknown; password?: unknown } | null;
  if (typeof b?.current !== 'string' || !okPassword(b.password)) return fail(400, 'invalid_password');
  if (await tooMany(c.env, 'pwchange', u.id, 5, 900)) return fail(429, 'too_many');
  const row = await c.env.DB.prepare('SELECT pw FROM users WHERE id = ?').bind(u.id).first<{ pw: string }>();
  if (!row || !(await verifyPassword(b.current, row.pw))) {
    await noteAttempt(c.env, 'pwchange', u.id);
    return fail(401, 'bad_credentials');
  }
  const keep = await sha256Hex(cookieOf(c.request, COOKIE) ?? '');
  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE users SET pw = ? WHERE id = ?').bind(await hashPassword(b.password), u.id),
    c.env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?').bind(u.id, keep),
  ]);
  await logEvent(c.env, { type: 'pw_change', userId: u.id });
  return json({ ok: true });
};
