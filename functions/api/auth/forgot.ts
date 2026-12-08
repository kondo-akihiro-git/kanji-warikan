import type { Handler } from '../../_lib/types';
import { body, clientIp, fail, json, noteAttempt, sameOrigin, tooMany } from '../../_lib/http';
import { randomToken, sha256Hex } from '../../_lib/crypto';
import { normEmail } from '../../_lib/validate';
import { logEvent } from '../../_lib/log';
import { mailEnabled, resetMail, sendMail } from '../../_lib/mail';

/** パスワード再設定メールの送信。登録有無は応答から分からないようにする */
export const onRequestPost: Handler = async (c) => {
  if (!sameOrigin(c.request)) return fail(403, 'forbidden');
  if (!mailEnabled(c.env)) return fail(503, 'mail_disabled');
  const email = normEmail(((await body(c.request)) as { email?: unknown } | null)?.email);
  if (!email) return fail(400, 'invalid_email');
  const ip = clientIp(c.request);
  if (await tooMany(c.env, 'forgot', ip, 5, 3600) || (await tooMany(c.env, 'forgot', email, 3, 3600))) return fail(429, 'too_many');
  await noteAttempt(c.env, 'forgot', ip);
  await noteAttempt(c.env, 'forgot', email);
  const u = await c.env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first<{ id: string }>();
  if (u) {
    const token = randomToken();
    await c.env.DB.batch([
      c.env.DB.prepare('DELETE FROM password_resets WHERE user_id = ?').bind(u.id),
      c.env.DB.prepare('INSERT INTO password_resets (token_hash, user_id, expires) VALUES (?, ?, ?)').bind(await sha256Hex(token), u.id, Math.floor(Date.now() / 1000) + 3600),
    ]);
    await logEvent(c.env, { type: 'pw_reset_req', userId: u.id });
    const m = resetMail(new URL(c.request.url).origin, token);
    await sendMail(c.env, email, m.subject, m.text);
  }
  return json({ ok: true });
};
