// 通貨ごとの設定。計算はすべて1つの通貨の整数(補助単位なし)で行い、通貨を混ぜない。
// きざみ・利益のボタンは、その通貨でよく使う区切りのよい金額にしている。
export const CURRENCIES = ['JPY', 'USD', 'EUR', 'GBP', 'KRW', 'CNY', 'AUD', 'CAD'] as const;
export type Cur = (typeof CURRENCIES)[number];

interface CurInfo { sym: string; units: number[]; unit: number; chips: number[]; ex: number }
export const CUR: Record<Cur, CurInfo> = {
  JPY: { sym: '¥', units: [1, 5, 10, 50, 100, 500, 1000], unit: 100, chips: [0, 500, 1000, 2000], ex: 30000 },
  USD: { sym: '$', units: [1, 5, 10], unit: 1, chips: [0, 5, 10, 20], ex: 300 },
  EUR: { sym: '€', units: [1, 5, 10], unit: 1, chips: [0, 5, 10, 20], ex: 300 },
  GBP: { sym: '£', units: [1, 5, 10], unit: 1, chips: [0, 5, 10, 20], ex: 250 },
  KRW: { sym: '₩', units: [100, 500, 1000, 5000, 10000], unit: 1000, chips: [0, 5000, 10000, 20000], ex: 300000 },
  CNY: { sym: 'CN¥', units: [1, 5, 10, 50], unit: 1, chips: [0, 10, 20, 50], ex: 1500 },
  AUD: { sym: 'A$', units: [1, 5, 10], unit: 1, chips: [0, 5, 10, 20], ex: 400 },
  CAD: { sym: 'C$', units: [1, 5, 10], unit: 1, chips: [0, 5, 10, 20], ex: 400 },
};
/** 言語ごとの最初の通貨 */
export const LANG_CUR: Record<string, Cur> = { ja: 'JPY', en: 'USD', ko: 'KRW', zh: 'CNY' };
export const isCur = (v: unknown): v is Cur => typeof v === 'string' && (CURRENCIES as readonly string[]).includes(v);

/** 記号。中国語ページでは人民元を「¥」、円を「JP¥」と書き分ける */
export function sym(c: Cur, lang = 'ja'): string {
  if (lang === 'zh') return c === 'CNY' ? '¥' : c === 'JPY' ? 'JP¥' : CUR[c].sym;
  return CUR[c].sym;
}
export const money = (c: Cur, n: number, lang = 'ja') => sym(c, lang) + Math.round(n).toLocaleString('en-US');

export const CUR_KEY = 'kw_cur';
/** 選んだ通貨(未選択なら言語の通貨) */
export function getCur(lang: string): Cur {
  try {
    const v = localStorage.getItem(CUR_KEY);
    if (isCur(v)) return v;
  } catch { /* 読めなければ既定 */ }
  return LANG_CUR[lang] ?? 'JPY';
}
