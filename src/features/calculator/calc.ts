/**
 * 割り勘計算のコアロジック（UI非依存・整数演算のみ）。
 * 仕様: docs/CALCULATION_SPEC.md
 */

export const LIMITS = {
  maxExpense: 100_000_000,
  maxPeople: 999,
  maxOrganizers: 30,
  maxProfit: 1_000_000_000,
} as const;

/** 丸め単位（この単位で一般参加者の支払額を切り上げ、幹事は切り捨て） */
export const UNITS = [1, 5, 10, 20, 50, 100, 500, 1000, 5000, 10000, 50000] as const;
export type ProfitMode = 'perOrganizer' | 'total';

export interface CalcInput {
  expense: number;
  people: number;
  organizers: number;
  /** 幹事割引率（%）0〜100 の整数 */
  discount: number;
  profitMode: ProfitMode;
  profit: number;
  /** 丸め単位。省略時100 */
  unit?: number;
}

export type ErrCode =
  | 'expense' | 'expenseMax' | 'people' | 'peopleMax' | 'organizers' | 'orgOver' | 'noGuests'
  | 'discount' | 'mode' | 'profit' | 'profitMax' | 'profitSum' | 'unit' | 'calc';
export interface ErrItem { code: ErrCode; n?: number }

export interface CalcResult {
  ok: true;
  guests: number;
  unit: number;
  basePrice: number;
  guestPrice: number;
  organizerPrice: number;
  collected: number;
  actualProfit: number;
  targetProfitTotal: number;
  targetProfitPerOrganizer: number;
  actualProfitPerOrganizer: number;
  ratio: number;
}

export interface CalcError {
  ok: false;
  errors: ErrItem[];
}

const isInt = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n);

export function ceilTo(n: number, unit: number): number {
  return Math.ceil(n / unit) * unit;
}

/** 幹事支払額: 一般支払額×(100-割引)% を丸め単位で切り捨て */
export function organizerPriceOf(guestPrice: number, discount: number, unit = 100): number {
  return Math.floor((guestPrice * (100 - discount)) / (100 * unit)) * unit;
}

export function validate(input: CalcInput): ErrItem[] {
  const e: ErrItem[] = [];
  const { expense, people, organizers, discount, profit, profitMode } = input;
  const unit = input.unit ?? 100;
  if (!isInt(expense) || expense < 1) e.push({ code: 'expense' });
  else if (expense > LIMITS.maxExpense) e.push({ code: 'expenseMax', n: LIMITS.maxExpense });
  if (!isInt(people) || people < 2) e.push({ code: 'people' });
  else if (people > LIMITS.maxPeople) e.push({ code: 'peopleMax', n: LIMITS.maxPeople });
  if (!isInt(organizers) || organizers < 1 || organizers > LIMITS.maxOrganizers)
    e.push({ code: 'organizers', n: LIMITS.maxOrganizers });
  else if (isInt(people) && organizers > people) e.push({ code: 'orgOver' });
  else if (isInt(people) && organizers === people) e.push({ code: 'noGuests' });
  if (!isInt(discount) || discount < 0 || discount > 100) e.push({ code: 'discount' });
  if (profitMode !== 'perOrganizer' && profitMode !== 'total') e.push({ code: 'mode' });
  if (!(UNITS as readonly number[]).includes(unit)) e.push({ code: 'unit' });
  if (!isInt(profit) || profit < 0) e.push({ code: 'profit' });
  else if (profit > LIMITS.maxProfit) e.push({ code: 'profitMax', n: LIMITS.maxProfit });
  else if (profitMode === 'perOrganizer' && isInt(organizers) && profit * organizers > LIMITS.maxProfit)
    e.push({ code: 'profitSum' });
  return e;
}

export function calculate(input: CalcInput): CalcResult | CalcError {
  const errors = validate(input);
  if (errors.length > 0) return { ok: false, errors };

  const { expense, people, organizers, discount, profitMode, profit } = input;
  const unit = input.unit ?? 100;
  const guests = people - organizers;
  const targetProfitTotal = profitMode === 'perOrganizer' ? profit * organizers : profit;
  const required = expense + targetProfitTotal;
  const basePrice = ceilTo(Math.ceil(expense / people), unit);

  const collectedAt = (g: number) => guests * g + organizers * organizerPriceOf(g, discount, unit);
  // 集金総額は一般支払額に対して単調非減少。二分探索で最小の unit の倍数を求める。
  // 下限: 全員が一般額を払っても required に届かない値 / 上限: 一般参加者のみで required に届く値
  let lo = Math.max(1, Math.ceil(required / people / unit));
  let hi = Math.max(lo, Math.ceil(required / guests / unit));
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (collectedAt(mid * unit) >= required) hi = mid;
    else lo = mid + 1;
  }
  const guestPrice = lo * unit;
  const organizerPrice = organizerPriceOf(guestPrice, discount, unit);
  const collected = collectedAt(guestPrice);
  const actualProfit = collected - expense;
  if (collected < required || actualProfit < 0) return { ok: false, errors: [{ code: 'calc' }] };

  return {
    ok: true,
    guests,
    unit,
    basePrice,
    guestPrice,
    organizerPrice,
    collected,
    actualProfit,
    targetProfitTotal,
    targetProfitPerOrganizer: Math.floor(targetProfitTotal / organizers),
    actualProfitPerOrganizer: Math.floor(actualProfit / organizers),
    ratio: Math.round((guestPrice * 10) / basePrice) / 10,
  };
}
