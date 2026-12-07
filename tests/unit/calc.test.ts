import { describe, expect, it } from 'vitest';
import { calculate, organizerPriceOf, type CalcInput } from '../../src/features/calculator/calc';
import { priceWarning, profitWarning } from '../../src/features/calculator/warnings';
import { load, parseSaved, save, STORAGE_KEY } from '../../src/features/calculator/storage';

const base: CalcInput = { expense: 30000, people: 10, organizers: 1, discount: 100, profitMode: 'total', profit: 3000 };
const ok = (i: Partial<CalcInput>) => {
  const r = calculate({ ...base, ...i });
  if (!r.ok) throw new Error(r.errors.join());
  return r;
};

describe('calculate', () => {
  it('仕様の例: 一般3,700円・集金33,300円・利益3,300円', () => {
    const r = ok({});
    expect(r.guestPrice).toBe(3700);
    expect(r.organizerPrice).toBe(0);
    expect(r.collected).toBe(33300);
    expect(r.actualProfit).toBe(3300);
  });
  it('幹事割引は100円単位で切り捨て', () => {
    expect(organizerPriceOf(3700, 50)).toBe(1800);
    expect(organizerPriceOf(4000, 50)).toBe(2000);
    expect(organizerPriceOf(3700, 0)).toBe(3700);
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
    expect(r.collected).toBeGreaterThanOrEqual(r.collected - r.actualProfit);
  });
  it('最小の一般支払額である（1段階下は不足）', () => {
    for (const discount of [0, 30, 50, 100])
      for (const people of [2, 5, 13])
        for (const profit of [0, 500, 2000]) {
          const i = { ...base, discount, people, profit, organizers: 1, expense: 9876 };
          const r = ok(i);
          if (r.guestPrice > 100) {
            const g = r.guestPrice - 100;
            const c = (people - 1) * g + organizerPriceOf(g, discount);
            expect(c).toBeLessThan(9876 + profit);
          }
          expect(r.actualProfit).toBeGreaterThanOrEqual(profit);
        }
  });
  it('極端に大きい実費', () => {
    const r = ok({ expense: 10_000_000, people: 2, organizers: 1, discount: 0, profit: 0 });
    expect(r.collected).toBeGreaterThanOrEqual(10_000_000);
  });
  it('不正入力はエラー', () => {
    for (const p of [
      { expense: 0 }, { expense: -1 }, { expense: 1.5 }, { expense: NaN }, { expense: 10_000_001 },
      { people: 1 }, { organizers: 0 }, { organizers: 31 }, { organizers: 11 }, { organizers: 10 },
      { discount: 15 }, { profit: -1 }, { profit: 1e12 },
      { profitMode: 'perOrganizer' as const, organizers: 30, people: 40, profit: 4_000_000 },
    ])
      expect(calculate({ ...base, ...p }).ok).toBe(false);
  });
});

describe('warnings', () => {
  it('倍率の段階', () => {
    const w = (g: number) => priceWarning({ guestPrice: g, basePrice: 1000 }).level;
    expect([w(1100), w(1200), w(1300), w(1500), w(1700), w(2000)]).toEqual([0, 1, 2, 3, 4, 5]);
    expect(priceWarning({ guestPrice: 8000, basePrice: 4000 }).text).toContain('2.0倍');
  });
  it('利益が実費の3倍以上', () => {
    expect(profitWarning({ actualProfit: 3000 }, 1000)).toBe(true);
    expect(profitWarning({ actualProfit: 2999 }, 1000)).toBe(false);
  });
});

describe('storage', () => {
  const saved = { input: base, guestPrice: 3700, organizerPrice: 0, collected: 33300, at: '2026-01-01T00:00:00Z' };
  it('保存と復元', () => {
    const m = new Map<string, string>();
    const store = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
    expect(save(saved, store)).toBe(true);
    expect(load(store)).toEqual(saved);
  });
  it('破損・改ざんデータは無視', () => {
    expect(parseSaved('{broken')).toBeNull();
    expect(parseSaved(null)).toBeNull();
    expect(parseSaved(JSON.stringify({ ...saved, input: { ...base, discount: 15 } }))).toBeNull();
    expect(parseSaved(JSON.stringify({ ...saved, input: { ...base, expense: '<script>' } }))).toBeNull();
    expect(load({ getItem: () => { throw new Error('x'); } })).toBeNull();
  });
  it('保存失敗でも例外にならない', () => {
    expect(save(saved, { setItem: () => { throw new Error('quota'); } })).toBe(false);
    expect(STORAGE_KEY).toContain('v1');
  });
});
