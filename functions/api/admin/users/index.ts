import type { Handler } from '../../../_lib/types';
import { requireAdmin } from '../../../_lib/admin';
import { json } from '../../../_lib/http';

export const onRequestGet: Handler = async (c) => {
  const a = await requireAdmin(c);
  if (a instanceof Response) return a;
  const r = await c.env.DB.prepare(
    `SELECT u.id AS id, u.email AS email, u.created_at AS createdAt, u.last_login AS lastLogin, u.login_count AS loginCount,
            (SELECT COUNT(*) FROM events e WHERE e.user_id = u.id) AS events,
            (SELECT COALESCE(SUM(profit),0) FROM events e WHERE e.user_id = u.id AND e.paid = 1) AS profit
     FROM users u ORDER BY u.created_at DESC LIMIT 500`,
  ).all();
  return json({ users: r.results ?? [] });
};
