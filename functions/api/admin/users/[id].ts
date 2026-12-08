import type { Handler } from '../../../_lib/types';
import { requireAdmin } from '../../../_lib/admin';
import { fail, json } from '../../../_lib/http';

export const onRequestGet: Handler = async (c) => {
  const a = await requireAdmin(c);
  if (a instanceof Response) return a;
  const id = String(c.params.id);
  if (!/^[0-9a-f]{24}$/.test(id)) return fail(400, 'invalid');
  const db = c.env.DB;
  const user = await db.prepare('SELECT id, email, created_at AS createdAt, last_login AS lastLogin, login_count AS loginCount FROM users WHERE id = ?').bind(id).first();
  if (!user) return fail(404, 'not_found');
  const [events, logs] = await Promise.all([
    db.prepare(`SELECT id, name, event_date AS date, expense, people, organizers, discount, unit, paid, guest_price AS guestPrice, organizer_price AS organizerPrice,
                       base_price AS basePrice, collected, profit, currency FROM events WHERE user_id = ? ORDER BY event_date DESC LIMIT 500`).bind(id).all(),
    db.prepare('SELECT at, type, path, lang, meta FROM logs WHERE user_id = ? ORDER BY id DESC LIMIT 50').bind(id).all(),
  ]);
  return json({ user, events: events.results ?? [], logs: logs.results ?? [] });
};
