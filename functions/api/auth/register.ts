import type { Handler } from '../../_lib/types';
import { body, clientIp, createSession, fail, json, noteAttempt, sameOrigin, tooMany } from '../../_lib/http';
import { hashPassword, randomId } from '../../_lib/crypto';
import { normEmail, okPassword } from '../../_lib/validate';
import { logEvent } from '../../_lib/log';
import { mailEnabled, sendVerify } from '../../_lib/mail';

export const onRequestPost: Handler = async (c) => {
  if (!sameOrigin(c.request)) return fail(403, 'forbidden');
  const b = (await body(c.request)) as { email?: unknown; password?: unknown } | null;
  const email = normEmail(b?.email);
  if (!email) return fail(400, 'invalid_email');
  if (!okPassword(b?.password)) return fail(400, 'invalid_password');
  const ip = clientIp(c.request);
  if (await tooMany(c.env, 'register', ip, 10, 3600)) return fail(429, 'too_many');
  await noteAttempt(c.env, 'register', ip);
  const site = new URL(c.request.url).origin;
  const pw = await hashPassword(b!.password as string);
  const now = Math.floor(Date.now() / 1000);
  const exists = await c.env.DB.prepare('SELECT id, verified FROM users WHERE email = ?').bind(email).first<{ id: string; verified: number }>();
  if (exists?.verified) return fail(409, 'email_taken');
  if (!mailEnabled(c.env)) {
    // メールを送れない環境(開発用)では確認なしで登録する
    const id = randomId();
    await c.env.DB.prepare('INSERT INTO users (id, email, pw, created_at, verified) VALUES (?, ?, ?, ?, 1)').bind(id, email, pw, now).run();
    await logEvent(c.env, { type: 'register', userId: id });
    return json({ email }, 201, { 'Set-Cookie': await createSession(c.env, id) });
  }
  // 確認前は登録待ち。同じアドレスで登録し直した場合(確認前)はパスワードを差し替えて確認メールを送り直す
  if (await tooMany(c.env, 'verify_mail', email, 3, 3600)) return fail(429, 'too_many');
  await noteAttempt(c.env, 'verify_mail', email);
  let id = exists?.id;
  if (id) await c.env.DB.prepare('UPDATE users SET pw = ? WHERE id = ?').bind(pw, id).run();
  else {
    id = randomId();
    await c.env.DB.prepare('INSERT INTO users (id, email, pw, created_at, verified) VALUES (?, ?, ?, ?, 0)').bind(id, email, pw, now).run();
    await logEvent(c.env, { type: 'register', userId: id });
  }
  await sendVerify(c.env, site, id, email);
  return json({ email, verify: true }, 202);
};
