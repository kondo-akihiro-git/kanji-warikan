import type { CalcResult } from './calc';

export interface Warning {
  /** 0=警告なし、1〜5=1.2/1.3/1.5/1.7/2.0倍以上 */
  level: 0 | 1 | 2 | 3 | 4 | 5;
  /** 表示用の倍率（小数1桁） */
  ratio: string;
}

const STEPS: Array<[number, Warning['level']]> = [
  [20, 5],
  [17, 4],
  [15, 3],
  [13, 2],
  [12, 1],
];

/** 一般参加者の支払額が基本料金の何倍か（整数×10で比較して浮動小数誤差を避ける） */
export function priceWarning(r: Pick<CalcResult, 'guestPrice' | 'basePrice'>, minX10 = 12): Warning {
  const x10 = r.guestPrice * 10;
  // 利用者設定の倍率(10倍値。0=警告しない)未満なら出さない。1.2倍未満の設定ではレベル1の文言を使う
  if (!minX10 || x10 < minX10 * r.basePrice) return { level: 0, ratio: '' };
  for (const [t, level] of STEPS) {
    if (x10 >= t * r.basePrice) return { level, ratio: (Math.round(x10 / r.basePrice) / 10).toFixed(1) };
  }
  return { level: 1, ratio: (Math.round(x10 / r.basePrice) / 10).toFixed(1) };
}

/** 実際の利益が実費の3倍以上か */
export function profitWarning(r: Pick<CalcResult, 'actualProfit'>, expense: number): boolean {
  return r.actualProfit >= expense * 3;
}
