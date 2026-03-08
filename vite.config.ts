import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
import { componentTagger } from "lovable-tagger";

/** Vite plugin: generates sitemap.xml with all 356 SDD pages at build time */
function sitemapPlugin(): Plugin {
  return {
    name: 'generate-sitemap',
    closeBundle() {
      // Dynamic import won't work in closeBundle, so we read the source directly
      const src = fs.readFileSync(path.resolve(__dirname, 'src/lib/sdd-official-list.ts'), 'utf-8');
      const matches = [...src.matchAll(/\{\s*numero:\s*(\d+),\s*titre:\s*'([^']+)'/g)];
      const BASE = 'https://med-context-ear.lovable.app';
      const TODAY = new Date().toISOString().slice(0, 10);

      function slugify(t: string) {
        return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      }

      const staticPages = [
        { path: '/', priority: '1.0', freq: 'weekly' },
        { path: '/ecos', priority: '0.9', freq: 'weekly' },
        { path: '/ecoute', priority: '0.7', freq: 'monthly' },
        { path: '/fiches', priority: '0.7', freq: 'monthly' },
        { path: '/teleprompter', priority: '0.5', freq: 'monthly' },
      ];
      const sddPages = matches.map(m => ({
        path: `/sdd/${m[1]}-${slugify(m[2])}`,
        priority: '0.6',
        freq: 'monthly',
      }));
      const all = [...staticPages, ...sddPages];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map(p =>
        `  <url>\n    <loc>${BASE}${p.path}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>${p.freq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`
      ).join('\n')}\n</urlset>`;

      const outDir = path.resolve(__dirname, 'dist');
      if (fs.existsSync(outDir)) {
        fs.writeFileSync(path.join(outDir, 'sitemap.xml'), xml);
        console.log(`✅ Sitemap generated with ${all.length} URLs`);
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), sitemapPlugin(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
