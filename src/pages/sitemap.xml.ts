import type { APIRoute } from 'astro';
import { ARTICLES } from '../features/column/articles';
import { HTML_LANG, LANGS, localePath } from '../i18n';

const localized = ['/', '/guide/', '/guide/calculation/'];
const jaOnly = ['/guide/tips/', '/column/', ...ARTICLES.map((a) => `/column/${a.slug}/`), '/account/', '/about/', '/privacy/', '/terms/', '/contact/'];

export const GET: APIRoute = ({ site }) => {
  const base = (site ?? new URL('https://kanji-warikan.pages.dev')).toString().replace(/\/$/, '');
  const urls = localized.map((p) => {
    const links = LANGS.map((l) => `<xhtml:link rel="alternate" hreflang="${HTML_LANG[l]}" href="${base}${localePath(l, p)}"/>`).join('') +
      `<xhtml:link rel="alternate" hreflang="x-default" href="${base}${p}"/>`;
    return LANGS.map((l) => `<url><loc>${base}${localePath(l, p)}</loc>${links}</url>`).join('\n');
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n${jaOnly.map((p) => `<url><loc>${base}${p}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
