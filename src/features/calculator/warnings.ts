import type { CalcResult } from './calc';

export interface Warning {
  level: 0 | 1 | 2 | 3 | 4 | 5;
  text: string;
}

const STEPS: Array<[number, Warning['level'], string]> = [
  [20, 5, '基本料金の{r}倍：金額を確認してください'],
  [17, 4, '基本料金の{r}倍：かなり高めです'],
  [15, 3, '基本料金の{r}倍：支払額が通常より高めです'],
  [13, 2, '基本料金の{r}倍：やや高めです'],
  [12, 1, '基本料金の{r}倍'],
];

/** 一般参加者の支払額が基本料金の何倍か（整数×10で比較して浮動小数誤差を避ける） */
export function priceWarning(r: Pick<CalcResult, 'guestPrice' | 'basePrice'>): Warning {
  const x10 = r.guestPrice * 10;
  for (const [t, level, text] of STEPS) {
    if (x10 >= t * r.basePrice) {
      const shown = (Math.round(x10 / r.basePrice) / 10).toFixed(1);
      return { level, text: text.replace('{r}', shown) };
    }
  }
  return { level: 0, text: '' };
}

/** 実際の利益が実費の3倍以上か */
export function profitWarning(r: Pick<CalcResult, 'actualProfit'>, expense: number): boolean {
  return r.actualProfit >= expense * 3;
}
