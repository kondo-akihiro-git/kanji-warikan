import { h, yen } from './common';

export interface Ev {
  id: string; name: string; date: string; expense: number; people: number; organizers: number; discount: number; unit: number;
  guestPrice: number; organizerPrice: number; basePrice: number; collected: number; profit: number; paid?: number;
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
const none = () => h('p', 'note', 'まだ集金済みの記録がありません。「記録した飲み会」で、実際に集金したものに「集金した」のチェックを入れると、ここに出ます。');

/**
 * 記録した飲み会の集計(マイページと管理画面で共通)。
 * 何度も計算し直すことを前提に、「集金した」にチェックした記録(paid=1)だけを集計する。表示は textContent のみ。
 */
export function renderAnalysis(all: Ev[], el: AnEls): void {
  const evs = all.filter((e) => e.paid === 1);
  const total = evs.reduce((a, e) => a + e.profit, 0);
  const col = evs.reduce((a, e) => a + e.collected, 0);
  el.stats.textContent = '';
  el.stats.append(
    card('集金済みの記録', `${evs.length}件 / 全${all.length}件`), card('利益の合計', yen(total)),
    card('集まったお金の合計', yen(col)), card('1回あたりの利益', evs.length ? yen(total / evs.length) : '…'),
  );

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
  for (const { e, r } of rated) el.rate.append(row(`${e.date.slice(5)} ${e.name}`, `${(r * 100).toFixed(1)}%`, (r / rm) * 100, 'var(--c-guest)'));

  el.price.textContent = '';
  if (!evs.length) el.price.append(none());
  else {
    const ratios = evs.map((e) => e.guestPrice / e.basePrice);
    const avgR = ratios.reduce((a, b) => a + b, 0) / ratios.length;
    const high = ratios.filter((r) => r >= 1.5).length;
    const avgG = evs.reduce((a, e) => a + e.guestPrice, 0) / evs.length;
    el.price.append(
      h('div', 'stats', card('参加者1人の金額(平均)', yen(avgG)), card('基本料金の何倍か(平均)', `${avgR.toFixed(2)}倍`), card('1.5倍以上だった回数', `${high}回`)),
      h('p', 'note', '基本料金 = 費用 ÷ 総人数。参加者1人の金額が、基本料金の何倍だったかを表示します。'),
    );
  }
}
