interface Ev {
  id: string; name: string; date: string; expense: number; people: number; organizers: number; discount: number; unit: number;
  guestPrice: number; organizerPrice: number; basePrice: number; collected: number; profit: number;
}
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const yen = (n: number) => '¥' + Math.round(n).toLocaleString('en-US');
type Child = Node | string;
function h(tag: string, cls = '', ...kids: Child[]): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.append(...kids);
  return e;
}
const ERR: Record<string, string> = {
  invalid_email: 'メールアドレスの形式が正しくありません', invalid_password: 'パスワードは8文字以上128文字以内です',
  email_taken: 'このメールアドレスは登録済みです', bad_credentials: 'メールアドレスまたはパスワードが違います',
  too_many: '試行回数が多すぎます。しばらくしてからお試しください', invalid: '入力を確認してください', forbidden: '通信エラーです',
};

async function api(method: string, path: string, data?: unknown): Promise<{ ok: boolean; status: number; body: Record<string, unknown> }> {
  const r = await fetch(path, {
    method, credentials: 'same-origin',
    headers: data === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  let body: Record<string, unknown> = {};
  try { body = await r.json(); } catch { /* 空 */ }
  return { ok: r.ok, status: r.status, body };
}

// ---- 認証 ----
let mode: 'login' | 'register' = 'login';
document.querySelectorAll<HTMLButtonElement>('#auth [data-mode]').forEach((b) =>
  b.addEventListener('click', () => {
    mode = b.dataset.mode as typeof mode;
    document.querySelectorAll('#auth [data-mode]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $('a-go').textContent = mode === 'login' ? 'ログイン' : '登録する';
    $<HTMLInputElement>('a-pw').autocomplete = mode === 'login' ? 'current-password' : 'new-password';
    $('a-err').textContent = '';
  }),
);
$('auth-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('auth-form').querySelector('button[type=submit]') as HTMLButtonElement;
  btn.disabled = true;
  const r = await api('POST', `/api/auth/${mode}`, { email: $<HTMLInputElement>('a-email').value, password: $<HTMLInputElement>('a-pw').value });
  btn.disabled = false;
  if (r.ok) {
    $<HTMLInputElement>('a-pw').value = '';
    await start();
  } else {
    $('a-err').textContent = ERR[String(r.body.error)] ?? 'エラーが発生しました';
  }
});

// ---- ダッシュボード ----
const bar = (pct: number, color: string) => {
  const b = h('div', 'bar-i');
  b.style.width = `${Math.max(2, Math.min(100, pct))}%`;
  b.style.background = color;
  return h('div', 'bar-o', b);
};
const row = (label: string, value: string, pct: number, color: string) =>
  h('div', 'an-row', h('span', 'an-l', label), bar(pct, color), h('span', 'an-v', value));

function render(evs: Ev[]) {
  const total = evs.reduce((a, e) => a + e.profit, 0);
  const col = evs.reduce((a, e) => a + e.collected, 0);
  const stats = $('stats');
  stats.textContent = '';
  const card = (l: string, v: string) => h('div', 'stat', h('span', '', l), h('b', '', v));
  stats.append(
    card('累計の利益', yen(total)), card('保存した飲み会', `${evs.length}件`),
    card('累計の集金額', yen(col)), card('1回あたりの平均利益', evs.length ? yen(total / evs.length) : '—'),
  );

  // ① 月別利益
  const m = new Map<string, number>();
  for (const e of evs) m.set(e.date.slice(0, 7), (m.get(e.date.slice(0, 7)) ?? 0) + e.profit);
  const months = [...m.entries()].sort().slice(-12);
  const mx = Math.max(1, ...months.map(([, v]) => v));
  const am = $('an-month');
  am.textContent = '';
  if (!months.length) am.append(h('p', 'note', 'まだデータがありません。'));
  for (const [k, v] of months) am.append(row(k, yen(v), (v / mx) * 100, 'var(--c-profit)'));

  // ② 利益率ランキング(利益÷実費)
  const ar = $('an-rate');
  ar.textContent = '';
  const rated = evs.map((e) => ({ e, r: e.profit / e.expense })).sort((a, b) => b.r - a.r).slice(0, 5);
  const rm = Math.max(0.0001, ...rated.map((x) => x.r));
  if (!rated.length) ar.append(h('p', 'note', 'まだデータがありません。'));
  for (const { e, r } of rated) ar.append(row(`${e.date.slice(5)} ${e.name}`, `${(r * 100).toFixed(1)}%`, (r / rm) * 100, 'var(--c-guest)'));

  // ③ 会費の高さチェック
  const ap = $('an-price');
  ap.textContent = '';
  if (!evs.length) ap.append(h('p', 'note', 'まだデータがありません。'));
  else {
    const ratios = evs.map((e) => e.guestPrice / e.basePrice);
    const avgR = ratios.reduce((a, b) => a + b, 0) / ratios.length;
    const high = ratios.filter((r) => r >= 1.5).length;
    const avgG = evs.reduce((a, e) => a + e.guestPrice, 0) / evs.length;
    const perOrg = evs.reduce((a, e) => a + e.profit / e.organizers, 0) / evs.length;
    ap.append(
      h('div', 'stats', h('div', 'stat', h('span', '', '一般参加者の平均会費'), h('b', '', yen(avgG))),
        h('div', 'stat', h('span', '', '基本料金に対する平均倍率'), h('b', '', `${avgR.toFixed(2)}倍`)),
        h('div', 'stat', h('span', '', '1.5倍以上だった回数'), h('b', '', `${high}回`)),
        h('div', 'stat', h('span', '', '幹事1人あたり平均利益'), h('b', '', yen(perOrg)))),
      h('p', 'note', high > evs.length / 2 ? '半数以上が基本料金の1.5倍以上です。参加者への説明や金額の見直しを検討してください。' : '会費は基本料金に対しておおむね穏当な範囲です。'),
    );
  }

  // 一覧
  const ul = $('ev-list');
  ul.textContent = '';
  for (const e of evs) {
    const del = h('button', 'linkbtn', '削除') as HTMLButtonElement;
    del.type = 'button';
    del.addEventListener('click', async () => {
      if (!confirm(`「${e.name}」を削除しますか?`)) return;
      await api('DELETE', `/api/events/${e.id}`);
      await load();
    });
    ul.append(h('li', 'ev', h('div', '', h('b', '', e.name), h('small', '', ` ${e.date}`),
      h('div', 'ev-s', `実費${yen(e.expense)}・${e.people}人(幹事${e.organizers}人) → 一般${yen(e.guestPrice)} / 幹事${yen(e.organizerPrice)} / 利益${yen(e.profit)}`)), del));
  }
}

async function load() {
  const r = await api('GET', '/api/events');
  if (r.ok) render((r.body.events as Ev[]) ?? []);
}
async function start() {
  const me = await api('GET', '/api/me');
  $('auth').hidden = me.ok;
  $('dash').hidden = !me.ok;
  if (me.ok) {
    $('d-email').textContent = String(me.body.email);
    await load();
  }
}
$('d-logout').addEventListener('click', async () => {
  await api('POST', '/api/auth/logout', {});
  await start();
});
$('d-delete').addEventListener('click', async () => {
  if (!confirm('アカウントと保存データをすべて削除します。元に戻せません。よろしいですか?')) return;
  await api('DELETE', '/api/me');
  await start();
});
void start();
