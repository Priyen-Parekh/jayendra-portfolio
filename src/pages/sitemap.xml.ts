import type { APIRoute } from 'astro';
import { absoluteUrl, industries, services } from '../lib/data';
import { getInsights } from '../lib/insights';

/** Every public page. Add new static pages to this list. */
const STATIC_PAGES = [
  '/',
  '/about',
  '/employers',
  '/candidates',
  '/services',
  '/industries',
  '/careers',
  '/hire-talent',
  '/submit-resume',
  '/process',
  '/insights',
  '/faq',
  '/contact',
  '/privacy-policy',
  '/terms',
];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export const GET: APIRoute = async () => {
  const posts = await getInsights();
  const entries: { loc: string; lastmod?: string }[] = [
    ...STATIC_PAGES.map((p) => ({ loc: absoluteUrl(p) })),
    ...services.map((s) => ({ loc: absoluteUrl(`/services/${s.slug}`) })),
    ...industries.map((i) => ({ loc: absoluteUrl(`/industries/${i.slug}`) })),
    ...posts.map((p) => ({
      loc: absoluteUrl(`/insights/${p.id}`),
      lastmod: (p.data.updatedDate ?? p.data.publishDate).toISOString().slice(0, 10),
    })),
  ];
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.map((e) => `  <url><loc>${esc(e.loc)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ''}</url>`).join('\n') +
    '\n</urlset>\n';
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
