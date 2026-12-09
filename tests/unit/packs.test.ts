import { describe, expect, it } from 'vitest';
import { ARTICLES_EN } from '../../src/features/column/articles.en';
import { ARTICLES_JA } from '../../src/features/column/articles.ja';
import { EXTRA } from '../../src/features/column/extras';
import { PACKS } from '../../src/features/column/packs';
import { ARTICLE_LANGS, CORE_ART, GLOBAL_SLUGS } from '../../src/i18n';
import { getArticles, slugsFor, anyFigure } from '../../src/features/column';

// 追加言語の記事パックの点検: 英語版(日本語版から訳したもの)と数字・構成がそろっていること
const nums = (s: string) => (s.match(/\d[\d.,\u00a0\u202f']*\d|\d/g) ?? []).map((x) => x.replace(/\D/g, '')).sort();
// 言語によっては数字を語で書く(「5つのコツ」→ cinco、17世紀→ XVII)ので、その数字は照合から外す
const SPELLED: Record<string, string[]> = { 'kanji-shukin-tips': ['5'], 'going-dutch': ['17', '19'], 'going-dutch#1': ['17'], 'keisha-warikan': [], 'warikan-rekishi': ['16'], 'warikan-rekishi#1': ['16'] };
const strip = (a: string[], key: string) => a.filter((v) => !(SPELLED[key] ?? []).includes(v));
const text = (a: { title: string; description: string; lead: string; sections: { h: string; p: string[] }[]; tips: { h: string; p: string }[]; faq: { q: string; a: string }[] }) =>
  [a.title, a.description, a.lead, ...a.sections.flatMap((s) => [s.h, ...s.p]), ...a.tips.flatMap((t) => [t.h, t.p]), ...a.faq.flatMap((f) => [f.q, f.a])].join(' ');

describe('追加言語の記事パック', () => {
  it('ARTICLE_LANGS と PACKS が一致している', () => {
    const extra = ARTICLE_LANGS.filter((l) => !(CORE_ART as readonly string[]).includes(l)).sort();
    expect(Object.keys(PACKS).sort()).toEqual(extra);
  });
  for (const [lang, pack] of Object.entries(PACKS)) {
    describe(lang, () => {
      it('記事は GLOBAL_SLUGS の分だけ、日本語版と同じ順・同じ節/出典の数', () => {
        const arts = getArticles(lang as never);
        expect(arts.map((a) => a.slug)).toEqual(slugsFor(lang as never));
        expect(arts.length).toBe(GLOBAL_SLUGS.length);
      });
      it('数字と構成が英語版と同じ', () => {
        for (const a of pack!.articles) {
          const i = ARTICLES_JA.findIndex((x) => x.slug === a.slug);
          const e = ARTICLES_EN[i]!;
          expect(strip(nums(text(a)), a.slug), a.slug).toEqual(strip(nums(text(e)), a.slug));
          expect(a.sections.map((s) => s.p.length), a.slug).toEqual(e.sections.map((s) => s.p.length));
          expect([a.tips.length, a.faq.length, a.sources.length], a.slug).toEqual([e.tips.length, e.faq.length, e.sources.length]);
        }
      });
      it('図の文字がそろい、数字が英語版と同じ', () => {
        for (const [k, t] of Object.entries(pack!.extra)) {
          const e = EXTRA[k]!.text.en;
          expect(t.length, k).toBe(e.length);
          expect(strip(nums(t.join(' ')), k), k).toEqual(strip(nums(e.join(' ')), k));
        }
        for (const a of getArticles(lang as never)) {
          anyFigure(a.fig, lang as never);
          for (const s of a.sections) if (s.fig) anyFigure(s.fig, lang as never);
        }
      });
    });
  }
});
