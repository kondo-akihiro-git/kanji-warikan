/**
 * 割り勘計算のコアロジック（UI非依存・整数演算のみ）。
 * 仕様: docs/CALCULATION_SPEC.md
 */

export const LIMITS = {
  maxExpense: 10_000_000,
  maxPeople: 999,
  maxOrganizers: 30,
  maxProfit: 100_000_000,
} as const;

export const DISCOUNTS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const;
export type ProfitMode = 'perOrganizer' | 'total';

export interface CalcInput {
  expense: number;
  people: number;
  organizers: number;
  /** 幹事割引率（%）0〜100 の10刻み */
  discount: number;
  profitMode: ProfitMode;
  profit: number;
}

export interface CalcResult {
  ok: true;
  guests: number;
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
  errors: string[];
}

const isInt = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n);

export function ceil100(n: number): number {
  return Math.ceil(n / 100) * 100;
}

/** 幹事支払額: 一般支払額×(100-割引)% を100円単位で切り捨て */
export function organizerPriceOf(guestPrice: number, discount: number): number {
  return Math.floor((guestPrice * (100 - discount)) / 10_000) * 100;
}

export function validate(input: CalcInput): string[] {
  const e: string[] = [];
  const { expense, people, organizers, discount, profit, profitMode } = input;
  if (!isInt(expense) || expense < 1) e.push('実費総額は1円以上の整数で入力してください。');
  else if (expense > LIMITS.maxExpense)
    e.push(`実費総額は${LIMITS.maxExpense.toLocaleString('ja-JP')}円以下で入力してください。`);
  if (!isInt(people) || people < 2) e.push('総人数は2人以上で入力してください。');
  else if (people > LIMITS.maxPeople) e.push(`総人数は${LIMITS.maxPeople}人以下で入力してください。`);
  if (!isInt(organizers) || organizers < 1 || organizers > LIMITS.maxOrganizers)
    e.push(`幹事人数は1〜${LIMITS.maxOrganizers}人で入力してください。`);
  else if (isInt(people) && organizers > people) e.push('幹事人数が総人数を超えています。');
  else if (isInt(people) && organizers === people)
    e.push('一般参加者が0人のため、集金できません。総人数を増やしてください。');
  if (!(DISCOUNTS as readonly number[]).includes(discount)) e.push('幹事割引率は0〜100%の10%刻みで選択してください。');
  if (profitMode !== 'perOrganizer' && profitMode !== 'total') e.push('利益の指定方法が不正です。');
  if (!isInt(profit) || profit < 0) e.push('目標利益は0円以上の整数で入力してください。');
  else if (profit > LIMITS.maxProfit)
    e.push(`目標利益は${LIMITS.maxProfit.toLocaleString('ja-JP')}円以下で入力してください。`);
  else if (profitMode === 'perOrganizer' && isInt(organizers) && profit * organizers > LIMITS.maxProfit)
    e.push('目標利益の合計が大きすぎます。');
  return e;
}

export function calculate(input: CalcInput): CalcResult | CalcError {
  const errors = validate(input);
  if (errors.length > 0) return { ok: false, errors };

  const { expense, people, organizers, discount, profitMode, profit } = input;
  const guests = people - organizers;
  const targetProfitTotal = profitMode === 'perOrganizer' ? profit * organizers : profit;
  const required = expense + targetProfitTotal;
  const basePrice = ceil100(Math.ceil(expense / people));

  // 集金総額は一般支払額に対して単調非減少。下限(required/people)から100円ずつ探索する。
  let guestPrice = Math.max(100, ceil100(Math.ceil(required / people)));
  const collectedAt = (g: number) => guests * g + organizers * organizerPriceOf(g, discount);
  let guard = 0;
  while (collectedAt(guestPrice) < required) {
    guestPrice += 100;
    if (++guard > 2_000_000) return { ok: false, errors: ['計算できませんでした。条件を見直してください。'] };
  }
  const organizerPrice = organizerPriceOf(guestPrice, discount);
  const collected = collectedAt(guestPrice);
  const actualProfit = collected - expense;
  if (actualProfit < 0) return { ok: false, errors: ['集金額が実費を下回るため計算できません。'] };

  return {
    ok: true,
    guests,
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
