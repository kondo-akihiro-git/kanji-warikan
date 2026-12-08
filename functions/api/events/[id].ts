import type { Handler } from '../../_lib/types';
import { currentUser, fail, json, sameOrigin } from '../../_lib/http';

export const onRequestDelete: Handler = async (c) => {
  if (!sameOrigin(c.request)) return fail(403, 'forbidden');
  const u = await currentUser(c);
  if (!u) return fail(401, 'unauthorized');
  const id = String(c.params.id);
  if (!/^[0-9a-f]{24}$/.test(id)) return fail(400, 'invalid');
  await c.env.DB.prepare('DELETE FROM events WHERE id = ? AND user_id = ?').bind(id, u.id).run();
  return json({ ok: true });
};
