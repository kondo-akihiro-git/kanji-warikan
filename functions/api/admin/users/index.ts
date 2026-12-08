import type { Handler } from '../../../_lib/types';
import { requireAdmin } from '../../../_lib/admin';
import { json } from '../../../_lib/http';

export const onRequestGet: Handler = async (c) => {
  const a = await requireAdmin(c);
  if (a instanceof Response) return a;
  const r = await c.env.DB.prepare(
    `SELECT u.id AS id, u.email AS email, u.created_at AS createdAt, u.last_login AS lastLogin, u.login_count AS loginCount,
            (SELECT COUNT(*) FROM events e WHERE e.user_id = u.id) AS events
     FROM users u ORDER BY u.created_at DESC LIMIT 500`,
  ).all<Record<string, unknown> & { id: string }>();
  // 利益の合計(集金済み)は通貨ごとに分けて返す
  const p = await c.env.DB.prepare('SELECT user_id AS id, currency, SUM(profit) AS profit FROM events WHERE paid = 1 GROUP BY user_id, currency')
    .all<{ id: string; currency: string; profit: number }>();
  const by = new Map<string, Array<{ currency: string; profit: number }>>();
  for (const x of p.results ?? []) by.set(x.id, [...(by.get(x.id) ?? []), { currency: x.currency, profit: x.profit }]);
  return json({ users: (r.results ?? []).map((u) => ({ ...u, profits: by.get(u.id) ?? [] })) });
};
