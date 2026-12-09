import type { Ctx, Env } from './types';
import { randomToken, sha256Hex } from './crypto';

export const COOKIE = 'kw_session';
const DAY = 86400;

export const json = (data: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra } });
export const fail = (status: number, error: string) => json({ error }, status);

/** CSRF対策: 変更系は同一オリジンのみ許可(Originヘッダ必須) */
export function sameOrigin(req: Request): boolean {
  const o = req.headers.get('Origin');
  if (!o) return false;
  try {
    return new URL(o).host === new URL(req.url).host;
  } catch {
    return false; // 「Origin: null」など URL でない値は拒否(例外で500にしない)
  }
}

export async function body(req: Request): Promise<unknown> {
  if (!(req.headers.get('Content-Type') || '').includes('application/json')) return null;
  const t = await req.text();
  if (t.length > 20_000) return null;
  try { return JSON.parse(t); } catch { return null; }
}

export function cookieOf(req: Request, name: string): string | null {
  for (const p of (req.headers.get('Cookie') || '').split(';')) {
    const [k, ...v] = p.trim().split('=');
    if (k === name) return v.join('=');
  }
  return null;
}
export const setCookie = (v: string, maxAge: number) =>
  `${COOKIE}=${v}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;

export async function createSession(env: Env, userId: string): Promise<string> {
  const t = randomToken();
  const exp = Math.floor(Date.now() / 1000) + 30 * DAY;
  await env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires) VALUES (?, ?, ?)').bind(await sha256Hex(t), userId, exp).run();
  return setCookie(t, 30 * DAY);
}

export async function currentUser(c: Pick<Ctx, 'request' | 'env'>): Promise<{ id: string; email: string } | null> {
  const t = cookieOf(c.request, COOKIE);
  if (!t || !/^[0-9a-f]{64}$/.test(t)) return null;
  return c.env.DB.prepare(
    'SELECT u.id AS id, u.email AS email FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires > ?',
  ).bind(await sha256Hex(t), Math.floor(Date.now() / 1000)).first();
}

/** 失敗/試行回数の制限(D1)。超過ならtrue */
export async function tooMany(env: Env, kind: string, key: string, max: number, windowSec: number): Promise<boolean> {
  const since = Math.floor(Date.now() / 1000) - windowSec;
  const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM attempts WHERE kind = ? AND key = ? AND at > ?').bind(kind, key, since).first<{ n: number }>();
  return (r?.n ?? 0) >= max;
}
export async function noteAttempt(env: Env, kind: string, key: string): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare('INSERT INTO attempts (kind, key, at) VALUES (?, ?, ?)').bind(kind, key, now).run();
  // 古い記録の掃除は100回に1回(毎回だと書き込みが倍になる。週1の定期掃除もある)
  if (Math.random() < 0.01) await env.DB.prepare('DELETE FROM attempts WHERE at < ?').bind(now - 86400).run();
}
export const clientIp = (req: Request) => req.headers.get('CF-Connecting-IP') || 'local';
