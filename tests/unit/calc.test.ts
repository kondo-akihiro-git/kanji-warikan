import { describe, expect, it } from 'vitest';
import { calculate, organizerPriceOf, UNITS, type CalcInput } from '../../src/features/calculator/calc';
import { priceWarning, profitWarning } from '../../src/features/calculator/warnings';
import { addHistory, clearHistory, loadHistory, MAX_HISTORY, parseHistory, HISTORY_KEY, LEGACY_KEY } from '../../src/features/calculator/storage';

const base: CalcInput = { expense: 30000, people: 10, organizers: 1, discount: 100, profitMode: 'total', profit: 3000 };
const ok = (i: Partial<CalcInput>) => {
  const r = calculate({ ...base, ...i });
  if (!r.ok) throw new Error(JSON.stringify(r.errors));
  return r;
};

describe('calculate', () => {
  it('仕様の例: 一般3,700円・集金33,300円・利益3,300円', () => {
    const r = ok({});
    expect(r.guestPrice).toBe(3700);
    expect(r.organizerPrice).toBe(0);
    expect(r.collected).toBe(33300);
    expect(r.actualProfit).toBe(3300);
    expect(r.basePrice).toBe(3000);
  });
  it('幹事割引は丸め単位で切り捨て', () => {
    expect(organizerPriceOf(3700, 50)).toBe(1800);
    expect(organizerPriceOf(4000, 50)).toBe(2000);
    expect(organizerPriceOf(3700, 0)).toBe(3700);
    expect(organizerPriceOf(3700, 33, 100)).toBe(2400);
    expect(organizerPriceOf(37, 50, 1)).toBe(18);
  });
  it('利益0円でも集金額は実費以上', () => {
    const r = ok({ profit: 0, discount: 0, expense: 12345, people: 7 });
    expect(r.collected).toBeGreaterThanOrEqual(12345);
    expect(r.guestPrice % 100).toBe(0);
  });
  it('1人当たり指定は幹事人数倍', () => {
    const r = ok({ organizers: 3, profitMode: 'perOrganizer', profit: 1000, people: 12 });
    expect(r.targetProfitTotal).toBe(3000);
    expect(r.actualProfit).toBeGreaterThanOrEqual(3000);
  });
  it('幹事30人', () => {
    const r = ok({ organizers: 30, people: 40, discount: 50, expense: 100000 });
    expect(r.guests).toBe(10);
    expect(r.actualProfit).toBeGreaterThanOrEqual(0);
  });
  it('任意の割引率(整数)と全単位で最小性・不足なし', () => {
    for (const unit of UNITS)
      for (const discount of [0, 7, 30, 33, 50, 70, 99, 100])
        for (const people of [2, 5, 13])
          for (const profit of [0, 500, 2000]) {
            const expense = 9876;
            const r = ok({ unit, discount, people, profit, organizers: 1, expense });
            expect(r.guestPrice % unit).toBe(0);
            expect(r.actualProfit).toBeGreaterThanOrEqual(profit);
            if (r.guestPrice > unit) {
              const g = r.guestPrice - unit;
              const c = (people - 1) * g + organizerPriceOf(g, discount, unit);
              expect(c).toBeLessThan(expense + profit);
            }
          }
  });
  it('極端に大きい値でも高速', () => {
    const t = Date.now();
    const r = ok({ expense: 100_000_000, people: 31, organizers: 30, discount: 100, profit: 900_000_000, profitMode: 'total', unit: 1 });
    expect(r.collected).toBeGreaterThanOrEqual(1_000_000_000);
    expect(Date.now() - t).toBeLessThan(500);
  });
  it('不正入力はエラーコード', () => {
    const bad: Array<[Partial<CalcInput>, string]> = [
      [{ expense: 0 }, 'expense'], [{ expense: -1 }, 'expense'], [{ expense: 1.5 }, 'expense'], [{ expense: NaN }, 'expense'],
      [{ expense: 100_000_001 }, 'expenseMax'], [{ people: 1 }, 'people'], [{ people: 1000 }, 'peopleMax'],
      [{ organizers: 0 }, 'organizers'], [{ organizers: 31 }, 'organizers'], [{ organizers: 11 }, 'orgOver'], [{ organizers: 10 }, 'noGuests'],
      [{ discount: -1 }, 'discount'], [{ discount: 101 }, 'discount'], [{ discount: 12.5 }, 'discount'],
      [{ profit: -1 }, 'profit'], [{ profit: 1e12 }, 'profitMax'], [{ unit: 3 }, 'unit'],
      [{ profitMode: 'perOrganizer', organizers: 30, people: 40, profit: 40_000_000 }, 'profitSum'],
    ];
    for (const [p, code] of bad) {
      const r = calculate({ ...base, ...p });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.errors.map((e) => e.code)).toContain(code);
    }
  });
});

describe('warnings', () => {
  it('倍率の段階', () => {
    const w = (g: number) => priceWarning({ guestPrice: g, basePrice: 1000 }).level;
    expect([w(1100), w(1200), w(1300), w(1500), w(1700), w(2000)]).toEqual([0, 1, 2, 3, 4, 5]);
    expect(priceWarning({ guestPrice: 8000, basePrice: 4000 }).ratio).toBe('2.0');
  });
  it('利益が実費の3倍以上', () => {
    expect(profitWarning({ actualProfit: 3000 }, 1000)).toBe(true);
    expect(profitWarning({ actualProfit: 2999 }, 1000)).toBe(false);
  });
});

describe('history storage', () => {
  const mk = (expense: number) => ({ input: { ...base, expense, unit: 100 }, guestPrice: 3700, organizerPrice: 0, collected: 33300, at: '2026-01-01T00:00:00Z' });
  const memStore = () => {
    const m = new Map<string, string>();
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m };
  };
  it('追加・新しい順・上限', () => {
    const s = memStore();
    for (let i = 1; i <= MAX_HISTORY + 5; i++) addHistory(mk(i), s);
    const h = loadHistory(s);
    expect(h).toHaveLength(MAX_HISTORY);
    expect(h[0]!.input.expense).toBe(MAX_HISTORY + 5);
  });
  it('直前と同一入力は重複登録しない', () => {
    const s = memStore();
    addHistory(mk(5), s);
    addHistory(mk(5), s);
    expect(loadHistory(s)).toHaveLength(1);
  });
  it('旧v1(unitなし)を取り込む', () => {
    const s = memStore();
    s.setItem(LEGACY_KEY, JSON.stringify({ ...mk(1000), input: { ...base, expense: 1000 } }));
    expect(loadHistory(s)[0]!.input.unit).toBe(100);
  });
  it('破損・改ざんは無視し、良い要素だけ残す', () => {
    expect(parseHistory('{broken')).toEqual([]);
    expect(parseHistory(null)).toEqual([]);
    expect(parseHistory('{"a":1}')).toEqual([]);
    const good = mk(1);
    const bad = { ...mk(2), input: { ...base, expense: '<script>' } };
    expect(parseHistory(JSON.stringify([bad, good, { ...mk(3), input: { ...base, discount: 101 } }]))).toHaveLength(1);
    expect(loadHistory({ getItem: () => { throw new Error('x'); } })).toEqual([]);
  });
  it('保存失敗でも例外にならない・削除', () => {
    expect(addHistory(mk(1), { getItem: () => null, setItem: () => { throw new Error('quota'); } })).toBe(false);
    const s = memStore();
    addHistory(mk(1), s);
    clearHistory(s);
    expect(s.m.has(HISTORY_KEY)).toBe(false);
  });
});

import { priceWarning as pw } from '../../src/features/calculator/warnings';
describe('倍率設定', () => {
  const r = { guestPrice: 1250, basePrice: 1000 };
  it('標準1.2倍から', () => expect(pw(r).level).toBe(1));
  it('1.5倍から設定なら出ない', () => expect(pw(r, 15).level).toBe(0));
  it('1.1倍から設定', () => expect(pw({ guestPrice: 1150, basePrice: 1000 }, 11).level).toBe(1));
  it('0は表示しない', () => expect(pw({ guestPrice: 5000, basePrice: 1000 }, 0).level).toBe(0));
});
