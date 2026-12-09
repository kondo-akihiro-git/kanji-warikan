import type { Dict, Lang } from './index';
import { en } from './en';
import { CUR, LANG_CUR } from '../features/calculator/currency';
import { MORE } from './more-raw';

/** 追加言語の Dict を、英語を土台に作る。通貨まわり(記号・きざみ・見本)は通貨設定から決める */
export function build(lang: Lang): Dict {
  const s = MORE[lang]!;
  const c = CUR[LANG_CUR[lang]!];
  const ex = c.ex;
  const e = (n: number) => s[n]!;
  const calc = e(48);
  const w: Dict['w'] = [`${e(31)}`, `${e(31)}: ${e(32)}`, `${e(31)}: ${e(33)}`, `${e(31)}: ${e(34)}`, `${e(31)}: ${e(35)}`] as Dict['w'];
  return {
    ...en,
    title: e(0), description: e(1), lead: e(2),
    cur: c.sym, defaultUnit: c.unit, profitChips: c.chips,
    demo: { expense: ex, people: 10, organizers: 1, discount: 100, profit: ex / 10 },
    expense: e(3), expensePh: ex.toLocaleString('en-US'), unit: e(4),
    people: e(5), org: e(6), peopleDec: e(5), peopleInc: e(5), orgDec: e(6), orgInc: e(6),
    profit: e(7), modeEach: e(8), modeTotal: e(9), profitPh: e(61), profitAria: e(7),
    discount: e(10), d30: e(11), d50: e(12), d70: e(13), d100: e(14), dPh: e(62), d0: e(15), lastLine: e(54), dAria: e(10),
    calc: e(16), guest: e(17), organizer: e(18), base: e(19), collected: e(20), cost: e(21), profitAll: e(22), profitEach: e(23), target: e(24),
    history: e(25), last: e(26), histTitle: e(27), histEmpty: e(28), histClear: e(29), close: e(30), histLine: e(55),
    w, w3x: e(36), warnMore: '',
    feat: { h: e(37), items: [[e(38), e(39)], [e(40), e(41)]] },
    err: {
      expense: e(42), expenseMax: calc, people: e(43), peopleMax: calc, organizers: calc, orgOver: e(44), noGuests: e(45),
      discount: e(46), mode: calc, profit: e(47), profitMax: calc, profitSum: calc, unit: calc, calc,
    },
    nav: { guide: '', calc: '', tips: '', about: e(56), privacy: e(57), terms: e(58), contact: e(59), jaOnly: e(60) },
    menu: { lang: e(50), cur: e(51), nearby: e(49), all: e(53), moreCur: e(52) },
  };
}
