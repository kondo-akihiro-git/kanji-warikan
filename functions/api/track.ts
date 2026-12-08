import type { Handler } from '../_lib/types';
import { body, clientIp, fail, json, noteAttempt, sameOrigin, tooMany } from '../_lib/http';
import { logEvent } from '../_lib/log';

/** 匿名の利用計測。記録するのは種別・ページ・言語・匿名ID・クリック先ラベルのみ(金額や人数は記録しない) */
export const onRequestPost: Handler = async (c) => {
  if (!sameOrigin(c.request)) return fail(403, 'forbidden');
  const b = (await body(c.request)) as { type?: unknown; label?: unknown; path?: unknown; lang?: unknown; vid?: unknown; ref?: unknown; dev?: unknown } | null;
  if (!b || (b.type !== 'calc' && b.type !== 'click' && b.type !== 'view')) return fail(400, 'invalid');
  if ((c.request.headers.get('Cookie') || '').includes('kw_nt=1')) return json({ ok: true }); // 集計から外した端末
  const ip = clientIp(c.request);
  if (await tooMany(c.env, 'track', ip, 300, 600)) return fail(429, 'too_many');
  await noteAttempt(c.env, 'track', ip);
  const vid = typeof b.vid === 'string' && /^[0-9a-f]{16}$/.test(b.vid) ? b.vid : null;
  const label = typeof b.label === 'string' ? b.label.replace(/[^\w\-./:]/g, '').slice(0, 60) : null;
  await logEvent(c.env, {
    type: b.type, anon: vid,
    // view: 流入元のドメイン(なければ空)|m(スマホ)かd(PC)。click: リンク名
    meta: b.type === 'click' ? label : b.type === 'view'
      ? `${typeof b.ref === 'string' && /^[a-z0-9.-]{1,80}$/i.test(b.ref) ? b.ref.toLowerCase() : ''}|${b.dev === 'm' ? 'm' : 'd'}` : null,
    path: typeof b.path === 'string' && b.path.startsWith('/') ? b.path : null,
    lang: typeof b.lang === 'string' && /^[a-z\-A-Z]{2,8}$/.test(b.lang) ? b.lang : null,
  });
  return json({ ok: true });
};
