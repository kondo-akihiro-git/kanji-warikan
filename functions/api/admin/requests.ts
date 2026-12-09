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
  const pp = pageOf(c.request.url, 10, 100, 'ppage');
  const [cls, countries, paths, errors, recent, nPaths, nRecent] = await Promise.all([
    db.prepare(`SELECT CASE WHEN at > ? THEN '24h' ELSE '7d' END AS span, (status / 100) AS cls, COUNT(*) AS n
                FROM reqlog WHERE at > ? GROUP BY span, cls`).bind(d1, d7).all<{ span: string; cls: number; n: number }>(),
    db.prepare("SELECT COALESCE(country,'不明') AS country, COUNT(*) AS n FROM reqlog WHERE at > ? GROUP BY country ORDER BY n DESC LIMIT 15").bind(d7).all(),
    db.prepare('SELECT method, path, COUNT(*) AS n, SUM(CASE WHEN status >= 400 THEN 1 ELSE 0 END) AS bad, CAST(AVG(ms) AS INTEGER) AS ms FROM reqlog WHERE at > ? GROUP BY method, path ORDER BY n DESC LIMIT ? OFFSET ?').bind(d7, pp.size + 1, pp.offset).all(),
    db.prepare('SELECT at, method, path, status, country, err FROM reqlog WHERE at > ? AND (status >= 500 OR err IS NOT NULL) ORDER BY at DESC LIMIT 30').bind(d7).all(),
    db.prepare('SELECT at, method, path, status, ms, country FROM reqlog ORDER BY at DESC LIMIT ? OFFSET ?').bind(pg.size + 1, pg.offset).all(),
    db.prepare('SELECT COUNT(*) AS n FROM (SELECT 1 FROM reqlog WHERE at > ? GROUP BY method, path)').bind(d7).first<{ n: number }>(),
    db.prepare('SELECT COUNT(*) AS n FROM reqlog').first<{ n: number }>(),
  ]);
  const rp = paged(recent.results ?? [], pg, nRecent?.n ?? 0);
  const ph = paged(paths.results ?? [], pp, nPaths?.n ?? 0);
  return json({ cls: cls.results ?? [], countries: countries.results ?? [], paths: ph.items, pathsPage: ph.page, pathsPages: ph.pages, pathsMore: ph.hasMore, errors: errors.results ?? [], recent: rp.items, page: rp.page, pages: rp.pages, hasMore: rp.hasMore });
};
