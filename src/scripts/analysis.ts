import { h, yen } from './common';

export interface Ev {
  id: string; name: string; date: string; expense: number; people: number; organizers: number; discount: number; unit: number;
  guestPrice: number; organizerPrice: number; basePrice: number; collected: number; profit: number;
}
export interface AnEls { stats: HTMLElement; month: HTMLElement; rate: HTMLElement; price: HTMLElement }

const bar = (pct: number, color: string) => {
  const b = h('div', 'bar-i');
  b.style.width = `${Math.max(2, Math.min(100, pct))}%`;
  b.style.background = color;
  return h('div', 'bar-o', b);
};
const row = (label: string, value: string, pct: number, color: string) =>
  h('div', 'an-row', h('span', 'an-l', label), bar(pct, color), h('span', 'an-v', value));
const card = (l: string, v: string) => h('div', 'stat', h('span', '', l), h('b', '', v));
const none = () => h('p', 'note', 'まだデータがありません。');

/** 利用者の保存データから集計・分析3種を描画(マイページと管理画面で共通)。表示は textContent のみ */
export function renderAnalysis(evs: Ev[], el: AnEls): void {
  const total = evs.reduce((a, e) => a + e.profit, 0);
  const col = evs.reduce((a, e) => a + e.collected, 0);
  el.stats.textContent = '';
  el.stats.append(card('累計の取り分', yen(total)), card('保存した飲み会', `${evs.length}件`), card('累計の集金額', yen(col)), card('1回あたりの平均取り分', evs.length ? yen(total / evs.length) : '—'));

  const m = new Map<string, number>();
  for (const e of evs) m.set(e.date.slice(0, 7), (m.get(e.date.slice(0, 7)) ?? 0) + e.profit);
  const months = [...m.entries()].sort().slice(-12);
  const mx = Math.max(1, ...months.map(([, v]) => v));
  el.month.textContent = '';
  if (!months.length) el.month.append(none());
  for (const [k, v] of months) el.month.append(row(k, yen(v), (v / mx) * 100, 'var(--c-profit)'));

  el.rate.textContent = '';
  const rated = evs.map((e) => ({ e, r: e.profit / e.expense })).sort((a, b) => b.r - a.r).slice(0, 5);
  const rm = Math.max(0.0001, ...rated.map((x) => x.r));
  if (!rated.length) el.rate.append(none());
  for (const { e, r } of rated) el.rate.append(row(`${e.date.slice(5)} ${e.name}`, `${(r * 100).toFixed(1)}%`, (r / rm) * 100, 'var(--c-guest)'));

  el.price.textContent = '';
  if (!evs.length) el.price.append(none());
  else {
    const ratios = evs.map((e) => e.guestPrice / e.basePrice);
    const avgR = ratios.reduce((a, b) => a + b, 0) / ratios.length;
    const high = ratios.filter((r) => r >= 1.5).length;
    const avgG = evs.reduce((a, e) => a + e.guestPrice, 0) / evs.length;
    const perOrg = evs.reduce((a, e) => a + e.profit / e.organizers, 0) / evs.length;
    el.price.append(
      h('div', 'stats', card('一般参加者の平均会費', yen(avgG)), card('基本料金に対する平均倍率', `${avgR.toFixed(2)}倍`), card('1.5倍以上だった回数', `${high}回`), card('幹事1人あたり平均取り分', yen(perOrg))),
      h('p', 'note', high > evs.length / 2 ? '半数以上が基本料金の1.5倍以上です。参加者への説明や金額の見直しを検討してください。' : '会費は基本料金に対しておおむね穏当な範囲です。'),
    );
  }
}
