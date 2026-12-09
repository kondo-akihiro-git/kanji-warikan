import { calculate, type CalcInput } from '../../src/features/calculator/calc';
import { CUR, isCur, type Cur } from '../../src/features/calculator/currency';

export const normEmail = (s: unknown): string | null => {
  if (typeof s !== 'string') return null;
  const e = s.trim().toLowerCase();
  // < > " ' ( ) , ; : \ [ ] や制御文字を含むものは、メール送信やログ表示で悪用されうるため拒否する
  const bad = /[\s<>()[\]\\,;:"'\p{Cc}]/u;
  const [local, domain, ...rest] = e.split('@');
  return e.length <= 254 && !rest.length && !!local && !!domain && local.length <= 64 && !bad.test(e) && /^[^.]+(\.[^.]+)+$/.test(domain) ? e : null;
};
export const okPassword = (s: unknown): s is string => typeof s === 'string' && s.length >= 8 && s.length <= 128;

export interface EventRow {
  name: string; date: string; input: Required<CalcInput>; currency: Cur;
  guestPrice: number; organizerPrice: number; basePrice: number; collected: number; profit: number;
}

/** クライアント入力を検証し、金額はサーバー側で再計算する(改ざん防止) */
export function parseEvent(b: unknown): EventRow | null {
  if (!b || typeof b !== 'object') return null;
  const o = b as Record<string, unknown>;
  const name = typeof o.name === 'string' ? o.name.trim().slice(0, 60) : '';
  const date = typeof o.date === 'string' ? o.date : '';
  if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) return null;
  const i = o.input as Record<string, unknown> | undefined;
  if (!i || typeof i !== 'object') return null;
  const input = {
    expense: i.expense, people: i.people, organizers: i.organizers, discount: i.discount,
    profitMode: i.profitMode, profit: i.profit, unit: i.unit ?? 100,
  } as Required<CalcInput>;
  const currency = o.currency === undefined ? 'JPY' : o.currency;
  if (!isCur(currency) || !CUR[currency].units.includes(input.unit)) return null;
  const r = calculate(input);
  if (!r.ok) return null;
  return { name, date, input, currency, guestPrice: r.guestPrice, organizerPrice: r.organizerPrice, basePrice: r.basePrice, collected: r.collected, profit: r.actualProfit };
}
