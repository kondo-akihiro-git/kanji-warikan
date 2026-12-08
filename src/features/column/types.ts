import type { FigId } from './figures';

export interface Src { t: string; u: string; en?: boolean }
export interface Article {
  slug: string; title: string; description: string; lead: string; fig: FigId;
  sections: { h: string; p: string[] }[]; tips: { h: string; p: string }[];
  faq: { q: string; a: string }[]; sources: Src[];
}
/** 翻訳版: slug・図・出典のURLは日本語版から引き継ぐ。sources は日本語版と同じ順の題名だけ。 */
export interface Translation {
  slug: string; title: string; description: string; lead: string;
  sections: { h: string; p: string[] }[]; tips: { h: string; p: string }[];
  faq: { q: string; a: string }[]; sources: string[];
}
