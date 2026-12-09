import { $, ERR, api, h, ready } from './common';
import { excluded, setExcluded } from './measure';
import { curOf, renderAnalysis, type Ev } from './analysis';
import { CUR, isCur, money, sym, type Cur } from '../features/calculator/currency';

interface Settings { people: number; organizers: number; discount: number; profitMode: 'perOrganizer' | 'total'; profit: number; unit: number; warnFrom: number; expense: number; currency?: string }
interface Me { email: string; admin: boolean; settings: Settings; hasSettings: boolean }

// ---- 認証 ----
let mode: 'login' | 'register' = 'login';
document.querySelectorAll<HTMLButtonElement>('#auth [data-mode]').forEach((b) =>
  b.addEventListener('click', () => {
    mode = b.dataset.mode as typeof mode;
    document.querySelectorAll('#auth [data-mode]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $('a-go').textContent = mode === 'login' ? 'ログイン' : '登録する';
    $('a-h').textContent = mode === 'login' ? 'メールアドレスでログイン' : 'メールアドレスで登録';
    $('g-login').textContent = mode === 'login' ? 'Googleアカウントでログイン' : 'Googleアカウントで登録';
    $('g-note').textContent = mode === 'login' ? 'Googleのアカウントを選ぶだけでログインできます。' : 'Googleのアカウントを選ぶだけで登録できます。パスワードを決める必要はありません。当サービスが受け取るのは、メールアドレスだけです。';
    $<HTMLInputElement>('a-pw').autocomplete = mode === 'login' ? 'current-password' : 'new-password';
    $('a-err').textContent = '';
    $('forgot-wrap').hidden = mode !== 'login' || !mailOn;
  }),
);
$('auth-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('auth-form').querySelector('button[type=submit]') as HTMLButtonElement;
  btn.disabled = true;
  const r = await api('POST', `/api/auth/${mode}`, { email: $<HTMLInputElement>('a-email').value, password: $<HTMLInputElement>('a-pw').value });
  btn.disabled = false;
  if (r.status === 202) {
    $<HTMLInputElement>('a-pw').value = '';
    $('a-err').textContent = '';
    $('a-sent').textContent = `${String(r.body.email)} に確認メールを送りました。メールのリンクを開くと登録が完了します(24時間以内。届かない場合は迷惑メールもご確認ください)。`;
  } else if (r.ok) {
    $<HTMLInputElement>('a-pw').value = '';
    await start();
  } else {
    $('a-sent').textContent = '';
    $('a-err').textContent = ERR[String(r.body.error)] ?? 'エラーが発生しました';
  }
});

// ---- パスワード再設定の申込 ----
let mailOn = false;
$('forgot-link').addEventListener('click', () => {
  $('forgot-box').hidden = !$('forgot-box').hidden;
});
$('forgot-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const r = await api('POST', '/api/auth/forgot', { email: $<HTMLInputElement>('f-email').value });
  $('f-msg').textContent = r.ok ? '登録されているメールアドレスの場合、再設定のご案内を送信しました(届かない場合は迷惑メールもご確認ください)。' : (ERR[String(r.body.error)] ?? 'エラーが発生しました');
});

// ---- ダッシュボード ----
const modeName = (m?: string) => (m === 'total' ? '幹事全員の合計' : '幹事1人あたり');
/** 記録した飲み会の、計算に使った設定と結果 */
function detailRows(e: Ev): [string, string][] {
  const c = curOf(e);
  const y = (n: number) => money(c, n);
  return [
    ['開催日', e.date], ['通貨', c], ['費用の合計', y(e.expense)], ['金額のきざみ', y(e.unit)],
    ['総人数(幹事を含む)', `${e.people}人`], ['幹事の人数', `${e.organizers}人`],
    ['幹事の利益', e.profitTarget === undefined ? '…' : `${modeName(e.profitMode)} ${y(e.profitTarget)}`],
    ['幹事1人の割引', `${e.discount}%`], ['基本料金(費用÷人数)', y(e.basePrice)],
    ['参加者1人の金額', y(e.guestPrice)], ['幹事1人の金額', y(e.organizerPrice)],
    ['集まるお金の合計', y(e.collected)], ['利益の合計', y(e.profit)], ['集金した', e.paid === 1 ? 'はい' : 'いいえ'],
  ];
}
/** 表計算ソフト(Excelなど)で開けるCSV。数式として動かないよう、記号で始まる値は ' を付ける */
function toCsv(list: Ev[]): string {
  const cell = (v: string | number) => {
    let t = String(v);
    if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`;
    return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  const head = ['名前', '開催日', '通貨', '費用の合計', '金額のきざみ', '総人数(幹事を含む)', '幹事の人数', '幹事の利益の指定', '幹事の利益(指定額)',
    '幹事1人の割引(%)', '基本料金', '参加者1人の金額', '幹事1人の金額', '集まるお金の合計', '利益の合計', '集金した'];
  const rows = list.map((e) => [e.name, e.date, curOf(e), e.expense, e.unit, e.people, e.organizers, modeName(e.profitMode), e.profitTarget ?? '',
    e.discount, e.basePrice, e.guestPrice, e.organizerPrice, e.collected, e.profit, e.paid === 1 ? 'はい' : 'いいえ']);
  return '\ufeff' + [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}
$('csv-dl').addEventListener('click', () => {
  if (!evs.length) return;
  const d = new Date();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([toCsv(evs)], { type: 'text/csv;charset=utf-8' }));
  a.download = `幹事ワリカン_記録_${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
const els = () => ({ stats: $('stats'), month: $('an-month'), rate: $('an-rate'), price: $('an-price'), cur: document.getElementById('an-cur') });
let evs: Ev[] = [];
// 記録の一覧は10件ずつ表示する
const PER = 10;
let evPage = 1;
function evPager() {
  const el = $('ev-pager');
  el.textContent = '';
  const pages = Math.max(1, Math.ceil(evs.length / PER));
  if (pages === 1) return;
  const b = (t: string, p: number, on: boolean) => {
    const x = h('button', 'chip', t) as HTMLButtonElement;
    x.type = 'button';
    x.disabled = !on;
    x.addEventListener('click', () => { evPage = p; renderList(); $('ev-list').scrollIntoView({ block: 'start' }); });
    return x;
  };
  el.append(b('← 前へ', evPage - 1, evPage > 1), h('span', 'note nw', `${evPage} / ${pages}ページ`), b('次へ →', evPage + 1, evPage < pages));
}
/** 記録した条件で計算ページを開き、その場で計算し直す */
function openWith(e: Ev) {
  try {
    localStorage.setItem('kw_restore', JSON.stringify({
      input: { expense: e.expense, people: e.people, organizers: e.organizers, discount: e.discount, profitMode: e.profitMode ?? 'perOrganizer', profit: e.profitTarget ?? 0, unit: e.unit },
      cur: curOf(e), guestPrice: e.guestPrice, organizerPrice: e.organizerPrice, collected: e.collected, at: new Date().toISOString(),
    }));
  } catch { /* 保存できなくても移動はする */ }
  location.href = '/';
}
// ---- いつもの条件: よく使う人数・割引・利益の組み合わせから、すぐ計算できる ----
const discText = (d: number) => (d === 0 ? '割引なし' : d === 100 ? '幹事は無料' : d === 50 ? '幹事は半額' : `幹事${d}%割引`);
function renderUsual() {
  const box = $('usual');
  const list = $('usual-list');
  list.textContent = '';
  const groups = new Map<string, { e: Ev; n: number }>();
  for (const e of evs) {
    const k = [e.people, e.organizers, e.discount, e.profitMode ?? 'perOrganizer', e.profitTarget ?? 0, e.unit, curOf(e)].join('|');
    const g = groups.get(k);
    if (g) g.n++;
    else groups.set(k, { e, n: 1 });
  }
  const top = [...groups.values()].sort((a, b) => b.n - a.n).slice(0, 3);
  box.hidden = top.length === 0;
  for (const { e, n } of top) {
    const yen = (v: number) => money(curOf(e), v);
    const go = h('button', 'chip', 'この条件で計算') as HTMLButtonElement;
    go.type = 'button';
    go.addEventListener('click', () => openWith(e));
    const prof = (e.profitTarget ?? 0) > 0 ? `利益${yen(e.profitTarget ?? 0)}(${e.profitMode === 'total' ? '合計' : '1人あたり'})` : '利益なし';
    list.append(h('li', 'usual-i', h('div', '', h('b', '', `${e.people}人(幹事${e.organizers}人)`), h('span', 'note', ` ${n}回`),
      h('div', 'ev-s', `${discText(e.discount)}・${prof}・${yen(e.unit)}単位`)), go));
  }
}
function renderList() {
  const ul = $('ev-list');
  ul.textContent = '';
  const pages = Math.max(1, Math.ceil(evs.length / PER));
  if (evPage > pages) evPage = pages;
  for (const e of evs.slice((evPage - 1) * PER, evPage * PER)) {
    const yen = (n: number) => money(curOf(e), n);
    const del = h('button', 'linkbtn', '削除') as HTMLButtonElement;
    del.type = 'button';
    del.addEventListener('click', async () => {
      if (!confirm(`「${e.name}」の記録を削除しますか?`)) return;
      await api('DELETE', `/api/events/${e.id}`);
      await load();
    });
    const cb = h('input', '') as HTMLInputElement;
    cb.type = 'checkbox';
    cb.checked = e.paid === 1;
    cb.addEventListener('change', async () => {
      cb.disabled = true;
      const r = await api('PATCH', `/api/events/${e.id}`, { paid: cb.checked });
      cb.disabled = false;
      if (!r.ok) cb.checked = !cb.checked;
      else e.paid = cb.checked ? 1 : 0;
      li.classList.toggle('paid', cb.checked);
      void renderAnalysis(evs, els());
    });
    const paid = h('label', 'paidbox', cb, '集金した');
    const reuse = h('button', 'chip', '同じ条件で計算し直す') as HTMLButtonElement;
    reuse.type = 'button';
    reuse.addEventListener('click', () => openWith(e));
    const close = h('button', 'linkbtn', '閉じる ▲') as HTMLButtonElement;
    close.type = 'button';
    close.addEventListener('click', () => { (det as HTMLDetailsElement).open = false; });
    const dl = h('dl', 'ev-dl');
    for (const [k, v] of detailRows(e)) dl.append(h('dt', '', k), h('dd', '', v));
    const det = h('details', 'ev-d',
      h('summary', '', h('b', '', e.name), h('small', '', ` ${e.date}`),
        h('div', 'ev-s', `費用${yen(e.expense)}・${e.people}人(幹事${e.organizers}人)`),
        h('div', 'ev-s', `参加者${yen(e.guestPrice)}・幹事${yen(e.organizerPrice)}・利益${yen(e.profit)}`),
        h('span', 'ev-open', '詳細を開く ▼')),
      dl, h('div', 'ev-btns', reuse, close));
    const li = h('li', e.paid === 1 ? 'ev paid' : 'ev', h('div', 'ev-m', det), h('div', 'ev-a', paid, del));
    ul.append(li);
  }
  evPager();
  renderUsual();
  $('ev-empty').hidden = evs.length > 0;
  $<HTMLButtonElement>('csv-dl').hidden = evs.length === 0;
}
async function load() {
  const r = await api<{ events?: Ev[] }>('GET', '/api/events');
  if (r.ok) {
    evs = r.body.events ?? [];
    void renderAnalysis(evs, els());
    renderList();
  }
}

// ---- デフォルト設定 ----
const sf = (id: string) => $<HTMLInputElement | HTMLSelectElement>(id);
const digits = (s: string) => Number(s.replace(/[^0-9]/g, '') || '0');
// 通貨に合わせて、きざみの選択肢と金額の記号を作り直す
function setSettingsCur(c: Cur, unit?: number) {
  sf('s-cur').value = c;
  const u = sf('s-unit') as HTMLSelectElement;
  u.textContent = '';
  for (const v of CUR[c].units) u.append(new Option(money(c, v), String(v)));
  u.value = String(unit !== undefined && CUR[c].units.includes(unit) ? unit : CUR[c].unit);
  document.querySelectorAll('.s-sym').forEach((e) => (e.textContent = sym(c)));
}
sf('s-cur').addEventListener('change', () => {
  const c = sf('s-cur').value;
  if (isCur(c)) setSettingsCur(c);
});
function fillSettings(s: Settings) {
  setSettingsCur(isCur(s.currency) ? s.currency : 'JPY', s.unit);
  sf('s-expense').value = s.expense ? String(s.expense) : '';
  sf('s-people').value = String(s.people);
  sf('s-org').value = String(s.organizers);
  sf('s-disc').value = String(s.discount);
  sf('s-mode').value = s.profitMode;
  sf('s-profit').value = String(s.profit);
  sf('s-warn').value = String(s.warnFrom ?? 12);
}
$('settings-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const r = await api('PUT', '/api/settings', {
    expense: digits(sf('s-expense').value) || 0, people: digits(sf('s-people').value), organizers: digits(sf('s-org').value), discount: digits(sf('s-disc').value),
    currency: sf('s-cur').value, profitMode: sf('s-mode').value, profit: digits(sf('s-profit').value), unit: Number(sf('s-unit').value), warnFrom: Number(sf('s-warn').value),
  });
  $('s-msg').textContent = r.ok ? '保存しました。計算ページを開くと反映されます。' : '入力を確認してください(総人数は2人以上、幹事の人数は総人数より少なく、割引は0〜100%)。';
});
$('s-reset').addEventListener('click', async () => {
  await api('DELETE', '/api/settings');
  fillSettings({ currency: 'JPY', people: 5, organizers: 1, discount: 0, profitMode: 'perOrganizer', profit: 0, unit: 100, warnFrom: 12, expense: 0 });
  $('s-msg').textContent = '初期設定に戻しました。';
});

// ---- パスワード変更 ----
$('pw-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const n = sf('pw-new').value;
  if (n !== sf('pw-new2').value) {
    $('pw-msg').textContent = '新しいパスワードが一致しません';
    return;
  }
  const r = await api('POST', '/api/me/password', { current: sf('pw-cur').value, password: n });
  $('pw-msg').textContent = r.ok ? 'パスワードを変更しました(他の端末はログアウトされます)。' : (ERR[String(r.body.error)] ?? 'エラーが発生しました');
  if (r.ok) ['pw-cur', 'pw-new', 'pw-new2'].forEach((i) => (sf(i).value = ''));
});

document.querySelectorAll<HTMLButtonElement>('[data-p]').forEach((b) =>
  b.addEventListener('click', () => {
    document.querySelectorAll<HTMLButtonElement>('[data-p]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    document.querySelectorAll<HTMLElement>('.panel').forEach((p) => (p.hidden = p.id !== `p-${b.dataset.p}`));
  }),
);

// 未登録のまま「無料登録して記録」を押した計算結果を、登録・ログイン直後に記録する
async function savePending() {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem('kw_pending');
  } catch { /* 読めなければ何もしない */ }
  if (!raw) return;
  try {
    const p = JSON.parse(raw) as { input: unknown; currency?: string; name: string; date: string; at: number };
    if (Date.now() - p.at > 24 * 3600 * 1000) throw new Error('old');
    const r = await api('POST', '/api/events', { name: p.name, date: p.date, input: p.input, currency: p.currency });
    $('pending-msg').textContent = r.ok ? `さっきの計算結果を「${p.name}」として記録しました。` : 'さっきの計算結果は記録できませんでした。計算ページからもう一度記録してください。';
  } catch {
    $('pending-msg').textContent = 'さっきの計算結果は記録できませんでした。計算ページからもう一度記録してください。';
  }
  try {
    localStorage.removeItem('kw_pending');
  } catch { /* 無視 */ }
}

async function start() {
  const res = await api<Me>('GET', '/api/me');
  const me = { ...res, ok: res.ok && !!res.body.email };
  window.dispatchEvent(new CustomEvent('kw-auth', { detail: me.ok }));
  $('auth').hidden = me.ok;
  if (!me.ok) {
    try {
      $('pending-note').hidden = !localStorage.getItem('kw_pending');
    } catch { /* 無視 */ }
  }
  $('dash').hidden = !me.ok;
  if (me.ok) {
    $('d-email').textContent = me.body.email;
    $('admin-link').hidden = !me.body.admin;
    // 管理者の端末は、何もしなくても利用状況の集計から外す
    if (me.body.admin && !excluded()) setExcluded(true);
    fillSettings(me.body.settings);
    await savePending();
    await load();
  }
}
$('d-logout').addEventListener('click', async () => {
  await api('POST', '/api/auth/logout', {});
  await start();
});
$('d-delete').addEventListener('click', async () => {
  if (!confirm('アカウントと記録した飲み会をすべて削除します。元に戻せません。よろしいですか?')) return;
  await api('DELETE', '/api/me');
  await start();
});
const cfgP = api<{ mail?: boolean; google?: boolean }>('GET', '/api/config').then((c) => {
  mailOn = !!c.body.mail;
  $('g-box').hidden = !c.body.google;
  $('forgot-wrap').hidden = !mailOn || mode !== 'login';
});
// Googleログインから戻ってきたときのエラー表示
{
  const e = new URLSearchParams(location.search).get('e');
  const msg: Record<string, string> = { google: 'Googleでのログインに失敗しました。もう一度お試しください。', google_off: 'Googleでのログインは準備中です。', too_many: '回数が多すぎます。しばらく待ってください。' };
  if (e && msg[e]) $('a-err').textContent = msg[e]!;
  if (e) history.replaceState(null, '', location.pathname);
}
// すべて読み込んでから、いっぺんに表示する
void Promise.all([start(), cfgP]).catch(() => undefined).finally(ready);
