// 言語メニュー: 固定の言語(English・日本語・简体中文・한국어)に加えて、閲覧している地域に近い言語を最大4つ出す。
// 地域はブラウザの言語設定とタイムゾーンから端末の中だけで判断する(サーバーへは送らない)。自動では切り替えない。
const NEAR: Record<string, string[]> = {
  'Asia/Bangkok': ['th', 'vi', 'km', 'my'], 'Asia/Ho_Chi_Minh': ['vi', 'km', 'th', 'zh-tw'], 'Asia/Saigon': ['vi', 'km', 'th', 'zh-tw'], 'Asia/Phnom_Penh': ['km', 'th', 'vi'], 'Asia/Vientiane': ['th', 'vi', 'km'],
  'Asia/Yangon': ['my', 'th', 'bn', 'hi'], 'Asia/Rangoon': ['my', 'th', 'bn', 'hi'], 'Asia/Jakarta': ['id', 'ms', 'fil', 'vi'], 'Asia/Makassar': ['id', 'ms', 'fil'], 'Asia/Pontianak': ['id', 'ms'], 'Asia/Jayapura': ['id', 'ms'],
  'Asia/Kuala_Lumpur': ['ms', 'id', 'zh-tw', 'vi'], 'Asia/Kuching': ['ms', 'id', 'zh-tw'], 'Asia/Singapore': ['ms', 'id', 'zh-tw', 'vi'], 'Asia/Manila': ['fil', 'id', 'ms', 'vi'],
  'Asia/Kolkata': ['hi', 'bn'], 'Asia/Calcutta': ['hi', 'bn'], 'Asia/Dhaka': ['bn', 'hi', 'my'], 'Asia/Taipei': ['zh-tw', 'ja', 'ko'], 'Asia/Hong_Kong': ['zh-tw', 'vi', 'th'], 'Asia/Macau': ['zh-tw'],
  'Europe/Madrid': ['es', 'pt', 'fr', 'de'], 'Europe/Paris': ['fr', 'de', 'es', 'pt'], 'Europe/Brussels': ['fr', 'de', 'es'], 'Europe/Berlin': ['de', 'fr', 'es', 'tr'], 'Europe/Vienna': ['de', 'fr', 'tr'], 'Europe/Zurich': ['de', 'fr'],
  'Europe/Lisbon': ['pt', 'es', 'fr'], 'Europe/Moscow': ['ru', 'tr'], 'Europe/Kiev': ['ru'], 'Europe/Kyiv': ['ru'], 'Europe/Minsk': ['ru'], 'Europe/Istanbul': ['tr', 'ru', 'de'],
  'Europe/Rome': ['it', 'fr', 'de', 'es'], 'Europe/Warsaw': ['pl', 'de', 'ru'], 'Asia/Riyadh': ['ar', 'tr', 'hi'], 'Asia/Dubai': ['ar', 'hi', 'ru'], 'Africa/Cairo': ['ar', 'fr'], 'Asia/Baghdad': ['ar', 'tr'], 'Africa/Casablanca': ['ar', 'fr', 'es'], 'Africa/Algiers': ['ar', 'fr'], 'Asia/Kuwait': ['ar', 'hi'], 'Asia/Qatar': ['ar', 'hi'],
  'America/Sao_Paulo': ['pt', 'es'], 'America/Mexico_City': ['es', 'pt'], 'America/Bogota': ['es', 'pt'], 'America/Lima': ['es', 'pt'], 'America/Argentina/Buenos_Aires': ['es', 'pt'], 'America/Santiago': ['es', 'pt'],
};
const PREFIX: Array<[string, string[]]> = [['Europe/', ['de', 'fr', 'es', 'ru']], ['America/', ['es', 'pt', 'fr']], ['Asia/', ['id', 'vi', 'th', 'hi']], ['Africa/', ['fr', 'pt', 'es']]];
const FIXED = new Set(['en', 'ja', 'zh', 'ko']);

const menu = document.getElementById('lang-menu');
const near = document.getElementById('lang-near');
const head = document.getElementById('lang-near-h');
if (menu && near && head) {
  const links = new Map<string, HTMLAnchorElement>();
  menu.querySelectorAll<HTMLAnchorElement>('.lall a[data-l]').forEach((a) => links.set(a.dataset.l!, a));
  const cur = document.documentElement.dataset.l ?? 'ja';
  const picks: string[] = [];
  const add = (l: string) => { if (links.has(l) && l !== cur && !FIXED.has(l) && !picks.includes(l)) picks.push(l); };
  let tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* 地域が分からなければ言語設定だけ */ }
  const byTz = NEAR[tz] ?? PREFIX.find(([p]) => tz.startsWith(p))?.[1] ?? [];
  for (const raw of navigator.languages ?? []) {
    const c = raw.toLowerCase();
    if (c.startsWith('zh-tw') || c.startsWith('zh-hk') || c.startsWith('zh-hant')) add('zh-tw');
    else add(c.slice(0, 2) === 'tl' ? 'fil' : c.slice(0, 2));
  }
  byTz.forEach(add);
  if (picks.length) {
    for (const l of picks.slice(0, 4)) near.append(links.get(l)!.cloneNode(true));
    // フッター: よく使う言語に加えて、住んでいる地域に近い言語を2つまで
    const foot = document.getElementById('foot-near');
    for (const l of picks.slice(0, 2)) {
      const a = links.get(l)!.cloneNode(true) as HTMLAnchorElement;
      a.removeAttribute('aria-current');
      foot?.append(a);
    }
    near.hidden = false;
    head.hidden = false;
  }
}
