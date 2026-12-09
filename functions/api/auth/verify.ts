import type { Handler } from '../../_lib/types';
import { body, clientIp, createSession, fail, json, noteAttempt, sameOrigin, tooMany } from '../../_lib/http';
import { sha256Hex } from '../../_lib/crypto';
import { logEvent } from '../../_lib/log';

/** 確認メールのリンクを開いたとき: 登録を完了してログインする */
export const onRequestPost: Handler = async (c) => {
  if (!sameOrigin(c.request)) return fail(403, 'forbidden');
  const b = (await body(c.request)) as { token?: unknown } | null;
  if (typeof b?.token !== 'string' || !/^[0-9a-f]{64}$/.test(b.token)) return fail(400, 'invalid_token');
  const ip = clientIp(c.request);
  if (await tooMany(c.env, 'verify', ip, 10, 900)) return fail(429, 'too_many');
  const r = await c.env.DB.prepare('SELECT v.user_id AS id, u.email AS email FROM email_verifications v JOIN users u ON u.id = v.user_id WHERE v.token_hash = ? AND v.expires > ?')
    .bind(await sha256Hex(b.token), Math.floor(Date.now() / 1000)).first<{ id: string; email: string }>();
  if (!r) {
    await noteAttempt(c.env, 'verify', ip);
    return fail(400, 'invalid_verify');
  }
  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE users SET verified = 1, last_login = ?, login_count = login_count + 1 WHERE id = ?').bind(Math.floor(Date.now() / 1000), r.id),
    c.env.DB.prepare('DELETE FROM email_verifications WHERE user_id = ?').bind(r.id),
  ]);
  await logEvent(c.env, { type: 'verify', userId: r.id });
  return json({ email: r.email }, 200, { 'Set-Cookie': await createSession(c.env, r.id) });
};
