// 全ページ共通の計測。
// - 自分の端末を集計から外す: どのページでも URL に ?notrack=1 を付けて1回開くと、その端末は以後数えない(?notrack=0 で戻す)。
// - ページ閲覧: 種類・ページ・言語・匿名ID・流入元のドメイン・スマホかPCか だけを送る(個人情報や入力値は送らない)。
// - Cloudflare Web Analytics の計測タグも、外した端末では読み込まない。
const NT = 'kw_nt';

export function excluded(): boolean {
  try {
    return localStorage.getItem(NT) === '1';
  } catch {
    return false;
  }
}

export function vid(): string | null {
  try {
    let v = localStorage.getItem('kw_vid');
    if (!v || !/^[0-9a-f]{16}$/.test(v)) {
      v = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');
      localStorage.setItem('kw_vid', v);
    }
    return v;
  } catch {
    return null;
  }
}

/** 計測を送る(集計から外した端末では送らない) */
export function track(type: 'view' | 'calc' | 'click', extra: Record<string, string | undefined> = {}) {
  if (excluded()) return;
  try {
    void fetch('/api/track', {
      method: 'POST', keepalive: true, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, path: location.pathname, lang: document.documentElement.lang.slice(0, 2), vid: vid(), ...extra }),
    }).catch(() => undefined);
  } catch { /* 計測失敗は無視 */ }
}

function setExcluded(on: boolean) {
  try {
    if (on) localStorage.setItem(NT, '1');
    else localStorage.removeItem(NT);
  } catch { /* 無視 */ }
  // サーバー側(アクセス記録)でも数えないよう、Cookie にも印を付ける
  document.cookie = on ? `${NT}=1; Path=/; Max-Age=${5 * 365 * 86400}; SameSite=Lax; Secure` : `${NT}=; Path=/; Max-Age=0; SameSite=Lax; Secure`;
  const n = document.createElement('div');
  n.className = 'toast';
  n.setAttribute('role', 'status');
  n.textContent = on ? 'この端末のアクセスは、集計に含めないようにしました' : 'この端末のアクセスを、集計に含めるように戻しました';
  document.body.append(n);
  setTimeout(() => n.remove(), 4000);
}
export { setExcluded };

const q = new URLSearchParams(location.search);
if (q.has('notrack')) {
  setExcluded(q.get('notrack') !== '0');
  q.delete('notrack');
  history.replaceState(null, '', location.pathname + (q.toString() ? `?${q}` : '') + location.hash);
} else if (excluded() && !document.cookie.includes(`${NT}=1`)) setExcluded(true);

if (!excluded()) {
  let ref: string | undefined;
  try {
    const r = document.referrer ? new URL(document.referrer).hostname : '';
    ref = r && r !== location.hostname ? r : undefined;
  } catch { /* 無視 */ }
  track('view', { ref, dev: matchMedia('(pointer:coarse)').matches ? 'm' : 'd' });
  const tok = document.querySelector<HTMLMetaElement>('meta[name="kw-cf"]')?.content;
  if (tok) {
    const s = document.createElement('script');
    s.defer = true;
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.dataset.cfBeacon = JSON.stringify({ token: tok });
    document.head.append(s);
  }
}
