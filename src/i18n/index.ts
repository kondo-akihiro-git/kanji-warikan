export const LANGS = ['ja', 'en', 'ko', 'zh'] as const;
export type Lang = (typeof LANGS)[number];

export const HTML_LANG: Record<Lang, string> = { ja: 'ja', en: 'en', ko: 'ko', zh: 'zh-Hans' };
export const LANG_NAME: Record<Lang, string> = { ja: '日本語', en: 'English', ko: '한국어', zh: '简体中文' };

export interface Dict {
  brand: string;
  title: string;
  description: string;
  lead: string;
  cur: string; // 通貨記号
  defaultUnit: number;
  profitChips: number[];
  demo: { expense: number; people: number; organizers: number; discount: number; profit: number };
  expense: string; expensePh: string; unit: string;
  people: string; org: string; peopleDec: string; peopleInc: string; orgDec: string; orgInc: string;
  profit: string; modeEach: string; modeTotal: string; profitPh: string; profitAria: string;
  discount: string; d30: string; d50: string; d70: string; d100: string; dPh: string; d0: string; lastLine: string; dAria: string;
  calc: string;
  guest: string; organizer: string;
  base: string; collected: string; cost: string; profitAll: string; profitEach: string; target: string;
  history: string; last: string; histTitle: string; histEmpty: string; histClear: string; close: string; histLine: string;
  w: [string, string, string, string, string];
  w3x: string;
  warnMore: string;
  feat: { h: string; items: Array<[string, string]>; sampleH?: string };
  err: Record<string, string>;
  nav: { guide: string; calc: string; tips: string; about: string; privacy: string; terms: string; contact: string; jaOnly: string };
  intro: { h: string; p: string };
  guidePage: GuideText;
  calcPage: CalcPageText;
}

export interface GuideText {
  title: string; description: string; h1: string; lead: string;
  pins: [string, string, string, string, string, string];
  tryIt: string; done: string;
}
export interface CalcPageText {
  title: string; description: string; h1: string; lead: string;
  stepsH: string; steps: [string, string, string, string];
  legend: { cost: string; profit: string; guest: string; org: string };
  exH: string; exIntro: string; barCaption: string; exRows: string[];
  noteH: string; notes: string[];
}

/** 解説記事がある言語 */
export const ARTICLE_LANGS: readonly Lang[] = ['ja', 'en', 'ko', 'zh'];

export const localePath = (lang: Lang, path: string) => (lang === 'ja' ? path : `/${lang}${path}`);

export function fmt(d: Pick<Dict, 'cur'>, n: number): string {
  return d.cur + n.toLocaleString('en-US');
}
