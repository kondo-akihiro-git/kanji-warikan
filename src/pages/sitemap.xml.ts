import type { APIRoute } from 'astro';
const paths = ['/', '/guide/', '/guide/calculation/', '/about/', '/privacy/', '/terms/', '/contact/'];
export const GET: APIRoute = ({ site }) => {
  const base = (site ?? new URL('https://kanji-warikan.pages.dev')).toString().replace(/\/$/, '');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `<url><loc>${base}${p}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
