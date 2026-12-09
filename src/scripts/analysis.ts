import { api, h } from './common';
import { isCur, money, sym, type Cur } from '../features/calculator/currency';

export interface Ev {
  id: string; name: string; date: string; expense: number; people: number; organizers: number; discount: number; unit: number;
  guestPrice: number; organizerPrice: number; basePrice: number; collected: number; profit: number; paid?: number; currency?: string;
  profitMode?: 'perOrganizer' | 'total'; profitTarget?: number;
}
export interface AnEls { stats: HTMLElement; month: HTMLElement; rate: HTMLElement; price: HTMLElement; cur?: HTMLElement | null }

const bar = (pct: number, color: string) => {
  const b = h('div', 'bar-i');
  b.style.width = `${Math.max(2, Math.min(100, pct))}%`;
  b.style.background = color;
  return h('div', 'bar-o', b);
};
const row = (label: string, value: string, pct: number, color: string, cls = '') =>
  h('div', `an-row${cls}`, h('span', 'an-l', label), bar(pct, color), h('span', 'an-v', value));
const card = (l: string, v: string) => h('div', 'stat', h('span', '', l), h('b', '', v));
const none = () => h('p', 'note', 'まだ集金済みの記録がありません。「記録した飲み会」で、実際に集金したものに「集金した」のチェックを入れると、ここに出ます。');

export const curOf = (e: Ev): Cur => (isCur(e.currency) ? e.currency : 'JPY');
type Sel = Cur | 'conv';
const sels = new WeakMap<HTMLElement, Sel>();
let rates: Promise<{ date: string; rates: Record<string, number> } | null> | null = null;
const getRates = () => (rates ??= api<{ date: string; rates: Record<string, number> }>('GET', '/api/rates').then((r) => (r.ok ? r.body : null)).catch(() => null));

/** 通貨が2つ以上あるときだけ、通貨の切替(と円にまとめる)ボタンを出す */
function curChips(all: Ev[], el: AnEls, curs: Cur[], sel: Sel) {
  const box = el.cur;
  if (!box) return;
  box.textContent = '';
  box.hidden = curs.length < 2;
  if (box.hidden) return;
  const opts: Array<[Sel, string]> = [...curs.map((c): [Sel, string] => [c, `${sym(c)} ${c}`]), ['conv', '円にまとめる(参考)']];
  for (const [v, label] of opts) {
    const b = h('button', 'chip', label) as HTMLButtonElement;
    b.type = 'button';
    b.setAttribute('aria-pressed', String(v === sel));
    b.addEventListener('click', () => {
      sels.set(el.stats, v);
      void renderAnalysis(all, el);
    });
    box.append(b);
  }
}

/**
 * 記録した飲み会の集計(マイページと管理画面で共通)。
 * 何度も計算し直すことを前提に、「集金した」にチェックした記録(paid=1)だけを集計する。表示は textContent のみ。
 * 通貨は混ぜない: 通貨ごとに集計し、「円にまとめる(参考)」のときだけ為替レートで円に換算する。
 */
export async function renderAnalysis(all: Ev[], el: AnEls): Promise<void> {
  const paidAll = all.filter((e) => e.paid === 1);
  const cnt = new Map<Cur, number>();
  for (const e of paidAll) cnt.set(curOf(e), (cnt.get(curOf(e)) ?? 0) + 1);
  const curs = [...cnt.keys()].sort((a, b) => (cnt.get(b)! - cnt.get(a)!) || a.localeCompare(b));
  let sel = sels.get(el.stats);
  if (!sel || (sel !== 'conv' && !curs.includes(sel)) || (sel === 'conv' && curs.length < 2)) sel = curs[0] ?? 'JPY';
  curChips(all, el, curs, sel);
  let evs = paidAll;
  let convNote = '';
  if (sel === 'conv') {
    const r = await getRates();
    if (!r) {
      convNote = '為替レートを取得できませんでした。通貨ごとの表示に切り替えてください。';
      evs = [];
    } else {
      // rates は「1円 = いくら」。円に直すには割る
      const has = (e: Ev) => r.rates[curOf(e)] !== undefined;
      const k = (e: Ev) => 1 / (r.rates[curOf(e)] ?? 1);
      const skipped = paidAll.filter((e) => !has(e)).length;
      evs = paidAll.filter(has).map((e) => ({ ...e, profit: e.profit * k(e), collected: e.collected * k(e), guestPrice: e.guestPrice * k(e), organizerPrice: e.organizerPrice * k(e), basePrice: e.basePrice * k(e), expense: e.expense * k(e) }));
      convNote = `欧州中央銀行の基準レート(${r.date})で円に換算した参考の金額です。` + (skipped ? `基準レートのない通貨の${skipped}件は含めていません。` : '');
    }
  } else evs = paidAll.filter((e) => curOf(e) === sel);
  const c = sel;
  const yen = (n: number) => (c === 'conv' ? '約' + money('JPY', n) : money(c, n));
  const total = evs.reduce((a, e) => a + e.profit, 0);
  const col = evs.reduce((a, e) => a + e.collected, 0);
  el.stats.textContent = '';
  el.stats.append(
    card('集金済みの記録', `${evs.length}件 / 全${all.length}件`), card('利益の合計', yen(total)),
    card('集まったお金の合計', yen(col)), card('1回あたりの利益', evs.length ? yen(total / evs.length) : '…'),
  );
  if (evs.length) {
    // 8枚にそろえる(スマホは2列×4段、PCは4列×2段)
    const yr = new Date().getFullYear();
    const yearSum = (y: number) => evs.filter((e) => e.date.startsWith(String(y))).reduce((a, e) => a + e.profit, 0);
    el.stats.append(
      card(`${yr}年の利益`, yen(yearSum(yr))), card(`${yr - 1}年の利益`, yen(yearSum(yr - 1))),
      card('1回の平均費用', yen(evs.reduce((a, e) => a + e.expense, 0) / evs.length)),
      card('1回の平均人数', `${(evs.reduce((a, e) => a + e.people, 0) / evs.length).toFixed(1)}人`),
    );
  }
  if (convNote) el.cur?.append(h('p', 'note an-conv', convNote));

  const m = new Map<string, number>();
  for (const e of evs) m.set(e.date.slice(0, 7), (m.get(e.date.slice(0, 7)) ?? 0) + e.profit);
  const months = [...m.entries()].sort().slice(-12);
  const mx = Math.max(1, ...months.map(([, v]) => v));
  el.month.textContent = '';
  if (!months.length) el.month.append(none());
  for (const [k, v] of months) el.month.append(row(k.replace('-', '年') + '月', yen(v), (v / mx) * 100, 'var(--c-profit)'));

  el.rate.textContent = '';
  const rated = evs.map((e) => ({ e, r: e.profit / e.expense })).sort((a, b) => b.r - a.r).slice(0, 5);
  const rm = Math.max(0.0001, ...rated.map((x) => x.r));
  if (!rated.length) el.rate.append(none());
  else el.rate.append(h('p', 'note', '利益率 = 利益 ÷ 費用。費用より何%多く集めたかを、高い順に5件まで表示します。'));
  for (const { e, r } of rated) el.rate.append(row(`${e.date.slice(5)} ${e.name}`, `${(r * 100).toFixed(1)}%`, (r / rm) * 100, 'var(--c-guest)', ' full'));

  el.price.textContent = '';
  if (!evs.length) el.price.append(none());
  else {
    const n = evs.length;
    const ratios = evs.map((e) => e.guestPrice / e.basePrice);
    const avgR = ratios.reduce((a, b) => a + b, 0) / n;
    const high = ratios.filter((r) => r >= 1.5).length;
    const avgG = evs.reduce((a, e) => a + e.guestPrice, 0) / n;
    const avgUp = evs.reduce((a, e) => a + (e.guestPrice - e.basePrice), 0) / n;
    const maxG = Math.max(...evs.map((e) => e.guestPrice));
    const avgO = evs.reduce((a, e) => a + e.organizerPrice, 0) / n;
    el.price.append(
      h('div', 'stats', card('参加者1人の金額(平均)', yen(avgG)), card('いちばん高かった参加者1人の金額', yen(maxG)),
        card('基本料金より多く払った額(1人・平均)', yen(avgUp)), card('基本料金の何倍か(平均)', `${avgR.toFixed(2)}倍`),
        card('1.5倍以上だった回数', `${high}回`), card('幹事1人の金額(平均)', yen(avgO))),
      h('p', 'note', '基本料金 = 費用 ÷ 総人数。参加者に負担をかけすぎていないかの目安です。'),
    );
    (el.price.querySelector('.stats') as HTMLElement).style.setProperty('--cols', '3');
  }
}
