import type { Handler } from '../../_lib/types';
import { requireAdmin } from '../../_lib/admin';
import { json } from '../../_lib/http';
import { paged, pageOf } from '../../_lib/page';

export const onRequestGet: Handler = async (c) => {
  const a = await requireAdmin(c);
  if (a instanceof Response) return a;
  const type = new URL(c.request.url).searchParams.get('type');
  const ok = type && /^[a-z_]{2,20}$/.test(type);
  const sql = `SELECT l.id AS id, l.at AS at, l.type AS type, l.path AS path, l.lang AS lang, l.meta AS meta, substr(l.anon,1,6) AS anon, u.email AS email
               FROM logs l LEFT JOIN users u ON u.id = l.user_id ${ok ? 'WHERE l.type = ?' : ''} ORDER BY l.id DESC LIMIT ? OFFSET ?`;
  const pg = pageOf(c.request.url);
  const st = c.env.DB.prepare(sql);
  const cnt = c.env.DB.prepare(`SELECT COUNT(*) AS n FROM logs ${ok ? 'WHERE type = ?' : ''}`);
  const [r, n] = await Promise.all([
    (ok ? st.bind(type, pg.size + 1, pg.offset) : st.bind(pg.size + 1, pg.offset)).all(),
    (ok ? cnt.bind(type) : cnt).first<{ n: number }>(),
  ]);
  const pr = paged(r.results ?? [], pg, n?.n ?? 0);
  return json({ logs: pr.items, page: pr.page, hasMore: pr.hasMore, pages: pr.pages });
};
