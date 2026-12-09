import type { Env } from '../_lib/types';

// すべての /api/* へのアクセスを記録し、想定外の例外は JSON の 500 にして返す(内部の詳細は返さない)。
// 記録するのは 日時・メソッド・パス(IDは伏せる)・ステータス・処理時間・国(Cloudflareの推定) だけ。IPや本文は記録しない。
interface MwCtx { request: Request; env: Env; next: () => Promise<Response>; waitUntil: (p: Promise<unknown>) => void }

const norm = (p: string) =>
  p.slice(0, 120).replace(/\/[0-9a-f]{16,}(?=\/|$)/gi, '/:id').replace(/\/\d+(?=\/|$)/g, '/:n');

export const onRequest = async (c: MwCtx): Promise<Response> => {
  const t0 = Date.now();
  let res: Response;
  let err: string | null = null;
  try {
    res = await c.next();
  } catch (e) {
    err = (e instanceof Error ? `${e.name}: ${e.message}` : 'error').slice(0, 200);
    res = new Response(JSON.stringify({ error: 'server' }), { status: 500, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  }
  // ログイン中の目印(中身は「1」だけで秘密情報なし)。未ログインの人のページでは /api/me を呼ばずに済ませ、
  // 1ページごとのサーバー処理回数(無料枠)を減らす。本物のログイン判定は従来どおり HttpOnly のセッションCookie
  const sc = res.headers.get('Set-Cookie') || '';
  if (sc.startsWith('kw_session=')) {
    res = new Response(res.body, res);
    res.headers.append('Set-Cookie', /Max-Age=0\b/.test(sc) ? 'kw_in=; Path=/; Secure; SameSite=Lax; Max-Age=0' : 'kw_in=1; Path=/; Secure; SameSite=Lax; Max-Age=2592000');
  }
  const url = new URL(c.request.url);
  const cf = (c.request as Request & { cf?: { country?: unknown } }).cf;
  const country = typeof cf?.country === 'string' && /^[A-Z0-9]{2}$/.test(cf.country) ? cf.country : null;
  const now = Math.floor(Date.now() / 1000);
  const write = async () => {
    try {
      await c.env.DB.prepare('INSERT INTO reqlog (at, method, path, status, ms, country, err) VALUES (?,?,?,?,?,?,?)')
        .bind(now, c.request.method.slice(0, 8), norm(url.pathname), res.status, Math.min(Date.now() - t0, 600000), country, err).run();
      if (Math.random() < 0.01) await c.env.DB.prepare('DELETE FROM reqlog WHERE at < ?').bind(now - 30 * 86400).run();
    } catch { /* 記録できなくても応答は返す */ }
  };
  // 未ログインの確認(GET /api/me → 401)は全ページで起きる正常な動きなので、記録しない(書き込み回数の節約)
  // 集計から外した端末(Cookie kw_nt=1)のアクセスも記録しない
  const mine = (c.request.headers.get('Cookie') || '').includes('kw_nt=1');
  // 制限超過(429)も記録しない(大量アクセスのたびに書き込みが増え、無料枠を使い切られるのを防ぐ)
  if (!mine && res.status !== 429 && !(c.request.method === 'GET' && url.pathname === '/api/me')) c.waitUntil(write());
  return res;
};
