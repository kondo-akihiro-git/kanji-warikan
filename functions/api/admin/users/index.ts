import type { Handler } from '../../../_lib/types';
import { requireAdmin } from '../../../_lib/admin';
import { json } from '../../../_lib/http';
import { paged, pageOf } from '../../../_lib/page';

export const onRequestGet: Handler = async (c) => {
  const a = await requireAdmin(c);
  if (a instanceof Response) return a;
  const pg = pageOf(c.request.url);
  const r = await c.env.DB.prepare(
    `SELECT u.id AS id, u.email AS email, u.created_at AS createdAt, u.last_login AS lastLogin, u.login_count AS loginCount,
            (SELECT COUNT(*) FROM events e WHERE e.user_id = u.id) AS events
     FROM users u ORDER BY u.created_at DESC LIMIT ? OFFSET ?`,
  ).bind(pg.size + 1, pg.offset).all<Record<string, unknown> & { id: string }>();
  // 利益の合計(集金済み)は通貨ごとに分けて返す
  const n = await c.env.DB.prepare('SELECT COUNT(*) AS n FROM users').first<{ n: number }>();
  const pr = paged(r.results ?? [], pg, n?.n ?? 0);
  const ids = pr.items.map((u) => u.id);
  const p = ids.length
    ? await c.env.DB.prepare(`SELECT user_id AS id, currency, SUM(profit) AS profit FROM events WHERE paid = 1 AND user_id IN (${ids.map(() => '?').join(',')}) GROUP BY user_id, currency`)
      .bind(...ids).all<{ id: string; currency: string; profit: number }>()
    : { results: [] };
  const by = new Map<string, Array<{ currency: string; profit: number }>>();
  for (const x of p.results ?? []) by.set(x.id, [...(by.get(x.id) ?? []), { currency: x.currency, profit: x.profit }]);
  return json({ users: pr.items.map((u) => ({ ...u, profits: by.get(u.id) ?? [] })), page: pr.page, hasMore: pr.hasMore, pages: pr.pages });
};
