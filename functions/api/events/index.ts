import type { Handler } from '../../_lib/types';
import { body, currentUser, fail, json, sameOrigin } from '../../_lib/http';
import { randomId } from '../../_lib/crypto';
import { parseEvent } from '../../_lib/validate';
import { logEvent } from '../../_lib/log';

const MAX_EVENTS = 500;

export const onRequestGet: Handler = async (c) => {
  const u = await currentUser(c);
  if (!u) return fail(401, 'unauthorized');
  const r = await c.env.DB.prepare(
    `SELECT id, name, event_date AS date, expense, people, organizers, discount, unit, profit_mode AS profitMode, profit_target AS profitTarget,
            guest_price AS guestPrice, organizer_price AS organizerPrice, base_price AS basePrice, collected, profit, paid, currency
     FROM events WHERE user_id = ? ORDER BY event_date DESC, created_at DESC LIMIT ?`,
  ).bind(u.id, MAX_EVENTS).all();
  return json({ events: r.results ?? [] });
};

export const onRequestPost: Handler = async (c) => {
  if (!sameOrigin(c.request)) return fail(403, 'forbidden');
  const u = await currentUser(c);
  if (!u) return fail(401, 'unauthorized');
  const e = parseEvent(await body(c.request));
  if (!e) return fail(400, 'invalid');
  const n = await c.env.DB.prepare('SELECT COUNT(*) AS n FROM events WHERE user_id = ?').bind(u.id).first<{ n: number }>();
  if ((n?.n ?? 0) >= MAX_EVENTS) return fail(409, 'limit');
  const id = randomId();
  await c.env.DB.prepare(
    `INSERT INTO events (id, user_id, name, event_date, expense, people, organizers, discount, profit_mode, profit_target, unit,
       guest_price, organizer_price, base_price, collected, profit, created_at, currency)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
  ).bind(id, u.id, e.name, e.date, e.input.expense, e.input.people, e.input.organizers, e.input.discount, e.input.profitMode,
    e.input.profit, e.input.unit, e.guestPrice, e.organizerPrice, e.basePrice, e.collected, e.profit, Math.floor(Date.now() / 1000), e.currency).run();
  await logEvent(c.env, { type: 'event_save', userId: u.id });
  return json({ id }, 201);
};
