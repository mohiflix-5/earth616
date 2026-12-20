import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEED_ARTICLES } from '../src/data/seedArticles.ts';
import { ARTICLE_CATEGORIES } from '../src/types/news.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '../public');
const baseUrl = 'https://earth616news.web.app';
const urls = [
  { loc: baseUrl, lastmod: new Date().toISOString().slice(0, 10) },
  ...ARTICLE_CATEGORIES.map((category) => ({
    loc: `${baseUrl}/category/${encodeURIComponent(category)}`,
    lastmod: new Date().toISOString().slice(0, 10),
  })),
  ...SEED_ARTICLES.map((article) => ({
    loc: `${baseUrl}/news/${encodeURIComponent(article.id)}`,
    lastmod: new Date(article.publishedAt).toISOString().slice(0, 10),
  })),
];
const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map(({ loc, lastmod }) => `  <url><loc>${escapeXml(loc)}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n') +
  '\n</urlset>\n';
fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), xml, 'utf8');
console.log(`Generated sitemap with ${urls.length} URLs.`);
