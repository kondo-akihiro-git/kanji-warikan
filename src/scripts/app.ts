import { maybeIn } from './common';
import { calculate, LIMITS, type CalcInput, type CalcResult, type ErrItem, type ProfitMode } from '../features/calculator/calc';
import { priceWarning, profitWarning } from '../features/calculator/warnings';
import { addHistory, clearHistory, loadHistory, MAX_HISTORY, parseEntry, replaceHistory, type Saved } from '../features/calculator/storage';
import { track as mtrack } from './measure';
import { CUR, CUR_KEY, getCur, isCur, LANG_CUR, money, type Cur } from '../features/calculator/currency';

interface Cfg {
  lang: string; cur: string; defaultUnit: number; err: Record<string, string>; w: string[]; w3x: string; target: string;
  histLine: string; histEmpty: string; lastLine: string; expensePh: string;
}
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const cfg: Cfg = JSON.parse($('cfg').textContent || '{}');
// 通貨: ヘッダーで選んだもの(未選択なら言語の通貨)。計算は1つの通貨だけで行う
let cur: Cur = LANG_CUR[cfg.lang] ?? 'JPY';
const yen = (n: number, c: Cur = cur) => money(c, n, cfg.lang);
const state = { warnFrom: 12, people: 5, org: 1, discount: 0, mode: 'perOrganizer' as ProfitMode };

const expense = $<HTMLInputElement>('expense');
const profit = $<HTMLInputElement>('profit');
const dpct = $<HTMLInputElement>('dpct');
const unitSel = $<HTMLSelectElement>('unit');
const err = $('err');
const go = $<HTMLButtonElement>('go');

const digits = (s: string, max = 10) =>
  s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/[^0-9]/g, '').slice(0, max);
const num = (s: string) => (s === '' ? 0 : Number(s));
const fmtInput = (el: HTMLInputElement) => {
  el.value = digits(el.value);
  if (el.value) el.value = Number(el.value).toLocaleString('en-US');
};
const raw = (el: HTMLInputElement) => digits(el.value);

// 入力欄の値が使われている(ボタンのどれにも当てはまらない値)ときは、入力欄を色付きにして「反映中」と分かるようにする
function markOn() {
  const chips = (g: string) => [...document.querySelectorAll<HTMLElement>(`${g} .chip`)].map((b) => b.dataset.v);
  profit.classList.toggle('on', raw(profit) !== '' && !chips('#pchips').includes(String(num(raw(profit)))));
  dpct.classList.toggle('on', dpct.value !== '' && !chips('#disc').includes(String(num(dpct.value))));
}
function press(group: HTMLElement, v: string | null) {
  group.querySelectorAll<HTMLElement>('.chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
  markOn();
}
function syncPeople() {
  $<HTMLInputElement>('people').value = String(state.people);
  $<HTMLInputElement>('org').value = String(state.org);
}
function syncDiscount(from: 'chip' | 'input' | 'restore') {
  const hit = [0, 30, 50, 70, 100].includes(state.discount) ? String(state.discount) : null;
  press($('disc'), hit);
  if (from !== 'input') dpct.value = state.discount === 0 ? '' : String(state.discount);
  markOn();
}

document.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((b) =>
  b.addEventListener('click', () => {
    const d = Number(b.dataset.d);
    if (b.dataset.step === 'people') state.people = Math.min(LIMITS.maxPeople, Math.max(2, state.people + d));
    else state.org = Math.min(LIMITS.maxOrganizers, Math.max(1, state.org + d));
    syncPeople();
  }),
);
for (const [id, key, max] of [['people', 'people', 3], ['org', 'org', 2]] as const) {
  const el = $<HTMLInputElement>(id);
  el.addEventListener('input', () => {
    el.value = digits(el.value, max);
    state[key] = num(el.value); // 範囲外・空は「計算する」でエラー表示
  });
  el.addEventListener('blur', () => { el.value = String(state[key]); });
}
$('disc').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('.chip');
  if (!b) return;
  const v = Number(b.dataset.v);
  state.discount = state.discount === v ? 0 : v; // 選択中をもう一度押すと解除
  syncDiscount('chip');
});
dpct.addEventListener('input', () => {
  dpct.value = digits(dpct.value, 3);
  state.discount = Math.min(100, num(dpct.value));
  if (num(dpct.value) > 100) dpct.value = '100';
  syncDiscount('input');
});
$('mode').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('.chip');
  if (!b) return;
  state.mode = b.dataset.v as ProfitMode;
  press($('mode'), b.dataset.v!);
});
$('pchips').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('button.chip');
  if (!b) return;
  profit.value = Number(b.dataset.v).toLocaleString('en-US');
  press($('pchips'), b.dataset.v!);
});
profit.addEventListener('input', () => {
  fmtInput(profit);
  press($('pchips'), profit.value === '' ? '0' : String(num(raw(profit))));
});
expense.addEventListener('input', () => fmtInput(expense));

function read(): CalcInput & { unit: number } {
  return {
    expense: num(raw(expense)),
    people: state.people,
    organizers: state.org,
    discount: state.discount,
    profitMode: state.mode,
    profit: num(raw(profit)),
    unit: Number(unitSel.value),
  };
}

const msg = (e: ErrItem | undefined) =>
  e ? (cfg.err[e.code] ?? cfg.err.calc ?? '').replace('{n}', e.n === undefined ? '' : e.n.toLocaleString('en-US')) : '';

// 参加者への連絡用の文章(日本語版のみ)。コピーして、LINEなどに貼り付けてもらう想定
let notice = '';
const copyBtn = document.getElementById('copy-msg') as HTMLButtonElement | null;
copyBtn?.addEventListener('click', async () => {
  let ok = false;
  try {
    await navigator.clipboard.writeText(notice);
    ok = true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = notice;
    document.body.append(ta);
    ta.select();
    ok = document.execCommand('copy');
    ta.remove();
  }
  $('copy-done').textContent = ok ? 'コピーしました' : 'コピーできませんでした';
  copyBtn.classList.toggle('done', ok);
  setTimeout(() => { $('copy-done').textContent = ''; copyBtn.classList.remove('done'); }, 2000);
});

function show(input: CalcInput, r: CalcResult) {
  if (copyBtn) {
    notice = [
      '【飲み会代のお知らせ】', `参加者: 1人 ${yen(r.guestPrice)}`, `幹事: 1人 ${yen(r.organizerPrice)}`, `(総人数${input.people}人・幹事${input.organizers}人)`,
      ...(input.discount > 0 ? [`※幹事は${input.discount}%割引です。`] : []),
      `※お釣りが出にくいよう、${yen(input.unit ?? 100)}単位にしています。`,
      ...(r.actualProfit > 0 ? [`※費用より${yen(r.actualProfit)}多く集まります。余りの使い道は幹事からお知らせします。`] : []),
      'よろしくお願いします。', '', `(幹事ワリカンで計算 ${location.origin}/)`,
    ].join('\n');
    copyBtn.hidden = false;
    $('copy-done').textContent = '';
  }
  $('r-guest').textContent = yen(r.guestPrice);
  $('r-org').textContent = yen(r.organizerPrice);
  $('r-base').textContent = yen(r.basePrice);
  $('r-col').textContent = yen(r.collected);
  $('r-ap').textContent = yen(r.actualProfit);
  $('r-apt').textContent = cfg.target.replace('{v}', yen(r.targetProfitTotal));
  const w = priceWarning(r, state.warnFrom);
  $('w-price').textContent = w.level > 0 ? (cfg.w[w.level - 1] ?? '').replace('{r}', w.ratio) : '';
  $('w-profit').textContent = profitWarning(r, input.expense) ? cfg.w3x : '';
}

function restore(s: Saved) {
  const i = s.input;
  const sc = s.cur ?? LANG_CUR[cfg.lang] ?? 'JPY';
  if (sc !== cur) {
    // 記録した時の通貨に切り替える(ヘッダーの表示も合わせる)
    try { localStorage.setItem(CUR_KEY, sc); } catch { /* 無視 */ }
    window.dispatchEvent(new CustomEvent<Cur>('kw-cur', { detail: sc }));
  }
  expense.value = String(i.expense);
  fmtInput(expense);
  profit.value = String(i.profit);
  fmtInput(profit);
  Object.assign(state, { people: i.people, org: i.organizers, discount: i.discount, mode: i.profitMode });
  unitSel.value = String(i.unit);
  syncPeople();
  syncDiscount('restore');
  press($('mode'), state.mode);
  press($('pchips'), String(i.profit));
  err.textContent = '';
}

const dlg = $<HTMLDialogElement>('hist-dlg');
function renderHistory() {
  const list = loadHistory();
  $('hist-n').textContent = list.length ? ` (${list.length})` : '';
  lastBtn.disabled = list.length === 0;
  const l0 = list[0];
  $('last-sum').textContent = l0 ? cfg.lastLine.replace('{e}', yen(l0.input.expense, l0.cur ?? LANG_CUR[cfg.lang])).replace('{p}', String(l0.input.people)).replace('{o}', String(l0.input.organizers)) : '';
  const ul = $('hist-list');
  ul.textContent = '';
  $('hist-empty').hidden = list.length > 0;
  for (const s of list) {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hist-item';
    const d = new Date(s.at);
    const date = isNaN(d.getTime()) ? '' : d.toLocaleString(document.documentElement.lang || undefined, { dateStyle: 'short', timeStyle: 'short' });
    const line = cfg.histLine
      .replace('{e}', yen(s.input.expense, s.cur ?? LANG_CUR[cfg.lang]))
      .replace('{p}', String(s.input.people))
      .replace('{o}', String(s.input.organizers))
      .replace('{g}', yen(s.guestPrice, s.cur ?? LANG_CUR[cfg.lang]));
    const small = document.createElement('small');
    small.textContent = date;
    b.append(small, document.createElement('br'), document.createTextNode(line));
    b.addEventListener('click', () => {
      restore(s);
      dlg.close();
    });
    li.append(b);
    ul.append(li);
  }
}
const lastBtn = $<HTMLButtonElement>('last-open');
lastBtn.addEventListener('click', () => {
  const s = loadHistory()[0];
  if (s) restore(s);
});
$('hist-open').addEventListener('click', () => {
  renderHistory();
  dlg.showModal();
});
$('hist-close').addEventListener('click', () => dlg.close());
$('hist-clear').addEventListener('click', () => {
  clearHistory();
  renderHistory();
  pushHistory();
});

// ---- ログイン中は、計算履歴をサーバーにも保存し、スマホ・PCなど、どの端末でも同じ履歴にする ----
const SYNC_KEY = 'kw_hist_user';
let syncOn = false;
function pushHistory() {
  if (!syncOn) return;
  void fetch('/api/history', {
    method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ history: loadHistory() }),
  }).catch(() => undefined);
}
async function syncHistory(email: string) {
  const r = await fetch('/api/history', { credentials: 'same-origin' });
  if (!r.ok) return;
  const server = ((await r.json()) as { history?: unknown[] }).history?.map(parseEntry).filter((x): x is Saved => !!x) ?? [];
  const key = (s: Saved) => `${s.at}|${s.cur ?? ''}|${JSON.stringify(s.input)}`;
  let seen: string | null = null;
  try { seen = localStorage.getItem(SYNC_KEY); } catch { /* 無視 */ }
  // この端末で初めてログインしたときだけ、端末の履歴とサーバーの履歴を合わせる。2回目からはサーバーの履歴に合わせる
  let list = server;
  if (seen !== email) {
    const m = new Map<string, Saved>();
    for (const x of [...server, ...loadHistory()]) m.set(key(x), x);
    list = [...m.values()].sort((a, b) => b.at.localeCompare(a.at)).slice(0, MAX_HISTORY);
    try { localStorage.setItem(SYNC_KEY, email); } catch { /* 無視 */ }
  }
  replaceHistory(list);
  syncOn = true;
  renderHistory();
  const t = document.getElementById('hist-t');
  if (t && cfg.lang === 'ja') t.textContent = '計算履歴(ログイン中は、スマホ・PCなど、どの端末でも同じ履歴・最大20件)';
  if (list.length !== server.length || list.some((x, i) => key(x) !== key(server[i]!))) pushHistory();
}

// ---- マイページの「この設定で計算する」から来たとき、その設定で計算する ----
try {
  const raw = localStorage.getItem('kw_restore');
  if (raw) {
    localStorage.removeItem('kw_restore');
    const s = parseEntry(JSON.parse(raw));
    if (s) queueMicrotask(() => { restore(s); $<HTMLFormElement>('f').requestSubmit(); });
  }
} catch { /* 無視 */ }
dlg.addEventListener('click', (e) => {
  if (e.target === dlg) dlg.close();
});

// ---- 匿名の利用計測(金額・人数は送らない。自分の端末を外す仕組みは measure.ts) ----
const track = (type: 'calc' | 'click', label?: string) => mtrack(type, { label });
// 広告・アフィリエイトリンク(data-ad="名前")のクリック数を計測
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLElement>('[data-ad]');
  if (a) track('click', a.dataset.ad);
});

// ---- ログイン中のデフォルト設定を初期値に反映 ----
interface Defaults { people: number; organizers: number; discount: number; profitMode: ProfitMode; profit: number; unit: number; warnFrom?: number; expense?: number; currency?: string }
function applyDefaults(d: Defaults) {
  state.warnFrom = d.warnFrom ?? 12;
  const dc: Cur = isCur(d.currency) ? d.currency : 'JPY';
  // この端末でヘッダーから通貨を選んでいなければ、初期設定の通貨を使う
  let chosen = false;
  try { chosen = isCur(localStorage.getItem(CUR_KEY)); } catch { /* 無視 */ }
  if (!chosen && dc !== cur) window.dispatchEvent(new CustomEvent<Cur>('kw-cur', { detail: dc }));
  Object.assign(state, { people: d.people, org: d.organizers, discount: d.discount, mode: d.profitMode });
  syncPeople();
  syncDiscount('restore');
  press($('mode'), state.mode);
  if (cur !== dc) return; // 金額の初期設定は、その通貨のときだけ使う
  if (d.expense) { expense.value = String(d.expense); fmtInput(expense); }
  profit.value = d.profit ? d.profit.toLocaleString('en-US') : '';
  unitSel.value = String(d.unit);
  syncPeople();
  syncDiscount('restore');
  press($('mode'), state.mode);
  press($('pchips'), String(d.profit));
}

let last: (CalcInput & { unit: number }) | null = null;
// 入力を始めたあとに初期設定が届いても、入力を上書きしない
let touched = false;
for (const ev of ['input', 'click', 'change']) $('f').addEventListener(ev, () => { touched = true; }, { once: true });
let lastCur: Cur = cur;

$('f').addEventListener('submit', (e) => {
  e.preventDefault();
  if (go.disabled) return;
  const input = read();
  go.disabled = true;
  go.setAttribute('aria-busy', 'true');
  setTimeout(() => {
    const r = calculate(input);
    if (r.ok) {
      err.textContent = '';
      last = input;
      lastCur = cur;
      track('calc');
      show(input, r);
      addHistory({ input, cur, guestPrice: r.guestPrice, organizerPrice: r.organizerPrice, collected: r.collected, at: new Date().toISOString() });
      renderHistory();
      pushHistory();
    } else {
      err.textContent = msg(r.errors[0]);
    }
    go.disabled = false;
    go.removeAttribute('aria-busy');
  }, 350);
});

// 通貨を切り替える: きざみ・利益のボタン・例の金額を、その通貨に合わせて作り直す
function setCur(c: Cur, keepInputs = false) {
  const changed = c !== cur;
  cur = c;
  const info = CUR[c];
  const keep = unitSel.value;
  unitSel.textContent = '';
  for (const u of info.units) unitSel.append(new Option(yen(u), String(u)));
  unitSel.value = info.units.map(String).includes(keep) && !changed ? keep : String(info.unit);
  const pc = $('pchips');
  pc.querySelectorAll('button.chip').forEach((b) => b.remove());
  for (const v of info.chips.slice().reverse()) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.dataset.v = String(v);
    b.textContent = v.toLocaleString('en-US');
    pc.prepend(b);
  }
  expense.placeholder = cfg.expensePh.replace(/[\d,]+/, info.ex.toLocaleString('en-US'));
  if (changed && !keepInputs) {
    // 通貨が変わったら、前の通貨の金額は使わない
    expense.value = '';
    profit.value = '';
    last = null;
    err.textContent = '';
    for (const id of ['r-guest', 'r-org', 'r-base', 'r-col', 'r-ap']) $(id).textContent = '…';
    for (const id of ['r-apt', 'w-price', 'w-profit']) $(id).textContent = '';
    if (copyBtn) copyBtn.hidden = true;
  }
  press(pc, profit.value === '' ? '0' : String(num(raw(profit))));
}
window.addEventListener('kw-cur', (e) => setCur((e as CustomEvent<Cur>).detail));
window.addEventListener('storage', (e) => { if (e.key === CUR_KEY) setCur(getCur(cfg.lang)); });

setCur(getCur(cfg.lang));
syncPeople();
renderHistory();

// ---- ログイン中のみ: マイページへ保存(日本語版のみ) ----
const saveBtn = document.getElementById('save-open') as HTMLButtonElement | null;
if (saveBtn) {
  const sd = $<HTMLDialogElement>('save-dlg');
  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  (maybeIn() ? fetch('/api/me', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)) : Promise.resolve(null))
    .then((me: { email?: string | null; hasSettings?: boolean; settings?: Defaults } | null) => {
      if (!me?.email) {
        $('save-signup').hidden = false;
        return;
      }
      saveBtn.hidden = false;
      document.getElementById('save-note')?.remove();
      void syncHistory(me.email).catch(() => undefined);
      if (me.settings?.warnFrom !== undefined) state.warnFrom = me.settings.warnFrom;
      if (me.hasSettings && me.settings && !touched && !last) applyDefaults(me.settings);
    })
    .catch(() => undefined);
  saveBtn.addEventListener('click', () => {
    $('save-msg').textContent = last ? '' : '先に「計算する」を押してください';
    $('save-done').textContent = '';
    $<HTMLInputElement>('save-date').value = today();
    const n = new Date();
    $<HTMLInputElement>('save-name').value = `${n.getFullYear()}年${n.getMonth() + 1}月${n.getDate()}日 飲み会`;
    sd.showModal();
  });
  // 未登録のまま「無料登録して記録」を押したとき、入力内容を一時的にこの端末へ控えておく(登録後に自動で記録する)
  $('save-signup').addEventListener('click', () => {
    const input = read();
    if (!calculate(input).ok) return;
    const n = new Date();
    try {
      localStorage.setItem('kw_pending', JSON.stringify({ input, currency: cur, name: `${n.getFullYear()}年${n.getMonth() + 1}月${n.getDate()}日 飲み会`, date: today(), at: Date.now() }));
    } catch { /* 保存できなくても遷移は続ける */ }
  });
  $('save-cancel').addEventListener('click', () => sd.close());
  $('save-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!last) return;
    const r = await fetch('/api/events', {
      method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: $<HTMLInputElement>('save-name').value, date: $<HTMLInputElement>('save-date').value, input: last, currency: lastCur }),
    });
    if (r.ok) {
      sd.close();
      $('save-done').textContent = '記録しました。マイページの「記録した飲み会」で確認できます。';
    } else $('save-msg').textContent = r.status === 401 ? 'ログインが切れました。マイページでもう一度ログインしてください' : '記録できませんでした。名前と日付(例 2026-12-08)を確認してください';
  });
}
