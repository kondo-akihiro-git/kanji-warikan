import { DISCOUNTS, LIMITS, type CalcInput } from './calc';

export const STORAGE_KEY = 'kanji-warikan:last:v1';

export interface Saved {
  input: CalcInput;
  guestPrice: number;
  organizerPrice: number;
  collected: number;
  at: string;
}

const int = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max;

/** 保存データの検証。不正なら null */
export function parseSaved(raw: string | null): Saved | null {
  if (!raw) return null;
  try {
    const o = JSON.parse(raw);
    const i = o?.input;
    if (!i) return null;
    if (
      !int(i.expense, 0, LIMITS.maxExpense) ||
      !int(i.people, 0, LIMITS.maxPeople) ||
      !int(i.organizers, 0, LIMITS.maxOrganizers) ||
      !(DISCOUNTS as readonly number[]).includes(i.discount) ||
      (i.profitMode !== 'perOrganizer' && i.profitMode !== 'total') ||
      !int(i.profit, 0, LIMITS.maxProfit) ||
      !int(o.guestPrice, 0, 1e12) ||
      !int(o.organizerPrice, 0, 1e12) ||
      !int(o.collected, 0, 1e12) ||
      typeof o.at !== 'string'
    )
      return null;
    return {
      input: {
        expense: i.expense,
        people: i.people,
        organizers: i.organizers,
        discount: i.discount,
        profitMode: i.profitMode,
        profit: i.profit,
      },
      guestPrice: o.guestPrice,
      organizerPrice: o.organizerPrice,
      collected: o.collected,
      at: o.at.slice(0, 40),
    };
  } catch {
    return null;
  }
}

export function load(store: Pick<Storage, 'getItem'> | undefined = safeStore()): Saved | null {
  try {
    return parseSaved(store?.getItem(STORAGE_KEY) ?? null);
  } catch {
    return null;
  }
}

export function save(s: Saved, store: Pick<Storage, 'setItem'> | undefined = safeStore()): boolean {
  try {
    store?.setItem(STORAGE_KEY, JSON.stringify(s));
    return !!store;
  } catch {
    return false;
  }
}

function safeStore(): Storage | undefined {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage;
  } catch {
    return undefined;
  }
}
