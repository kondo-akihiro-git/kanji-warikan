import type { Env } from './types';

export interface LogInput { type: string; userId?: string | null; anon?: string | null; path?: string | null; lang?: string | null; meta?: string | null }

/** 監査・利用ログ。失敗しても本処理を止めない。金額・人数などの入力値は記録しない */
export async function logEvent(env: Env, l: LogInput): Promise<void> {
  try {
    const now = Math.floor(Date.now() / 1000);
    await env.DB.prepare('INSERT INTO logs (at, type, user_id, anon, path, lang, meta) VALUES (?,?,?,?,?,?,?)')
      .bind(now, l.type, l.userId ?? null, l.anon ?? null, l.path?.slice(0, 80) ?? null, l.lang?.slice(0, 8) ?? null, l.meta?.slice(0, l.type === 'mail' ? 2000 : 200) ?? null).run();
    if (Math.random() < 0.01) await env.DB.prepare('DELETE FROM logs WHERE at < ?').bind(now - 180 * 86400).run();
  } catch {
    /* ログ失敗は無視 */
  }
}
