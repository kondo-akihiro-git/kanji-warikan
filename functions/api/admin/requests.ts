import type { Handler } from '../../_lib/types';
import { requireAdmin } from '../../_lib/admin';
import { json } from '../../_lib/http';
import { paged, pageOf } from '../../_lib/page';

// 管理画面「アクセス」: APIへのアクセスのステータス・国・エラーの集計(直近24時間/7日)
export const onRequestGet: Handler = async (c) => {
  const a = await requireAdmin(c);
  if (a instanceof Response) return a;
  const now = Math.floor(Date.now() / 1000);
  const d1 = now - 86400, d7 = now - 7 * 86400;
  const db = c.env.DB;
  const pg = pageOf(c.request.url);
  const [cls, countries, paths, errors, recent] = await Promise.all([
    db.prepare(`SELECT CASE WHEN at > ? THEN '24h' ELSE '7d' END AS span, (status / 100) AS cls, COUNT(*) AS n
                FROM reqlog WHERE at > ? GROUP BY span, cls`).bind(d1, d7).all<{ span: string; cls: number; n: number }>(),
    db.prepare("SELECT COALESCE(country,'不明') AS country, COUNT(*) AS n FROM reqlog WHERE at > ? GROUP BY country ORDER BY n DESC LIMIT 15").bind(d7).all(),
    db.prepare('SELECT method, path, COUNT(*) AS n, SUM(CASE WHEN status >= 400 THEN 1 ELSE 0 END) AS bad, CAST(AVG(ms) AS INTEGER) AS ms FROM reqlog WHERE at > ? GROUP BY method, path ORDER BY n DESC LIMIT 20').bind(d7).all(),
    db.prepare('SELECT at, method, path, status, country, err FROM reqlog WHERE at > ? AND (status >= 500 OR err IS NOT NULL) ORDER BY at DESC LIMIT 30').bind(d7).all(),
    db.prepare('SELECT at, method, path, status, ms, country FROM reqlog ORDER BY at DESC LIMIT ? OFFSET ?').bind(pg.size + 1, pg.offset).all(),
  ]);
  return json({ cls: cls.results ?? [], countries: countries.results ?? [], paths: paths.results ?? [], errors: errors.results ?? [], recent: paged(recent.results ?? [], pg).items, page: pg.page, hasMore: (recent.results ?? []).length > pg.size });
};
