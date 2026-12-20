import {
  AutoNewsItem,
  AutoNewsSourceId,
  AutoNewsSourceStatus,
} from '../types/news';
import {
  AUTO_NEWS_CACHE_KEY,
  AutoNewsCachePayload,
  extractFirstImageFromHtml,
  isAutoNewsCacheFresh,
  normalizeRssItemFields,
  parseAutoNewsCache,
  parseRss2JsonPayload,
  parseRssXml,
  RSS_SOURCES,
  RssSourceConfig,
  sanitizeRssImageUrl,
} from './rss';

const REQUEST_TIMEOUT_MS = 8500;
const MAX_ITEMS_PER_SOURCE = 8;

async function fetchWithTimeout(url: string, timeoutMs = REQUEST_TIMEOUT_MS): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json, application/rss+xml, application/xml, text/xml, text/plain, */*',
      },
    });
  } finally {
    window.clearTimeout(timer);
  }
}

function getDirectChildText(parent: Element, localNames: string[]): string {
  const children = Array.from(parent.children);
  for (const name of localNames) {
    const match = children.find(
      (child) =>
        child.localName?.toLowerCase() === name.toLowerCase() ||
        child.tagName.toLowerCase() === name.toLowerCase()
    );
    if (match?.textContent?.trim()) {
      return match.textContent.trim();
    }
  }
  return '';
}

function extractImageFromDomItem(item: Element, description: string, content: string): string {
  const descendants = Array.from(item.getElementsByTagName('*'));

  // Priority 1: <media:thumbnail url="...">
  const mediaThumb = descendants.find((el) => el.localName?.toLowerCase() === 'thumbnail');
  if (mediaThumb) {
    const safe = sanitizeRssImageUrl(mediaThumb.getAttribute('url') ?? '');
    if (safe) return safe;
  }

  // Priority 2: <media:content url="...">
  const mediaContent = descendants.find((el) => {
    if (el.localName?.toLowerCase() !== 'content') return false;
    const type = (el.getAttribute('type') ?? '').toLowerCase();
    const medium = (el.getAttribute('medium') ?? '').toLowerCase();
    return !type || type.startsWith('image/') || medium === 'image';
  });
  if (mediaContent) {
    const safe = sanitizeRssImageUrl(mediaContent.getAttribute('url') ?? '');
    if (safe) return safe;
  }

  // Priority 3: <enclosure url="...">
  const enclosure = descendants.find((el) => el.localName?.toLowerCase() === 'enclosure');
  if (enclosure) {
    const url = enclosure.getAttribute('url') ?? '';
    const type = (enclosure.getAttribute('type') ?? '').toLowerCase();
    if (
      url &&
      (type.startsWith('image/') || /\.(jpe?g|png|webp|gif|avif)(\?|$)/i.test(url))
    ) {
      const safe = sanitizeRssImageUrl(url);
      if (safe) return safe;
    }
  }

  // Priority 4: first <img> inside description or content:encoded
  return extractFirstImageFromHtml(description) || extractFirstImageFromHtml(content);
}

export function parseRssXmlWithDomParser(
  xml: string,
  sourceId: AutoNewsSourceId,
  sourceName: string,
  maxItems = MAX_ITEMS_PER_SOURCE
): AutoNewsItem[] {
  if (!xml || typeof xml !== 'string') return [];

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xml, 'text/xml');
    if (doc.querySelector('parsererror')) {
      return parseRssXml(xml, sourceId, sourceName, maxItems);
    }

    const itemNodes = Array.from(doc.getElementsByTagName('item'));
    if (itemNodes.length === 0) {
      return parseRssXml(xml, sourceId, sourceName, maxItems);
    }

    const results: AutoNewsItem[] = [];
    const seenLinks = new Set<string>();

    for (let i = 0; i < itemNodes.length && results.length < maxItems; i += 1) {
      const node = itemNodes[i];
      const title = getDirectChildText(node, ['title']);
      const link = getDirectChildText(node, ['link']);
      const description = getDirectChildText(node, ['description']);
      const content = getDirectChildText(node, ['encoded', 'content:encoded']);
      const pubDate = getDirectChildText(node, ['pubDate', 'updated', 'date', 'dc:date']);
      const category = getDirectChildText(node, ['category', 'subject', 'dc:subject']);
      const imageUrl = extractImageFromDomItem(node, description, content);

      const parsed = normalizeRssItemFields({
        sourceId,
        sourceName,
        title,
        link,
        description,
        content,
        pubDate,
        imageUrl,
        category,
        index: results.length,
      });

      if (!parsed || seenLinks.has(parsed.link)) continue;
      seenLinks.add(parsed.link);
      results.push(parsed);
    }

    return results.length > 0 ? results : parseRssXml(xml, sourceId, sourceName, maxItems);
  } catch {
    return parseRssXml(xml, sourceId, sourceName, maxItems);
  }
}

async function fetchViaRss2Json(source: RssSourceConfig): Promise<AutoNewsItem[]> {
  const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(source.url)}`;
  const res = await fetchWithTimeout(endpoint);
  if (!res.ok) {
    throw new Error(`rss2json returned HTTP ${res.status}`);
  }
  const data: unknown = await res.json();
  const items = parseRss2JsonPayload(data, source.id, source.name, MAX_ITEMS_PER_SOURCE);
  if (items.length === 0) {
    throw new Error('rss2json returned empty list');
  }
  return items;
}

async function fetchViaRawXmlProxy(
  proxyUrl: string,
  source: RssSourceConfig
): Promise<AutoNewsItem[]> {
  const res = await fetchWithTimeout(proxyUrl);
  if (!res.ok) {
    throw new Error(`XML proxy returned HTTP ${res.status}`);
  }
  const xml = await res.text();
  const items = parseRssXmlWithDomParser(xml, source.id, source.name, MAX_ITEMS_PER_SOURCE);
  if (items.length === 0) {
    throw new Error('XML proxy returned empty feed');
  }
  return items;
}

async function fetchSingleSourceWithFallback(source: RssSourceConfig): Promise<AutoNewsItem[]> {
  // 1. Primary proxy: api.rss2json.com
  try {
    return await fetchViaRss2Json(source);
  } catch {
    // Fall through to raw XML proxies
  }

  // 2. Fallback proxy A: api.allorigins.win/raw + DOMParser
  try {
    const allOriginsUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(source.url)}`;
    return await fetchViaRawXmlProxy(allOriginsUrl, source);
  } catch {
    // Fall through to secondary raw XML proxy
  }

  // 3. Fallback proxy B: corsproxy.io + DOMParser
  const corsProxyUrl = `https://corsproxy.io/?${encodeURIComponent(source.url)}`;
  return fetchViaRawXmlProxy(corsProxyUrl, source);
}

export function readCachedAutoNews(allowStale = false): AutoNewsCachePayload | null {
  try {
    const cached = parseAutoNewsCache(window.localStorage.getItem(AUTO_NEWS_CACHE_KEY));
    if (!cached) return null;
    if (allowStale || isAutoNewsCacheFresh(cached.fetchedAt)) {
      return cached;
    }
    return null;
  } catch {
    return null;
  }
}

export function writeCachedAutoNews(payload: AutoNewsCachePayload): void {
  try {
    window.localStorage.setItem(AUTO_NEWS_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

export async function fetchAllAutoNewsClient(
  forceRefresh = false
): Promise<AutoNewsCachePayload> {
  if (!forceRefresh) {
    const fresh = readCachedAutoNews(false);
    if (fresh) return fresh;
  }

  const settled = await Promise.allSettled(
    RSS_SOURCES.map(async (source) => ({
      source,
      items: await fetchSingleSourceWithFallback(source),
    }))
  );

  const sources: AutoNewsSourceStatus[] = [];
  const allItems: AutoNewsItem[] = [];

  settled.forEach((result, idx) => {
    const source = RSS_SOURCES[idx];
    if (result.status === 'fulfilled' && result.value.items.length > 0) {
      sources.push({
        id: source.id,
        name: source.name,
        ok: true,
        count: result.value.items.length,
      });
      allItems.push(...result.value.items);
    } else {
      sources.push({
        id: source.id,
        name: source.name,
        ok: false,
        count: 0,
      });
    }
  });

  if (allItems.length === 0) {
    throw new Error('All RSS feeds failed to load');
  }

  allItems.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  const payload: AutoNewsCachePayload = {
    fetchedAt: new Date().toISOString(),
    sources,
    items: allItems,
  };

  writeCachedAutoNews(payload);
  return payload;
}
