/** 解説記事(と図)がある言語 */
export const ARTICLE_LANGS = ['ja', 'en', 'ko', 'zh'] as const;
export type ArtLang = (typeof ARTICLE_LANGS)[number];
/** 画面(計算・使い方・計算方法)がある言語。URLは ja が `/`、ほかは `/<lang>/` */
export const LANGS = [...ARTICLE_LANGS, 'zh-tw', 'id', 'vi', 'th', 'ms', 'fil', 'hi', 'bn', 'my', 'km', 'es', 'pt', 'fr', 'de', 'ru', 'tr'] as const;
export type Lang = (typeof LANGS)[number];
export const NEW_LANGS = LANGS.filter((l) => !(ARTICLE_LANGS as readonly string[]).includes(l));

export const HTML_LANG: Record<Lang, string> = {
  ja: 'ja', en: 'en', ko: 'ko', zh: 'zh-Hans', 'zh-tw': 'zh-Hant', id: 'id', vi: 'vi', th: 'th', ms: 'ms', fil: 'fil', hi: 'hi', bn: 'bn', my: 'my', km: 'km', es: 'es', pt: 'pt', fr: 'fr', de: 'de', ru: 'ru', tr: 'tr',
};
export const LANG_NAME: Record<Lang, string> = {
  ja: '日本語', en: 'English', ko: '한국어', zh: '简体中文', 'zh-tw': '繁體中文', id: 'Bahasa Indonesia', vi: 'Tiếng Việt', th: 'ไทย', ms: 'Bahasa Melayu', fil: 'Filipino', hi: 'हिन्दी', bn: 'বাংলা', my: 'မြန်မာ', km: 'ខ្មែរ', es: 'Español', pt: 'Português', fr: 'Français', de: 'Deutsch', ru: 'Русский', tr: 'Türkçe',
};
/** 切替の先頭に常に出す言語(固定) */
export const CORE_LANGS: readonly Lang[] = ['en', 'ja', 'zh', 'ko'];
/** そのパスのページがある言語(解説記事・FAQは記事のある言語だけ) */
export const langsFor = (path: string): readonly Lang[] => (/^\/(column|faq|guide)\//.test(path) ? ARTICLE_LANGS : LANGS);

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
  menu: { lang: string; cur: string; nearby: string; all: string; moreCur: string };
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

export const localePath = (lang: Lang, path: string) => (lang === 'ja' ? path : `/${lang}${path}`);

export function fmt(d: Pick<Dict, 'cur'>, n: number): string {
  return d.cur + n.toLocaleString('en-US');
}
