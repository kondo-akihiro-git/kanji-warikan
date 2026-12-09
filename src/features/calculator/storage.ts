import { LIMITS, UNITS, type CalcInput } from './calc';
import { isCur, type Cur } from './currency';

export const HISTORY_KEY = 'kanji-warikan:history:v2';
export const LEGACY_KEY = 'kanji-warikan:last:v1';
export const MAX_HISTORY = 20;

export interface Saved {
  input: CalcInput & { unit: number };
  /** 通貨(旧データは未設定=その言語の通貨) */
  cur?: Cur;
  guestPrice: number;
  organizerPrice: number;
  collected: number;
  at: string;
}

const int = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max;

/** 1件分の検証。不正なら null（unit未指定の旧データは100円扱い） */
export function parseEntry(o: unknown): Saved | null {
  if (!o || typeof o !== 'object') return null;
  const e = o as Record<string, unknown>;
  const i = e.input as Record<string, unknown> | undefined;
  if (!i || typeof i !== 'object') return null;
  const unit = i.unit === undefined ? 100 : i.unit;
  if (
    !int(i.expense, 0, LIMITS.maxExpense) ||
    !int(i.people, 0, LIMITS.maxPeople) ||
    !int(i.organizers, 0, LIMITS.maxOrganizers) ||
    !int(i.discount, 0, 100) ||
    (i.profitMode !== 'perOrganizer' && i.profitMode !== 'total') ||
    !int(i.profit, 0, LIMITS.maxProfit) ||
    typeof unit !== 'number' ||
    !(UNITS as readonly number[]).includes(unit) ||
    !int(e.guestPrice, 0, 1e12) ||
    !int(e.organizerPrice, 0, 1e12) ||
    !int(e.collected, 0, 1e12) ||
    typeof e.at !== 'string'
  )
    return null;
  return {
    ...(isCur(e.cur) ? { cur: e.cur } : {}),
    input: {
      expense: i.expense,
      people: i.people,
      organizers: i.organizers,
      discount: i.discount,
      profitMode: i.profitMode,
      profit: i.profit,
      unit,
    },
    guestPrice: e.guestPrice,
    organizerPrice: e.organizerPrice,
    collected: e.collected,
    at: e.at.slice(0, 40),
  };
}

/** 履歴JSONの検証。壊れていれば空配列、壊れた要素は除外 */
export function parseHistory(raw: string | null): Saved[] {
  if (!raw) return [];
  try {
    const a = JSON.parse(raw);
    if (!Array.isArray(a)) return [];
    return a.map(parseEntry).filter((x): x is Saved => x !== null).slice(0, MAX_HISTORY);
  } catch {
    return [];
  }
}

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** 新しい順の履歴。旧v1(直近1件)があれば取り込む */
export function loadHistory(store: Partial<Store> | undefined = safeStore()): Saved[] {
  try {
    const h = parseHistory(store?.getItem?.(HISTORY_KEY) ?? null);
    if (h.length > 0) return h;
    const old = store?.getItem?.(LEGACY_KEY);
    if (old) {
      const e = parseEntry(JSON.parse(old));
      return e ? [e] : [];
    }
  } catch {
    /* 破損・アクセス不可は空扱い */
  }
  return [];
}

export function addHistory(s: Saved, store: Partial<Store> | undefined = safeStore()): boolean {
  try {
    const cur = loadHistory(store);
    const same = (a: Saved, b: Saved) => a.cur === b.cur && JSON.stringify(a.input) === JSON.stringify(b.input);
    const next = [s, ...cur.filter((x, i) => !(i === 0 && same(x, s)))].slice(0, MAX_HISTORY);
    store?.setItem?.(HISTORY_KEY, JSON.stringify(next));
    return !!store?.setItem;
  } catch {
    return false;
  }
}

export function clearHistory(store: Partial<Store> | undefined = safeStore()): void {
  try {
    store?.removeItem?.(HISTORY_KEY);
    store?.removeItem?.(LEGACY_KEY);
  } catch {
    /* 無視 */
  }
}

/** 履歴を丸ごと置き換える(ログイン中に、ほかの端末と同じ履歴にそろえるとき) */
export function replaceHistory(list: Saved[], store: Partial<Store> | undefined = safeStore()): void {
  try {
    store?.setItem?.(HISTORY_KEY, JSON.stringify(list.slice(0, MAX_HISTORY)));
  } catch {
    /* 無視 */
  }
}

function safeStore(): Storage | undefined {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage;
  } catch {
    return undefined;
  }
}
