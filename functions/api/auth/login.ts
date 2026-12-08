import type { Handler } from '../../_lib/types';
import { body, clientIp, createSession, fail, json, noteAttempt, sameOrigin, tooMany } from '../../_lib/http';
import { verifyPassword } from '../../_lib/crypto';
import { normEmail } from '../../_lib/validate';
import { logEvent } from '../../_lib/log';

export const onRequestPost: Handler = async (c) => {
  if (!sameOrigin(c.request)) return fail(403, 'forbidden');
  const b = (await body(c.request)) as { email?: unknown; password?: unknown } | null;
  const email = normEmail(b?.email);
  if (!email || typeof b?.password !== 'string' || b.password.length > 128) return fail(400, 'invalid');
  const keys = [`${email}`, clientIp(c.request)];
  for (const k of keys) if (await tooMany(c.env, 'login', k, 10, 900)) return fail(429, 'too_many');
  const u = await c.env.DB.prepare('SELECT id, pw FROM users WHERE email = ?').bind(email).first<{ id: string; pw: string }>();
  // ユーザー有無でレスポンス時間が変わらないようダミー検証も行う
  const DUMMY = 'pbkdf2$100000$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';
  const matched = await verifyPassword(b.password, u ? u.pw : DUMMY);
  const ok = !!u && matched;
  if (!u || !ok) {
    for (const k of keys) await noteAttempt(c.env, 'login', k);
    await logEvent(c.env, { type: 'login_fail', userId: u?.id ?? null });
    return fail(401, 'bad_credentials');
  }
  await c.env.DB.prepare('UPDATE users SET last_login = ?, login_count = login_count + 1 WHERE id = ?').bind(Math.floor(Date.now() / 1000), u.id).run();
  await logEvent(c.env, { type: 'login', userId: u.id });
  return json({ email }, 200, { 'Set-Cookie': await createSession(c.env, u.id) });
};
