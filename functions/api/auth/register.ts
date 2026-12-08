import type { Handler } from '../../_lib/types';
import { body, clientIp, createSession, fail, json, noteAttempt, sameOrigin, tooMany } from '../../_lib/http';
import { hashPassword, randomId } from '../../_lib/crypto';
import { normEmail, okPassword } from '../../_lib/validate';
import { logEvent } from '../../_lib/log';
import { sendMail, welcomeMail } from '../../_lib/mail';

export const onRequestPost: Handler = async (c) => {
  if (!sameOrigin(c.request)) return fail(403, 'forbidden');
  const b = (await body(c.request)) as { email?: unknown; password?: unknown } | null;
  const email = normEmail(b?.email);
  if (!email) return fail(400, 'invalid_email');
  if (!okPassword(b?.password)) return fail(400, 'invalid_password');
  const ip = clientIp(c.request);
  if (await tooMany(c.env, 'register', ip, 10, 3600)) return fail(429, 'too_many');
  await noteAttempt(c.env, 'register', ip);
  const exists = await c.env.DB.prepare('SELECT 1 AS x FROM users WHERE email = ?').bind(email).first();
  if (exists) return fail(409, 'email_taken');
  const id = randomId();
  await c.env.DB.prepare('INSERT INTO users (id, email, pw, created_at) VALUES (?, ?, ?, ?)')
    .bind(id, email, await hashPassword(b!.password as string), Math.floor(Date.now() / 1000)).run();
  await logEvent(c.env, { type: 'register', userId: id });
  const m = welcomeMail(new URL(c.request.url).origin);
  await sendMail(c.env, email, m.subject, m.text);
  return json({ email }, 201, { 'Set-Cookie': await createSession(c.env, id) });
};
