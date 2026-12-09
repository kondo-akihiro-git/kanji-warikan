// 通貨ごとの設定。計算はすべて1つの通貨の整数(補助単位なし)で行い、通貨を混ぜない。
// きざみ・利益のボタンは、その通貨でよく使う区切りのよい金額にしている。
export const CURRENCIES = ['JPY', 'USD', 'EUR', 'GBP', 'KRW', 'CNY', 'AUD', 'CAD', 'TWD', 'IDR', 'VND', 'THB', 'MYR', 'PHP', 'INR', 'BDT', 'MMK', 'KHR', 'BRL', 'TRY', 'RUB'] as const;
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
  TWD: { sym: 'NT$', units: [1, 5, 10, 50, 100], unit: 10, chips: [0, 100, 200, 500], ex: 9000 },
  IDR: { sym: 'Rp', units: [500, 1000, 5000, 10000, 50000], unit: 1000, chips: [0, 10000, 20000, 50000], ex: 500000 },
  VND: { sym: '₫', units: [1000, 5000, 10000, 50000], unit: 10000, chips: [0, 50000, 100000, 200000], ex: 3000000 },
  THB: { sym: '฿', units: [1, 5, 10, 20, 50, 100], unit: 10, chips: [0, 50, 100, 200], ex: 3000 },
  MYR: { sym: 'RM', units: [1, 5, 10], unit: 1, chips: [0, 10, 20, 50], ex: 400 },
  PHP: { sym: '₱', units: [1, 5, 10, 50, 100], unit: 10, chips: [0, 100, 200, 500], ex: 6000 },
  INR: { sym: '₹', units: [1, 5, 10, 50, 100], unit: 10, chips: [0, 100, 200, 500], ex: 6000 },
  BDT: { sym: '৳', units: [10, 50, 100, 500], unit: 10, chips: [0, 100, 200, 500], ex: 8000 },
  MMK: { sym: 'K', units: [100, 500, 1000, 5000, 10000], unit: 1000, chips: [0, 10000, 20000, 50000], ex: 300000 },
  KHR: { sym: '៛', units: [1000, 5000, 10000, 50000], unit: 1000, chips: [0, 20000, 40000, 100000], ex: 1200000 },
  BRL: { sym: 'R$', units: [1, 5, 10], unit: 1, chips: [0, 10, 20, 50], ex: 800 },
  TRY: { sym: '₺', units: [1, 5, 10, 50, 100], unit: 10, chips: [0, 50, 100, 200], ex: 3000 },
  RUB: { sym: '₽', units: [10, 50, 100, 500, 1000], unit: 100, chips: [0, 500, 1000, 2000], ex: 12000 },
};
/** 言語ごとの最初の通貨 */
export const LANG_CUR: Record<string, Cur> = {
  ja: 'JPY', en: 'USD', ko: 'KRW', zh: 'CNY', 'zh-tw': 'TWD', id: 'IDR', vi: 'VND', th: 'THB', ms: 'MYR', fil: 'PHP', hi: 'INR', bn: 'BDT', my: 'MMK', km: 'KHR', es: 'EUR', pt: 'BRL', fr: 'EUR', de: 'EUR', ru: 'RUB', tr: 'TRY',
};
/** 通貨の切替で、言語ごとに最初に見せる通貨(残りは「ほかの通貨」に畳む) */
export const LANG_CURS: Record<string, Cur[]> = {
  ja: ['JPY', 'USD', 'EUR', 'KRW', 'CNY'], en: ['USD', 'EUR', 'GBP', 'JPY', 'AUD'], ko: ['KRW', 'JPY', 'USD', 'EUR', 'CNY'], zh: ['CNY', 'USD', 'JPY', 'EUR', 'TWD'],
  'zh-tw': ['TWD', 'JPY', 'USD', 'CNY', 'KRW'], id: ['IDR', 'MYR', 'USD', 'JPY', 'EUR'], vi: ['VND', 'USD', 'JPY', 'THB', 'EUR'], th: ['THB', 'USD', 'JPY', 'VND', 'MYR'],
  ms: ['MYR', 'IDR', 'USD', 'JPY', 'THB'], fil: ['PHP', 'USD', 'JPY', 'EUR', 'KRW'], hi: ['INR', 'USD', 'EUR', 'GBP', 'JPY'], bn: ['BDT', 'INR', 'USD', 'EUR', 'JPY'],
  my: ['MMK', 'THB', 'USD', 'JPY', 'CNY'], km: ['KHR', 'USD', 'THB', 'VND', 'JPY'], es: ['EUR', 'USD', 'GBP', 'JPY', 'BRL'], pt: ['BRL', 'EUR', 'USD', 'JPY', 'GBP'],
  fr: ['EUR', 'USD', 'GBP', 'JPY', 'CAD'], de: ['EUR', 'USD', 'GBP', 'JPY', 'TRY'], ru: ['RUB', 'USD', 'EUR', 'JPY', 'CNY'], tr: ['TRY', 'EUR', 'USD', 'GBP', 'JPY'],
};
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
