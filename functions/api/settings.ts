import type { Handler } from '../_lib/types';
import { body, currentUser, fail, json, sameOrigin } from '../_lib/http';
import { parseSettings } from '../_lib/settings';
import { logEvent } from '../_lib/log';

export const onRequestPut: Handler = async (c) => {
  if (!sameOrigin(c.request)) return fail(403, 'forbidden');
  const u = await currentUser(c);
  if (!u) return fail(401, 'unauthorized');
  const s = parseSettings(await body(c.request));
  if (!s) return fail(400, 'invalid');
  await c.env.DB.prepare('INSERT INTO user_settings (user_id, json) VALUES (?, ?) ON CONFLICT(user_id) DO UPDATE SET json = excluded.json')
    .bind(u.id, JSON.stringify(s)).run();
  await logEvent(c.env, { type: 'settings_save', userId: u.id });
  return json({ ok: true });
};

export const onRequestDelete: Handler = async (c) => {
  if (!sameOrigin(c.request)) return fail(403, 'forbidden');
  const u = await currentUser(c);
  if (!u) return fail(401, 'unauthorized');
  await c.env.DB.prepare('DELETE FROM user_settings WHERE user_id = ?').bind(u.id).run();
  return json({ ok: true });
};
