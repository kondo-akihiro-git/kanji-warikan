import type { Handler } from '../_lib/types';
import { currentUser, fail, json } from '../_lib/http';
import { CURRENCIES } from '../../src/features/calculator/currency';

// マイページの「円にまとめる(参考)」用の為替レート。欧州中央銀行の基準レートを Frankfurter(無料・キー不要)から取得する。
// 利用者の情報は送らない。取得結果は Cloudflare のキャッシュに6時間置く。
// 欧州中央銀行の基準レートにある通貨だけ(ない通貨は為替でまとめず、通貨ごとの表示にする)
const ECB = ['USD', 'EUR', 'GBP', 'KRW', 'CNY', 'AUD', 'CAD', 'IDR', 'THB', 'MYR', 'PHP', 'INR', 'BRL', 'TRY', 'PLN'];
const OTHERS = CURRENCIES.filter((c) => c !== 'JPY' && ECB.includes(c));
const SRC = `https://api.frankfurter.dev/v1/latest?base=JPY&symbols=${OTHERS.join(',')}`;

export const onRequestGet: Handler = async (c) => {
  if (!(await currentUser(c))) return fail(401, 'unauthorized');
  try {
    const r = await fetch(SRC, { cf: { cacheTtl: 21600, cacheEverything: true } } as RequestInit);
    if (!r.ok) return fail(502, 'rates');
    const j = (await r.json()) as { date?: unknown; rates?: Record<string, unknown> };
    const date = typeof j.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(j.date) ? j.date : null;
    const rates: Record<string, number> = { JPY: 1 };
    for (const k of OTHERS) {
      const v = j.rates?.[k];
      if (typeof v !== 'number' || !(v > 0)) return fail(502, 'rates');
      rates[k] = v;
    }
    if (!date) return fail(502, 'rates');
    return json({ date, rates }, 200);
  } catch {
    return fail(502, 'rates');
  }
};
