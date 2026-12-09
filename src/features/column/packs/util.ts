import { calculate } from '../../calculator/calc';
import { CUR, LANG_CUR } from '../../calculator/currency';
import type { Lang } from '../../../i18n';

/** 計算方法ページの見本(その言語の通貨で、画面の見本と同じ前提)の数字。文はこの値から作るので、画面とずれない */
export function demoNums(lang: Lang) {
  const c = CUR[LANG_CUR[lang]!];
  const E = c.ex;
  const P = c.ex / 10;
  const r = calculate({ expense: E, people: 10, organizers: 1, discount: 100, profit: P, profitMode: 'total', unit: c.unit });
  if (!r.ok) throw new Error('demo calc failed');
  const f = (n: number) => c.sym + n.toLocaleString('en-US');
  const prev = r.guestPrice - c.unit;
  return { f, E: f(E), P: f(P), need: f(E + P), prev: f(prev), prevSum: f(prev * 9), g: f(r.guestPrice), gSum: f(r.guestPrice * 9), profit: f(r.actualProfit), unit: f(c.unit) };
}
