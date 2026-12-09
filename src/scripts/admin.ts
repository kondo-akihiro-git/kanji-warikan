import { $, ERR, api, fmtDate, h } from './common';
import { excluded, setExcluded } from './measure';
import { renderAnalysis, type Ev } from './analysis';
import { isCur, money } from '../features/calculator/currency';
// 通貨ごとの合計を「¥1,000 / $20」の形で表示(通貨は混ぜない)
const sums = (l: Array<{ currency: string; profit: number }> | undefined) =>
  l && l.length ? l.map((x) => money(isCur(x.currency) ? x.currency : 'JPY', x.profit)).join(' / ') : money('JPY', 0);

const TYPES: Record<string, string> = {
  register: '新規登録', login: 'ログイン', login_fail: 'ログイン失敗', logout: 'ログアウト', pw_change: 'パスワード変更', pw_reset_req: '再設定の申込',
  pw_reset: '再設定の完了', event_save: '保存', event_delete: '保存の削除', settings_save: '設定保存', account_delete: 'アカウント削除',
  calc: '計算実行', click: '広告/リンククリック', mail_sent: 'メール送信', mail_fail: 'メール失敗', mail_alert: '要対応のお知らせ', weekly_report: '週次レポート', view: 'ページ閲覧', mail: 'メール(テスト)',
};
const label = (t: string) => TYPES[t] ?? t;

function table(el: HTMLElement, head: string[], rows: Array<Array<string | HTMLElement>>) {
  el.textContent = '';
  const thead = h('thead', '', h('tr', '', ...head.map((t) => h('th', '', t))));
  const tbody = h('tbody', '');
  for (const r of rows) tbody.append(h('tr', '', ...r.map((c) => h('td', '', c))));
  el.append(thead, tbody);
}
const stat = (l: string, v: string) => h('div', 'stat', h('span', '', l), h('b', '', v));
const bar = (pct: number, color: string) => {
  const b = h('div', 'bar-i');
  b.style.width = `${Math.max(2, Math.min(100, pct))}%`;
  b.style.background = color;
  return h('div', 'bar-o', b);
};

interface Overview {
  users: { n: number; active: number }; events: { n: number; profit: number }; days: number; calcUsers30: number; calcAll: number;
  daily: Array<{ d: string; type: string; n: number }>; clicks: Array<{ label: string; n: number }>;
  profits?: Array<{ currency: string; profit: number }>;
}
async function loadOverview() {
  const r = await api<Overview>('GET', '/api/admin/overview');
  if (!r.ok) return;
  const o = r.body;
  const by = (t: string) => o.daily.filter((x) => x.type === t).reduce((a, x) => a + x.n, 0);
  const s = $('ov-stats');
  s.textContent = '';
  s.append(
    stat('登録者数(累計)', `${o.users.n}人`), stat(`ログイン利用者(${o.days}日)`, `${o.users.active}人`),
    stat(`計算実行(${o.days}日)`, `${by('calc')}回`), stat('計算実行(累計)', `${o.calcAll}回`),
    stat(`計算した端末数(${o.days}日)`, `${o.calcUsers30}台`), stat('保存された飲み会(累計)', `${o.events.n}件`),
    stat('利益合計(集金済み)', sums(o.profits)), stat(`クリック(${o.days}日)`, `${by('click')}回`),
  );
  const days = [...new Set(o.daily.map((x) => x.d))].sort().slice(-14);
  const val = (d: string, t: string) => o.daily.find((x) => x.d === d && x.type === t)?.n ?? 0;
  const mx = Math.max(1, ...days.map((d) => val(d, 'calc')));
  const el = $('ov-daily');
  el.textContent = '';
  if (!days.length) el.append(h('p', 'note', 'まだデータがありません。'));
  for (const d of days)
    el.append(h('div', 'an-row', h('span', 'an-l', d.slice(5)), bar((val(d, 'calc') / mx) * 100, 'var(--c-guest)'),
      h('span', 'an-v', `計算${val(d, 'calc')}・登録${val(d, 'register')}・ログイン${val(d, 'login')}・クリック${val(d, 'click')}`)));
  const cl = $('ov-clicks');
  cl.textContent = '';
  if (!o.clicks.length) cl.append(h('p', 'note', 'クリックはまだありません。'));
  const cm = Math.max(1, ...o.clicks.map((c) => c.n));
  for (const c of o.clicks) cl.append(h('div', 'an-row', h('span', 'an-l', c.label), bar((c.n / cm) * 100, 'var(--c-profit)'), h('span', 'an-v', `${c.n}回`)));
}

interface UserRow { id: string; email: string; createdAt: number; lastLogin: number | null; loginCount: number; events: number; profits?: Array<{ currency: string; profit: number }> }
async function loadUsers() {
  const r = await api<{ users: UserRow[] }>('GET', '/api/admin/users');
  if (!r.ok) return;
  table($('users-table'), ['メール', '登録日', '最終ログイン', 'ログイン回数', '保存数', '利益合計(集金済み)', ''],
    r.body.users.map((u) => {
      const b = h('button', 'linkbtn', '詳細') as HTMLButtonElement;
      b.type = 'button';
      b.addEventListener('click', () => void showUser(u.id));
      return [u.email, fmtDate(u.createdAt), fmtDate(u.lastLogin), String(u.loginCount), String(u.events), sums(u.profits), b];
    }));
}
async function showUser(id: string) {
  const r = await api<{ user: UserRow; events: Ev[]; logs: Array<{ at: number; type: string; path: string | null; meta: string | null }> }>('GET', `/api/admin/users/${id}`);
  if (!r.ok) return;
  $('user-detail').hidden = false;
  $('ud-title').textContent = `利用者: ${r.body.user.email}`;
  void renderAnalysis(r.body.events, { stats: $('ud-stats'), month: $('ud-month'), rate: $('ud-rate'), price: $('ud-price'), cur: document.getElementById('ud-cur') });
  const lg = $('ud-logs');
  lg.textContent = '';
  for (const l of r.body.logs) lg.append(h('div', 'an-row', h('span', 'an-l', fmtDate(l.at)), h('span', '', label(l.type)), h('span', 'an-v', l.meta ?? l.path ?? '')));
  $('user-detail').scrollIntoView({ behavior: 'smooth' });
}

async function loadLogs() {
  const t = $<HTMLSelectElement>('log-type').value;
  const r = await api<{ logs: Array<{ at: number; type: string; email: string | null; anon: string | null; path: string | null; lang: string | null; meta: string | null }> }>('GET', `/api/admin/logs${t ? `?type=${encodeURIComponent(t)}` : ''}`);
  if (!r.ok) return;
  table($('logs-table'), ['日時', '種類', '利用者/端末', 'ページ', '詳細'],
    r.body.logs.map((l) => [fmtDate(l.at), label(l.type), l.email ?? (l.anon ? `端末 ${l.anon}` : '—'), l.path ?? '', l.type === 'mail' ? '(テスト送信)' : (l.meta ?? '')]));
}
const sel = $<HTMLSelectElement>('log-type');
for (const [k, v] of Object.entries(TYPES)) if (k !== 'mail') sel.append(new Option(v, k));
sel.addEventListener('change', () => void loadLogs());

// ---- アクセス(APIのステータス・国・エラー) ----
interface Acc {
  cls: Array<{ span: string; cls: number; n: number }>; countries: Array<{ country: string; n: number }>;
  paths: Array<{ method: string; path: string; n: number; bad: number; ms: number }>;
  errors: Array<{ at: number; method: string; path: string; status: number; country: string | null; err: string | null }>;
  recent: Array<{ at: number; method: string; path: string; status: number; ms: number; country: string | null }>;
}
async function loadAccess() {
  const r = await api<Acc>('GET', '/api/admin/requests');
  if (!r.ok) return;
  const a = r.body;
  const n = (span: string | null, test: (c: number) => boolean) => a.cls.filter((x) => (span ? x.span === span : true) && test(x.cls)).reduce((s, x) => s + x.n, 0);
  const all24 = n('24h', () => true), ok24 = n('24h', (c) => c < 4), e24 = n('24h', (c) => c >= 5), u24 = n('24h', (c) => c === 4);
  const s = $('ac-stats');
  s.textContent = '';
  s.append(
    stat('アクセス(24時間)', `${all24}回`), stat('正常(200番台など)', all24 ? `${Math.round((ok24 / all24) * 100)}%` : '…'),
    stat('入力ミス・未ログイン(400番台)', `${u24}回`), stat('サイト側のエラー(500番台)', `${e24}回`),
    stat('アクセス(7日)', `${n(null, () => true)}回`), stat('エラー(7日・500番台)', `${n(null, (c) => c >= 5)}回`),
  );
  const er = $('ac-errors');
  er.textContent = '';
  if (!a.errors.length) er.append(h('p', 'note ok', 'エラーはありません。'));
  else table(er.appendChild(h('table', 'tbl')) as HTMLElement, ['日時', 'API', '状態', '国', '内容'],
    a.errors.map((x) => [fmtDate(x.at), `${x.method} ${x.path}`, String(x.status), x.country ?? '不明', x.err ?? '']));
  const co = $('ac-countries');
  co.textContent = '';
  const cm = Math.max(1, ...a.countries.map((x) => x.n));
  if (!a.countries.length) co.append(h('p', 'note', 'まだデータがありません。'));
  for (const x of a.countries) co.append(h('div', 'an-row', h('span', 'an-l', x.country), bar((x.n / cm) * 100, 'var(--c-guest)'), h('span', 'an-v', `${x.n}回`)));
  table($('ac-paths'), ['API', '回数', 'うち失敗', '平均(ミリ秒)'], a.paths.map((x) => [`${x.method} ${x.path}`, String(x.n), String(x.bad), String(x.ms)]));
  table($('ac-recent'), ['日時', 'API', '状態', '時間', '国'], a.recent.map((x) => [fmtDate(x.at), `${x.method} ${x.path}`, String(x.status), `${x.ms}ms`, x.country ?? '不明']));
}

// ---- 直近7日のまとめ・この端末の集計除外 ----
async function loadReport() {
  const r = await api<{ text: string }>('GET', '/api/admin/report');
  $('ov-report').textContent = r.ok ? r.body.text : '読み込めませんでした';
}
const ntBtn = $<HTMLButtonElement>('nt-toggle');
const ntPaint = () => (ntBtn.textContent = excluded() ? '集計から外しています(押すと含めるに戻す)' : 'この端末を集計から外す');
ntPaint();
ntBtn.addEventListener('click', () => {
  setExcluded(!excluded());
  ntPaint();
});

// ---- メールの設定状態とテスト送信 ----
async function loadMail() {
  const r = await api<{ enabled: boolean; provider: string; hasKey: boolean; from: string; daysLeft: number | null; expires: string | null; lastOk: number | null; alert: string | null }>('GET', '/api/admin/mail-test');
  if (!r.ok) return;
  const m = r.body;
  $('mail-st').textContent = m.enabled
    ? `送信できます(送信元: ${m.from}${m.provider === 'console' ? '・開発用' : ''})。届くか確かめるには、下のボタンを押してください。`
    : m.hasKey ? `送信元のメールアドレスが未設定です。Cloudflare にシークレット MAIL_FROM(サービス専用のアドレス)を登録してください。` : '未設定です。Cloudflare に BREVO_API_KEY を登録すると、登録完了メールとパスワード再設定が使えるようになります(docs/MANUAL_ACTIONS.md)。';
  if (m.enabled && m.provider !== 'console') {
    $('mail-st').textContent += ` APIキーの期限: ${m.expires ?? '未記録'}${m.daysLeft !== null ? `(残り${m.daysLeft}日)` : ''}。最後に送れた日時: ${fmtDate(m.lastOk)}。`;
  }
  const al = $('mail-alert');
  al.hidden = !m.alert;
  al.textContent = m.alert ? `⚠ ${m.alert}。手順は docs/private/OPERATIONS.md の「メールのAPIキー」を見てください。` : '';
  $('mail-test').hidden = !m.enabled;
}
$('mail-test').addEventListener('click', async () => {
  const b = $<HTMLButtonElement>('mail-test');
  b.disabled = true;
  const r = await api('POST', '/api/admin/mail-test', {});
  b.disabled = false;
  $('mail-msg').textContent = r.ok ? '送信しました。受信箱(届かなければ迷惑メール)を確認してください。'
    : r.status === 429 ? '回数が多すぎます。1時間ほど待ってください。' : '送信できませんでした。「ログ」タブの「メール失敗」で理由を確認してください。';
});

// ---- タブ ----
document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) =>
  b.addEventListener('click', () => {
    document.querySelectorAll('[data-tab]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    for (const t of ['overview', 'users', 'logs', 'access']) $(`tab-${t}`).hidden = t !== b.dataset.tab;
    if (b.dataset.tab === 'users') void loadUsers();
    if (b.dataset.tab === 'logs') void loadLogs();
    if (b.dataset.tab === 'access') void loadAccess();
    if (b.dataset.tab === 'overview') void loadOverview();
  }),
);

async function start() {
  const res = await api<{ email: string | null; admin?: boolean }>('GET', '/api/me');
  const me = { ...res, ok: res.ok && !!res.body.email };
  const ok = me.ok && !!me.body.admin;
  $('ad-main').hidden = !ok;
  $('ad-login').hidden = ok;
  if (me.ok && !me.body.admin) $('ad-err').textContent = 'このアカウントには管理者権限がありません。';
  if (ok) {
    $('ad-who').textContent = me.body.email;
    await loadOverview();
    void loadMail();
    void loadReport();
  }
}
$('ad-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const r = await api('POST', '/api/auth/login', { email: $<HTMLInputElement>('ad-email').value, password: $<HTMLInputElement>('ad-pw').value });
  if (r.ok) {
    $<HTMLInputElement>('ad-pw').value = '';
    await start();
  } else $('ad-err').textContent = ERR[String(r.body.error)] ?? 'エラーが発生しました';
});
$('ad-logout').addEventListener('click', async () => {
  await api('POST', '/api/auth/logout', {});
  await start();
});
void start();
