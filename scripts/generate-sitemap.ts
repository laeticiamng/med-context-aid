/**
 * Generates public/sitemap.xml with all 356 SDD pages.
 * Run: npx tsx scripts/generate-sitemap.ts
 * Also called at build time via vite plugin.
 */
import { OFFICIAL_SDD_LIST } from '../src/lib/sdd-official-list';

const BASE = 'https://medcontext.lovable.app';
const TODAY = new Date().toISOString().slice(0, 10);

function slugify(titre: string): string {
  return titre
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

const staticPages = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/sdd', priority: '0.9', changefreq: 'weekly' },
  { path: '/ecos', priority: '0.9', changefreq: 'weekly' },
  { path: '/ecoute', priority: '0.7', changefreq: 'monthly' },
  { path: '/fiches', priority: '0.7', changefreq: 'monthly' },
  { path: '/teleprompter', priority: '0.5', changefreq: 'monthly' },
];

const sddPages = OFFICIAL_SDD_LIST.map(sdd => ({
  path: `/sdd/${sdd.numero}-${slugify(sdd.titre)}`,
  priority: '0.6',
  changefreq: 'monthly',
}));

const allPages = [...staticPages, ...sddPages];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages.map(p => `  <url>
    <loc>${BASE}${p.path}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

console.log(xml);
export default xml;
