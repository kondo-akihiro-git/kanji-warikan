import { describe, expect, it } from 'vitest';
import { UNITS } from '../../src/features/calculator/calc';
import { CUR, CURRENCIES, money, sym } from '../../src/features/calculator/currency';
import { parseEntry } from '../../src/features/calculator/storage';
import { parseEvent } from '../../functions/_lib/validate';

const input = { expense: 300, people: 10, organizers: 1, discount: 0, profitMode: 'total', profit: 0, unit: 1 };

describe('通貨', () => {
  it('きざみはすべて計算で使える単位・既定のきざみはその中にある', () => {
    for (const c of CURRENCIES) {
      for (const u of CUR[c].units) expect(UNITS).toContain(u);
      expect(CUR[c].units).toContain(CUR[c].unit);
      expect(CUR[c].chips[0]).toBe(0);
    }
  });
  it('記号: 中国語ページでは人民元が¥・円がJP¥', () => {
    expect(money('KRW', 30000)).toBe('₩30,000');
    expect(sym('CNY')).toBe('CN¥');
    expect(sym('CNY', 'zh')).toBe('¥');
    expect(sym('JPY', 'zh')).toBe('JP¥');
  });
  it('履歴: 通貨を保持し、不正な通貨は捨てる', () => {
    const e = { input, guestPrice: 30, organizerPrice: 30, collected: 300, at: 'x' };
    expect(parseEntry({ ...e, cur: 'USD' })?.cur).toBe('USD');
    expect(parseEntry({ ...e, cur: 'XXX' })?.cur).toBeUndefined();
  });
  it('記録: 通貨は省略で円・不正やその通貨にないきざみは拒否', () => {
    const b = { name: 'a', date: '2026-12-08', input: { ...input, unit: 100, expense: 30000 } };
    expect(parseEvent(b)?.currency).toBe('JPY');
    expect(parseEvent({ ...b, currency: 'USD', input })?.currency).toBe('USD');
    expect(parseEvent({ ...b, currency: 'USD' })).toBeNull(); // ドルに$100きざみはない
    expect(parseEvent({ ...b, currency: 'XXX' })).toBeNull();
  });
});
