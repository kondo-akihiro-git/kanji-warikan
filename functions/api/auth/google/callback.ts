import type { Handler } from '../../../_lib/types';
import { clientIp, cookieOf, createSession, noteAttempt, tooMany } from '../../../_lib/http';
import { randomId } from '../../../_lib/crypto';
import { checkIdToken, googleEnabled, OAUTH_COOKIE, redirectUri } from '../../../_lib/google';
import { normEmail } from '../../../_lib/validate';
import { logEvent } from '../../../_lib/log';

const clear = `${OAUTH_COOKIE}=; Path=/api/auth/google; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
const back = (req: Request, q: string, session?: string) => {
  const h = new Headers({ Location: new URL(`/account/${q}`, req.url).toString(), 'Cache-Control': 'no-store' });
  if (session) h.append('Set-Cookie', session); // セッションを先頭に(ログイン目印Cookieの付与に使う)
  h.append('Set-Cookie', clear);
  return new Response(null, { status: 302, headers: h });
};

/** Googleから戻ってきたところ。合言葉を照合→コードをトークンに交換→確認済みメールでログイン(なければ登録) */
export const onRequestGet: Handler = async (c) => {
  const req = c.request;
  if (!googleEnabled(c.env)) return back(req, '?e=google_off');
  const ip = clientIp(req);
  if (await tooMany(c.env, 'google', ip, 20, 900)) return back(req, '?e=too_many');
  const url = new URL(req.url);
  const [state, verifier] = (cookieOf(req, OAUTH_COOKIE) || '').split('.');
  const code = url.searchParams.get('code');
  if (!state || !verifier || !code || url.searchParams.get('state') !== state) {
    await noteAttempt(c.env, 'google', ip);
    return back(req, url.searchParams.get('error') ? '' : '?e=google');
  }
  let idToken: unknown;
  try {
    const r = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code, client_id: c.env.GOOGLE_CLIENT_ID!, client_secret: c.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: redirectUri(req), grant_type: 'authorization_code', code_verifier: verifier }),
    });
    idToken = r.ok ? ((await r.json()) as { id_token?: unknown }).id_token : null;
  } catch {
    idToken = null;
  }
  const info = typeof idToken === 'string' ? checkIdToken(idToken, c.env.GOOGLE_CLIENT_ID!) : null;
  const email = normEmail(info?.email);
  if (!email) {
    await noteAttempt(c.env, 'google', ip);
    return back(req, '?e=google');
  }
  const now = Math.floor(Date.now() / 1000);
  let u = await c.env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first<{ id: string }>();
  if (!u) {
    // Googleだけで登録した人はパスワードなし(照合できない値)。あとで「パスワードをお忘れの方」から設定もできる
    u = { id: randomId() };
    await c.env.DB.prepare('INSERT INTO users (id, email, pw, created_at) VALUES (?, ?, ?, ?)').bind(u.id, email, 'google', now).run();
    await logEvent(c.env, { type: 'register', userId: u.id, meta: 'google' });
  }
  await c.env.DB.prepare('UPDATE users SET last_login = ?, login_count = login_count + 1, verified = 1 WHERE id = ?').bind(now, u.id).run();
  await logEvent(c.env, { type: 'login', userId: u.id, meta: 'google' });
  return back(req, '', await createSession(c.env, u.id));
};
