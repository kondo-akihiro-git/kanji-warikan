import type { Handler } from '../../_lib/types';
import { requireAdmin } from '../../_lib/admin';
import { json } from '../../_lib/http';

export const onRequestGet: Handler = async (c) => {
  const a = await requireAdmin(c);
  if (a instanceof Response) return a;
  const type = new URL(c.request.url).searchParams.get('type');
  const ok = type && /^[a-z_]{2,20}$/.test(type);
  const sql = `SELECT l.id AS id, l.at AS at, l.type AS type, l.path AS path, l.lang AS lang, l.meta AS meta, substr(l.anon,1,6) AS anon, u.email AS email
               FROM logs l LEFT JOIN users u ON u.id = l.user_id ${ok ? 'WHERE l.type = ?' : ''} ORDER BY l.id DESC LIMIT 200`;
  const st = c.env.DB.prepare(sql);
  const r = await (ok ? st.bind(type) : st).all();
  return json({ logs: r.results ?? [] });
};
