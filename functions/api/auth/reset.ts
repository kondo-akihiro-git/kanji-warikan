import type { Handler } from '../../_lib/types';
import { body, clientIp, fail, json, noteAttempt, sameOrigin, tooMany } from '../../_lib/http';
import { hashPassword, sha256Hex } from '../../_lib/crypto';
import { okPassword } from '../../_lib/validate';
import { logEvent } from '../../_lib/log';

export const onRequestPost: Handler = async (c) => {
  if (!sameOrigin(c.request)) return fail(403, 'forbidden');
  const b = (await body(c.request)) as { token?: unknown; password?: unknown } | null;
  if (typeof b?.token !== 'string' || !/^[0-9a-f]{64}$/.test(b.token) || !okPassword(b.password)) return fail(400, 'invalid');
  const ip = clientIp(c.request);
  if (await tooMany(c.env, 'reset', ip, 10, 900)) return fail(429, 'too_many');
  const th = await sha256Hex(b.token);
  const r = await c.env.DB.prepare('SELECT user_id FROM password_resets WHERE token_hash = ? AND expires > ?').bind(th, Math.floor(Date.now() / 1000)).first<{ user_id: string }>();
  if (!r) {
    await noteAttempt(c.env, 'reset', ip);
    return fail(400, 'invalid_token');
  }
  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE users SET pw = ?, verified = 1 WHERE id = ?').bind(await hashPassword(b.password), r.user_id),
    c.env.DB.prepare('DELETE FROM password_resets WHERE user_id = ?').bind(r.user_id),
    c.env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(r.user_id),
  ]);
  await logEvent(c.env, { type: 'pw_reset', userId: r.user_id });
  return json({ ok: true });
};
