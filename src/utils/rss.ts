import type { AutoNewsItem, AutoNewsSettings, AutoNewsSourceId } from '../types/news';
import { formatPublishedDateTime } from './bengali.ts';

export interface RssSourceConfig {
  id: AutoNewsSourceId;
  name: string;
  url: string;
  accentHex: string;
}

export const AUTO_NEWS_STORAGE_KEY = 'earth616_auto_news_settings_v1';

// Strict server-side allowlist of trusted Bengali news RSS feeds
export const RSS_SOURCES: readonly RssSourceConfig[] = [
  {
    id: 'bbc',
    name: 'BBC বাংলা',
    url: 'https://feeds.bbci.co.uk/bengali/rss.xml',
    accentHex: '#B80000',
  },
  {
    id: 'prothomalo',
    name: 'প্রথম আলো',
    url: 'https://www.prothomalo.com/feed/',
    accentHex: '#C81E1E',
  },
  {
    id: 'dhakapost',
    name: 'ঢাকা পোস্ট',
    url: 'https://www.dhakapost.com/rss/rss.xml',
    accentHex: '#0F4C81',
  },
  {
    id: 'jagonews',
    name: 'জাগো নিউজ২৪',
    url: 'https://www.jagonews24.com/rss/rss.xml',
    accentHex: '#1F6E43',
  },
];

export const DEFAULT_AUTO_NEWS_SETTINGS: AutoNewsSettings = {
  enabled: true,
  enabledSources: {
    bbc: true,
    prothomalo: true,
    dhakapost: true,
    jagonews: true,
  },
};

export function mergeAutoNewsSettings(raw: unknown): AutoNewsSettings {
  if (!raw || typeof raw !== 'object') {
    return {
      enabled: DEFAULT_AUTO_NEWS_SETTINGS.enabled,
      enabledSources: { ...DEFAULT_AUTO_NEWS_SETTINGS.enabledSources },
    };
  }
  const obj = raw as Record<string, unknown>;
  const enabled =
    typeof obj.enabled === 'boolean' ? obj.enabled : DEFAULT_AUTO_NEWS_SETTINGS.enabled;

  const rawSources =
    obj.enabledSources && typeof obj.enabledSources === 'object'
      ? (obj.enabledSources as Record<string, unknown>)
      : {};

  return {
    enabled,
    enabledSources: {
      bbc: typeof rawSources.bbc === 'boolean' ? rawSources.bbc : true,
      prothomalo:
        typeof rawSources.prothomalo === 'boolean' ? rawSources.prothomalo : true,
      dhakapost:
        typeof rawSources.dhakapost === 'boolean' ? rawSources.dhakapost : true,
      jagonews: typeof rawSources.jagonews === 'boolean' ? rawSources.jagonews : true,
    },
  };
}

export function sanitizeExternalHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

const BLOCKED_IMAGE_HOSTS = new Set(['assets.dhakapost.com']);

export function sanitizeRssImageUrl(raw: string): string {
  const safe = sanitizeExternalHttpUrl(raw);
  if (!safe) return '';
  try {
    const parsed = new URL(safe);
    if (BLOCKED_IMAGE_HOSTS.has(parsed.hostname.toLowerCase())) {
      return '';
    }
    return safe;
  } catch {
    return '';
  }
}

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;/gi, "'")
    .replace(/&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_m, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : '';
    });
}

function unwrapCdata(raw: string): string {
  return raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
}

export function stripHtmlTags(raw: string): string {
  const unwrapped = unwrapCdata(raw);
  const withoutScripts = unwrapped
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');
  const decodedOnce = decodeHtmlEntities(withoutScripts);
  const withoutTags = decodedOnce.replace(/<[^>]+>/g, ' ');
  return decodeHtmlEntities(withoutTags).replace(/\s+/g, ' ').trim();
}

function extractTagContent(block: string, tagNames: string[]): string {
  for (const tag of tagNames) {
    const pattern = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
    const match = block.match(pattern);
    if (match?.[1]) {
      return match[1].trim();
    }
  }
  return '';
}

function extractImageUrl(block: string): string {
  // Priority 1: <media:thumbnail url="..."> or <media:content url="...">
  const mediaMatch =
    block.match(/<media:thumbnail[^>]*\burl=["']([^"']+)["']/i) ??
    block.match(/<media:content[^>]*\burl=["']([^"']+)["']/i) ??
    block.match(/<enclosure[^>]*\btype=["']image\/[^"']*["'][^>]*\burl=["']([^"']+)["']/i) ??
    block.match(/<enclosure[^>]*\burl=["']([^"']+)["'][^>]*\btype=["']image\/[^"']*["']/i);

  if (mediaMatch?.[1]) {
    const safe = sanitizeRssImageUrl(decodeHtmlEntities(mediaMatch[1]));
    if (safe) return safe;
  }

  // Priority 2: First <img> inside <content:encoded> or <description>
  const htmlSection = extractTagContent(block, ['content:encoded', 'description']);
  if (htmlSection) {
    const decoded = decodeHtmlEntities(unwrapCdata(htmlSection));
    const imgMatch = decoded.match(/<img[^>]*\bsrc=["']([^"']+)["']/i);
    if (imgMatch?.[1]) {
      const safe = sanitizeRssImageUrl(decodeHtmlEntities(imgMatch[1]));
      if (safe) return safe;
    }
  }

  return '';
}

function truncateSummary(text: string, maxLength = 165): string {
  if (text.length <= maxLength) return text;
  const sliced = text.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  const trimmed = lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced;
  return `${trimmed.trim()}…`;
}

function upgradeBbcThumbnail(url: string): string {
  if (!url.includes('ichef.bbci.co.uk')) return url;
  return url.replace('/ace/standard/240/', '/ace/standard/624/');
}

function makeStableItemId(sourceId: AutoNewsSourceId, link: string, index: number): string {
  let hash = 0;
  for (let i = 0; i < link.length; i += 1) {
    hash = (hash * 31 + link.charCodeAt(i)) >>> 0;
  }
  return `rss-${sourceId}-${hash.toString(36)}-${index}`;
}

export function parseRssXml(
  xml: string,
  sourceId: AutoNewsSourceId,
  sourceName: string,
  maxItems = 8
): AutoNewsItem[] {
  if (!xml || typeof xml !== 'string') return [];

  const itemMatches = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? [];
  const results: AutoNewsItem[] = [];
  const seenLinks = new Set<string>();

  for (let i = 0; i < itemMatches.length && results.length < maxItems; i += 1) {
    const block = itemMatches[i];
    const title = stripHtmlTags(extractTagContent(block, ['title']));
    const rawLink = decodeHtmlEntities(unwrapCdata(extractTagContent(block, ['link'])));
    const link = sanitizeExternalHttpUrl(rawLink);

    if (!title || !link || seenLinks.has(link)) continue;
    seenLinks.add(link);

    const rawDesc = extractTagContent(block, ['description']);
    const rawContent = extractTagContent(block, ['content:encoded']);
    const cleanSummary = truncateSummary(
      stripHtmlTags(rawDesc) || stripHtmlTags(rawContent) || ''
    );

    const rawDate = stripHtmlTags(
      extractTagContent(block, ['pubDate', 'atom:updated', 'updated', 'dc:date'])
    );
    const parsedTime = rawDate ? Date.parse(rawDate) : NaN;
    const validDate = Number.isFinite(parsedTime) ? new Date(parsedTime) : null;
    const publishedAt = validDate ? validDate.toISOString() : new Date().toISOString();
    const publishedLabel = validDate
      ? formatPublishedDateTime(publishedAt)
      : 'সর্বশেষ সংবাদ';

    const rawCategory = stripHtmlTags(extractTagContent(block, ['category', 'dc:subject']));
    let imageUrl = extractImageUrl(block);
    if (sourceId === 'bbc' && imageUrl) {
      imageUrl = upgradeBbcThumbnail(imageUrl);
    }

    results.push({
      id: makeStableItemId(sourceId, link, results.length),
      sourceId,
      sourceName,
      title,
      summary: cleanSummary,
      link,
      imageUrl,
      publishedAt,
      publishedLabel,
      category: rawCategory || undefined,
    });
  }

  return results;
}

export interface AutoNewsCachePayload {
  fetchedAt: string;
  items: AutoNewsItem[];
  sources: Array<{
    id: AutoNewsSourceId;
    name: string;
    ok: boolean;
    count: number;
  }>;
}

export const AUTO_NEWS_CACHE_KEY = 'earth616_auto_news_cache_v1';
export const AUTO_NEWS_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

export function isAutoNewsCacheFresh(
  fetchedAt: string | null | undefined,
  nowMs: number = Date.now(),
  ttlMs: number = AUTO_NEWS_CACHE_TTL_MS
): boolean {
  if (!fetchedAt) return false;
  const parsed = Date.parse(fetchedAt);
  if (!Number.isFinite(parsed)) return false;
  const age = nowMs - parsed;
  return age >= 0 && age < ttlMs;
}

export function parseAutoNewsCache(raw: string | null): AutoNewsCachePayload | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<AutoNewsCachePayload>;
    if (
      !parsed ||
      typeof parsed.fetchedAt !== 'string' ||
      !Array.isArray(parsed.items) ||
      !Array.isArray(parsed.sources)
    ) {
      return null;
    }
    const validIds = new Set<string>(RSS_SOURCES.map((s) => s.id));
    const items = parsed.items.filter(
      (item): item is AutoNewsItem =>
        Boolean(
          item &&
            typeof item.id === 'string' &&
            validIds.has(item.sourceId) &&
            typeof item.title === 'string' &&
            typeof item.link === 'string' &&
            sanitizeExternalHttpUrl(item.link)
        )
    );
    const sources = parsed.sources.filter(
      (s): s is AutoNewsCachePayload['sources'][number] =>
        Boolean(s && validIds.has(s.id) && typeof s.name === 'string')
    );
    if (items.length === 0) return null;
    return {
      fetchedAt: parsed.fetchedAt,
      items,
      sources,
    };
  } catch {
    return null;
  }
}

export function extractFirstImageFromHtml(html: string): string {
  if (!html) return '';
  const decoded = decodeHtmlEntities(unwrapCdata(html));
  const imgMatch = decoded.match(/<img[^>]*\bsrc=["']([^"']+)["']/i);
  if (!imgMatch?.[1]) return '';
  return sanitizeRssImageUrl(decodeHtmlEntities(imgMatch[1]));
}

export function normalizeRssItemFields(params: {
  sourceId: AutoNewsSourceId;
  sourceName: string;
  title: string;
  link: string;
  description: string;
  content?: string;
  pubDate: string;
  imageUrl: string;
  category?: string;
  index: number;
}): AutoNewsItem | null {
  const title = stripHtmlTags(params.title);
  const link = sanitizeExternalHttpUrl(decodeHtmlEntities(unwrapCdata(params.link)));
  if (!title || !link) return null;

  const summary = truncateSummary(
    stripHtmlTags(params.description) || stripHtmlTags(params.content ?? '') || ''
  );

  const rawDate = stripHtmlTags(params.pubDate);
  const normalizedDateInput =
    rawDate && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(rawDate)
      ? `${rawDate.replace(' ', 'T')}Z`
      : rawDate;
  const parsedTime = normalizedDateInput ? Date.parse(normalizedDateInput) : NaN;
  const validDate = Number.isFinite(parsedTime) ? new Date(parsedTime) : null;
  const publishedAt = validDate ? validDate.toISOString() : new Date().toISOString();
  const publishedLabel = validDate
    ? formatPublishedDateTime(publishedAt)
    : 'সর্বশেষ সংবাদ';

  let imageUrl = sanitizeRssImageUrl(decodeHtmlEntities(params.imageUrl));
  if (params.sourceId === 'bbc' && imageUrl) {
    imageUrl = upgradeBbcThumbnail(imageUrl);
  }

  return {
    id: makeStableItemId(params.sourceId, link, params.index),
    sourceId: params.sourceId,
    sourceName: params.sourceName,
    title,
    summary,
    link,
    imageUrl,
    publishedAt,
    publishedLabel,
    category: params.category ? stripHtmlTags(params.category) || undefined : undefined,
  };
}

export function parseRss2JsonPayload(
  payload: unknown,
  sourceId: AutoNewsSourceId,
  sourceName: string,
  maxItems = 8
): AutoNewsItem[] {
  if (!payload || typeof payload !== 'object') return [];
  const obj = payload as { status?: unknown; items?: unknown };
  if (obj.status !== 'ok' || !Array.isArray(obj.items)) return [];

  const results: AutoNewsItem[] = [];
  const seenLinks = new Set<string>();

  for (let i = 0; i < obj.items.length && results.length < maxItems; i += 1) {
    const raw = obj.items[i] as Record<string, unknown> | null;
    if (!raw || typeof raw !== 'object') continue;

    const enclosure =
      raw.enclosure && typeof raw.enclosure === 'object'
        ? (raw.enclosure as Record<string, unknown>)
        : null;
    const enclosureLink =
      typeof enclosure?.link === 'string'
        ? enclosure.link
        : typeof enclosure?.url === 'string'
          ? enclosure.url
          : '';
    const enclosureType = typeof enclosure?.type === 'string' ? enclosure.type : '';
    const enclosureImg =
      enclosureLink &&
      (enclosureType.startsWith('image/') ||
        /\.(jpe?g|png|webp|gif|avif)(\?|$)/i.test(enclosureLink))
        ? enclosureLink
        : '';

    const description = typeof raw.description === 'string' ? raw.description : '';
    const content = typeof raw.content === 'string' ? raw.content : '';
    const thumbnail = typeof raw.thumbnail === 'string' ? raw.thumbnail : '';
    const candidateImage =
      thumbnail ||
      enclosureImg ||
      extractFirstImageFromHtml(description) ||
      extractFirstImageFromHtml(content);

    const category =
      Array.isArray(raw.categories) && typeof raw.categories[0] === 'string'
        ? raw.categories[0]
        : '';

    const item = normalizeRssItemFields({
      sourceId,
      sourceName,
      title: typeof raw.title === 'string' ? raw.title : '',
      link: typeof raw.link === 'string' ? raw.link : '',
      description,
      content,
      pubDate: typeof raw.pubDate === 'string' ? raw.pubDate : '',
      imageUrl: candidateImage,
      category,
      index: results.length,
    });

    if (!item || seenLinks.has(item.link)) continue;
    seenLinks.add(item.link);
    results.push(item);
  }

  return results;
}

export function filterAutoNewsItems(
  items: AutoNewsItem[],
  enabledSources: Record<AutoNewsSourceId, boolean>,
  activeSource: AutoNewsSourceId | 'ALL' = 'ALL'
): AutoNewsItem[] {
  return items.filter((item) => {
    if (!enabledSources[item.sourceId]) return false;
    if (activeSource !== 'ALL' && item.sourceId !== activeSource) return false;
    return true;
  });
}

export function getSourceAccent(sourceId: AutoNewsSourceId): string {
  return RSS_SOURCES.find((s) => s.id === sourceId)?.accentHex ?? '#C81E1E';
}
