import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { AutoNewsItem, AutoNewsSourceId, AutoNewsSourceStatus } from './src/types/news.ts';
import { parseRssXml, RSS_SOURCES, type RssSourceConfig } from './src/utils/rss.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const CACHE_TTL_MS = 5 * 60 * 1000;
const MIN_FORCE_REFRESH_GAP_MS = 10 * 1000;
const FETCH_TIMEOUT_MS = 7000;
const ITEMS_PER_SOURCE = 8;

interface CachedFeedResponse {
  fetchedAt: string;
  fetchedAtMs: number;
  sources: AutoNewsSourceStatus[];
  items: AutoNewsItem[];
}

let cachedFeed: CachedFeedResponse | null = null;
let inFlightFetch: Promise<CachedFeedResponse> | null = null;

async function fetchSingleFeed(
  source: RssSourceConfig
): Promise<{ status: AutoNewsSourceStatus; items: AutoNewsItem[] }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(source.url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; Earth616NewsReader/1.0)',
        Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
      },
    });
    if (!response.ok) {
      return {
        status: { id: source.id, name: source.name, ok: false, count: 0 },
        items: [],
      };
    }
    const xml = await response.text();
    const items = parseRssXml(xml, source.id, source.name, ITEMS_PER_SOURCE);
    return {
      status: { id: source.id, name: source.name, ok: items.length > 0, count: items.length },
      items,
    };
  } catch {
    return {
      status: { id: source.id, name: source.name, ok: false, count: 0 },
      items: [],
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

async function fetchAllFeeds(): Promise<CachedFeedResponse> {
  const results = await Promise.all(RSS_SOURCES.map((source) => fetchSingleFeed(source)));
  const sources = results.map((r) => r.status);
  const items = results
    .flatMap((r) => r.items)
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));

  const payload: CachedFeedResponse = {
    fetchedAt: new Date().toISOString(),
    fetchedAtMs: Date.now(),
    sources,
    items,
  };
  cachedFeed = payload;
  return payload;
}

const VALID_SOURCE_IDS = new Set<string>(RSS_SOURCES.map((s) => s.id));

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Read-only RSS aggregator backed by a strict allowlist of trusted Bengali news sources
  app.get('/api/rss-news', async (req, res) => {
    try {
      const requestedSource =
        typeof req.query.source === 'string' ? req.query.source.trim().toLowerCase() : '';
      if (requestedSource && !VALID_SOURCE_IDS.has(requestedSource)) {
        res.status(400).json({ error: 'Invalid news source identifier' });
        return;
      }

      const forceRefresh = req.query.refresh === '1';
      const now = Date.now();
      const cacheAge = cachedFeed ? now - cachedFeed.fetchedAtMs : Infinity;
      const shouldFetch =
        !cachedFeed ||
        cacheAge > CACHE_TTL_MS ||
        (forceRefresh && cacheAge > MIN_FORCE_REFRESH_GAP_MS);

      let data: CachedFeedResponse;
      if (shouldFetch) {
        if (!inFlightFetch) {
          inFlightFetch = fetchAllFeeds().finally(() => {
            inFlightFetch = null;
          });
        }
        data = await inFlightFetch;
      } else {
        data = cachedFeed!;
      }

      const filteredItems = requestedSource
        ? data.items.filter((item) => item.sourceId === (requestedSource as AutoNewsSourceId))
        : data.items;

      res.setHeader('Cache-Control', 'public, max-age=60');
      res.json({
        fetchedAt: data.fetchedAt,
        sources: data.sources,
        items: filteredItems,
      });
    } catch {
      res.status(502).json({
        error: 'Unable to fetch external news feeds right now',
        sources: RSS_SOURCES.map((s) => ({ id: s.id, name: s.name, ok: false, count: 0 })),
        items: [],
      });
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Earth616 server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
