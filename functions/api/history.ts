import type { Handler } from '../_lib/types';
import { body, currentUser, fail, json, sameOrigin } from '../_lib/http';
import { parseHistory } from '../../src/features/calculator/storage';

/** ログイン中の計算履歴(どの端末からでも同じものを見られる) */
export const onRequestGet: Handler = async (c) => {
  const u = await currentUser(c);
  if (!u) return fail(401, 'unauthorized');
  const r = await c.env.DB.prepare('SELECT json FROM calc_history WHERE user_id = ?').bind(u.id).first<{ json: string }>();
  return json({ history: parseHistory(r?.json ?? null) });
};

export const onRequestPut: Handler = async (c) => {
  if (!sameOrigin(c.request)) return fail(403, 'forbidden');
  const u = await currentUser(c);
  if (!u) return fail(401, 'unauthorized');
  const b = (await body(c.request)) as { history?: unknown } | null;
  if (!b || !Array.isArray(b.history)) return fail(400, 'invalid');
  const list = parseHistory(JSON.stringify(b.history));
  await c.env.DB.prepare(
    'INSERT INTO calc_history (user_id, json, updated_at) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at',
  ).bind(u.id, JSON.stringify(list), Math.floor(Date.now() / 1000)).run();
  return json({ history: list });
};
