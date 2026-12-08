import { LIMITS } from '../../src/features/calculator/calc';
import { CUR, isCur, type Cur } from '../../src/features/calculator/currency';

export interface Settings { people: number; organizers: number; discount: number; profitMode: 'perOrganizer' | 'total'; profit: number; unit: number; warnFrom: number; expense: number; currency: Cur }
export const DEFAULT_SETTINGS: Settings = { currency: 'JPY', people: 10, organizers: 1, discount: 0, profitMode: 'perOrganizer', profit: 0, unit: 100, warnFrom: 12, expense: 0 };
export const WARN_FROM = [0, 11, 12, 13, 15, 17, 20] as const;

const int = (v: unknown, a: number, b: number): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= a && v <= b;

export function parseSettings(o: unknown): Settings | null {
  if (!o || typeof o !== 'object') return null;
  const s = o as Record<string, unknown>;
  if (!int(s.people, 2, LIMITS.maxPeople) || !int(s.organizers, 1, LIMITS.maxOrganizers) || s.organizers >= s.people) return null;
  if (!int(s.discount, 0, 100) || !int(s.profit, 0, LIMITS.maxProfit)) return null;
  if (s.profitMode !== 'perOrganizer' && s.profitMode !== 'total') return null;
  const currency = s.currency === undefined ? 'JPY' : s.currency; // 旧データは円
  if (!isCur(currency)) return null;
  if (typeof s.unit !== 'number' || !CUR[currency].units.includes(s.unit)) return null;
  const wf = s.warnFrom === undefined ? 12 : s.warnFrom;
  if (typeof wf !== 'number' || !(WARN_FROM as readonly number[]).includes(wf)) return null;
  const ex = s.expense === undefined ? 0 : s.expense;
  if (!int(ex, 0, LIMITS.maxExpense)) return null;
  return { currency, expense: ex, warnFrom: wf, people: s.people, organizers: s.organizers, discount: s.discount, profitMode: s.profitMode, profit: s.profit, unit: s.unit };
}
