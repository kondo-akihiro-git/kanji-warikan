import type { Handler } from '../../_lib/types';
import { requireAdmin } from '../../_lib/admin';
import { json } from '../../_lib/http';

const DAYS = 30;

export const onRequestGet: Handler = async (c) => {
  const a = await requireAdmin(c);
  if (a instanceof Response) return a;
  const since = Math.floor(Date.now() / 1000) - DAYS * 86400;
  const db = c.env.DB;
  const [users, events, daily, clicks, calcUsers, calcAll, profits] = await Promise.all([
    db.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(CASE WHEN last_login > ? THEN 1 ELSE 0 END),0) AS active FROM users').bind(since).first<{ n: number; active: number }>(),
    db.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(CASE WHEN paid = 1 THEN profit ELSE 0 END),0) AS profit FROM events').first<{ n: number; profit: number }>(),
    db.prepare("SELECT date(at,'unixepoch') AS d, type, COUNT(*) AS n FROM logs WHERE at > ? AND type IN ('register','login','login_fail','calc','click','event_save') GROUP BY d, type ORDER BY d").bind(since).all<{ d: string; type: string; n: number }>(),
    db.prepare("SELECT COALESCE(meta,'(none)') AS label, COUNT(*) AS n FROM logs WHERE type='click' AND at > ? GROUP BY label ORDER BY n DESC LIMIT 30").bind(since).all<{ label: string; n: number }>(),
    db.prepare("SELECT COUNT(DISTINCT anon) AS n FROM logs WHERE type='calc' AND at > ?").bind(since).first<{ n: number }>(),
    db.prepare("SELECT COUNT(*) AS n FROM logs WHERE type='calc'").first<{ n: number }>(),
    db.prepare('SELECT currency, SUM(profit) AS profit FROM events WHERE paid = 1 GROUP BY currency ORDER BY profit DESC').all<{ currency: string; profit: number }>(),
  ]);
  return json({ days: DAYS, users, events, daily: daily.results ?? [], clicks: clicks.results ?? [], calcUsers30: calcUsers?.n ?? 0, calcAll: calcAll?.n ?? 0, profits: profits.results ?? [] });
};
