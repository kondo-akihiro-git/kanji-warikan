import type { Handler } from '../../_lib/types';
import { COOKIE, cookieOf, currentUser, fail, json, sameOrigin, setCookie } from '../../_lib/http';
import { sha256Hex } from '../../_lib/crypto';
import { logEvent } from '../../_lib/log';

export const onRequestPost: Handler = async (c) => {
  if (!sameOrigin(c.request)) return fail(403, 'forbidden');
  const u = await currentUser(c);
  if (u) await logEvent(c.env, { type: 'logout', userId: u.id });
  const t = cookieOf(c.request, COOKIE);
  if (t) await c.env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256Hex(t)).run();
  return json({ ok: true }, 200, { 'Set-Cookie': setCookie('', 0) });
};
