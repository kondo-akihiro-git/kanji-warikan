import type { Handler } from '../../_lib/types';
import { body, currentUser, fail, json, sameOrigin } from '../../_lib/http';
import { logEvent } from '../../_lib/log';

/** 「実際に集金した」の切り替え。本人の記録のみ */
export const onRequestPatch: Handler = async (c) => {
  if (!sameOrigin(c.request)) return fail(403, 'forbidden');
  const u = await currentUser(c);
  if (!u) return fail(401, 'unauthorized');
  const id = String(c.params.id);
  const b = (await body(c.request)) as { paid?: unknown } | null;
  if (!/^[0-9a-f]{24}$/.test(id) || typeof b?.paid !== 'boolean') return fail(400, 'invalid');
  const r = await c.env.DB.prepare('UPDATE events SET paid = ? WHERE id = ? AND user_id = ?').bind(b.paid ? 1 : 0, id, u.id).run();
  if (!r.meta?.changes) return fail(404, 'not_found');
  return json({ ok: true });
};

export const onRequestDelete: Handler = async (c) => {
  if (!sameOrigin(c.request)) return fail(403, 'forbidden');
  const u = await currentUser(c);
  if (!u) return fail(401, 'unauthorized');
  const id = String(c.params.id);
  if (!/^[0-9a-f]{24}$/.test(id)) return fail(400, 'invalid');
  const r = await c.env.DB.prepare('DELETE FROM events WHERE id = ? AND user_id = ?').bind(id, u.id).run();
  if (!r.meta?.changes) return fail(404, 'not_found'); // 他人の記録・存在しない記録
  await logEvent(c.env, { type: 'event_delete', userId: u.id });
  return json({ ok: true });
};
