import {
  Article,
  ARTICLE_CATEGORIES,
  ArticleCategory,
  AutoNewsSettings,
  AutoNewsSourceId,
  SiteSettings,
} from '../types/news';
import { estimateReadTimeMinutes, formatPublishedDateTime } from './bengali';
import { DEFAULT_AUTO_NEWS_SETTINGS, mergeAutoNewsSettings } from './rss';
import { DEFAULT_SITE_SETTINGS, mergeSiteSettings } from './siteSettings';

export const AUTHORIZED_ADMIN_EMAIL = 'mohistudio95@gmail.com';

export function isAuthorizedAdminEmailPure(email: string | null | undefined): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === AUTHORIZED_ADMIN_EMAIL;
}

export interface FirestoreArticleDoc {
  title: string;
  category: ArticleCategory;
  summary: string;
  content: string[];
  imageUrl: string;
  caption: string;
  location: string;
  reporter: string;
  reporterTitle?: string;
  reporterImageUrl?: string;
  isBreaking: boolean;
  isLead: boolean;
  createdAt: string;
  views: number;
  readTimeMinutes: number;
  editorialTheme?: Article['editorialTheme'];
}

export interface FirestoreSiteSettingsDoc {
  editor: string;
  address: string;
  phone: string;
  email: string;
  fb: string;
  yt: string;
  x: string;
  ig: string;
  autoNewsEnabled: boolean;
  enabledSources: Record<AutoNewsSourceId, boolean>;
  adsEnabled: boolean;
  adsenseClientId: string;
  adsenseSlotId: string;
  adsterraScriptCode: string;
  adsterraDirectLink: string;
  updatedAt: string;
}

export interface FirestoreRssFeedDoc {
  name: string;
  url: string;
  category: string;
  isActive: boolean;
}

function normalizeCategory(value: unknown): ArticleCategory {
  if (typeof value === 'string' && (ARTICLE_CATEGORIES as readonly string[]).includes(value)) {
    return value as ArticleCategory;
  }
  return 'জাতীয়';
}

function normalizeCreatedAt(value: unknown): string {
  if (typeof value === 'string' && value.trim()) {
    const parsed = Date.parse(value);
    if (!Number.isNaN(parsed)) return new Date(parsed).toISOString();
  }
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate?: unknown }).toDate === 'function'
  ) {
    try {
      const date = (value as { toDate: () => Date }).toDate();
      if (date instanceof Date && !Number.isNaN(date.getTime())) {
        return date.toISOString();
      }
    } catch {
      // Fallback below
    }
  }
  return new Date().toISOString();
}

export function mapFirestoreDocToArticle(
  id: string,
  data: Record<string, unknown>
): Article | null {
  const title = typeof data.title === 'string' ? data.title.trim() : '';
  if (!title) return null;

  const content = Array.isArray(data.content)
    ? data.content.filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
    : typeof data.content === 'string' && data.content.trim()
      ? data.content
          .split(/\n+/)
          .map((p) => p.trim())
          .filter(Boolean)
      : [];

  const createdAt = normalizeCreatedAt(data.createdAt ?? data.publishedAt);
  const caption =
    typeof data.caption === 'string'
      ? data.caption
      : typeof data.imageCaption === 'string'
        ? data.imageCaption
        : '';

  const themeCandidate = data.editorialTheme;
  const validThemes: Array<NonNullable<Article['editorialTheme']>> = [
    'crimson',
    'slate',
    'forest',
    'amber',
    'navy',
    'charcoal',
  ];
  const editorialTheme =
    typeof themeCandidate === 'string' &&
    validThemes.includes(themeCandidate as NonNullable<Article['editorialTheme']>)
      ? (themeCandidate as NonNullable<Article['editorialTheme']>)
      : 'crimson';

  return {
    id,
    title,
    category: normalizeCategory(data.category),
    summary: typeof data.summary === 'string' ? data.summary : '',
    content: content.length > 0 ? content : [typeof data.summary === 'string' ? data.summary : title],
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : '',
    imageCaption: caption,
    reporter: typeof data.reporter === 'string' && data.reporter.trim() ? data.reporter.trim() : 'নিজস্ব প্রতিবেদক',
    reporterTitle: typeof data.reporterTitle === 'string' ? data.reporterTitle : undefined,
    reporterImageUrl: typeof data.reporterImageUrl === 'string' ? data.reporterImageUrl : undefined,
    location: typeof data.location === 'string' && data.location.trim() ? data.location.trim() : 'ঢাকা',
    publishedAt: createdAt,
    publishedLabel: formatPublishedDateTime(createdAt),
    readTimeMinutes:
      typeof data.readTimeMinutes === 'number' && data.readTimeMinutes > 0
        ? data.readTimeMinutes
        : estimateReadTimeMinutes(content),
    views: typeof data.views === 'number' && data.views >= 0 ? data.views : 1,
    isBreaking: Boolean(data.isBreaking),
    isLead: Boolean(data.isLead),
    editorialTheme,
  };
}

export function mapArticleToFirestoreDoc(article: Article): FirestoreArticleDoc {
  const doc: FirestoreArticleDoc = {
    title: article.title,
    category: article.category,
    summary: article.summary,
    content: article.content,
    imageUrl: article.imageUrl,
    caption: article.imageCaption,
    location: article.location || 'ঢাকা',
    reporter: article.reporter,
    isBreaking: Boolean(article.isBreaking),
    isLead: Boolean(article.isLead),
    createdAt: article.publishedAt,
    views: typeof article.views === 'number' && article.views >= 0 ? article.views : 1,
    readTimeMinutes: article.readTimeMinutes || estimateReadTimeMinutes(article.content),
    editorialTheme: article.editorialTheme ?? 'crimson',
  };
  if (article.reporterTitle) {
    doc.reporterTitle = article.reporterTitle;
  }
  if (article.reporterImageUrl) {
    doc.reporterImageUrl = article.reporterImageUrl;
  }
  return doc;
}

export function mapFirestoreSettingsToState(data: Record<string, unknown>): {
  siteSettings: SiteSettings;
  autoNewsSettings: AutoNewsSettings;
} {
  const siteSettings = mergeSiteSettings({
    editorPublisher:
      typeof data.editor === 'string' ? data.editor : data.editorPublisher ?? DEFAULT_SITE_SETTINGS.editorPublisher,
    officeAddress:
      typeof data.address === 'string' ? data.address : data.officeAddress ?? DEFAULT_SITE_SETTINGS.officeAddress,
    phone: typeof data.phone === 'string' ? data.phone : DEFAULT_SITE_SETTINGS.phone,
    email: typeof data.email === 'string' ? data.email : DEFAULT_SITE_SETTINGS.email,
    facebookUrl:
      typeof data.fb === 'string' ? data.fb : data.facebookUrl ?? DEFAULT_SITE_SETTINGS.facebookUrl,
    youtubeUrl:
      typeof data.yt === 'string' ? data.yt : data.youtubeUrl ?? DEFAULT_SITE_SETTINGS.youtubeUrl,
    xUrl: typeof data.x === 'string' ? data.x : data.xUrl ?? DEFAULT_SITE_SETTINGS.xUrl,
    instagramUrl:
      typeof data.ig === 'string' ? data.ig : data.instagramUrl ?? DEFAULT_SITE_SETTINGS.instagramUrl,
    adsEnabled: data.adsEnabled,
    adsenseClientId: data.adsenseClientId,
    adsenseSlotId: data.adsenseSlotId,
    adsterraScriptCode: data.adsterraScriptCode,
    adsterraDirectLink: data.adsterraDirectLink,
  });

  const autoNewsSettings = mergeAutoNewsSettings({
    enabled:
      typeof data.autoNewsEnabled === 'boolean'
        ? data.autoNewsEnabled
        : DEFAULT_AUTO_NEWS_SETTINGS.enabled,
    enabledSources:
      data.enabledSources && typeof data.enabledSources === 'object'
        ? data.enabledSources
        : DEFAULT_AUTO_NEWS_SETTINGS.enabledSources,
  });

  return { siteSettings, autoNewsSettings };
}

export function mapStateToFirestoreSettings(
  siteSettings: SiteSettings,
  autoNewsSettings: AutoNewsSettings
): FirestoreSiteSettingsDoc {
  return {
    editor: siteSettings.editorPublisher,
    address: siteSettings.officeAddress,
    phone: siteSettings.phone,
    email: siteSettings.email,
    fb: siteSettings.facebookUrl,
    yt: siteSettings.youtubeUrl,
    x: siteSettings.xUrl,
    ig: siteSettings.instagramUrl,
    adsEnabled: Boolean(siteSettings.adsEnabled),
    adsenseClientId: siteSettings.adsenseClientId,
    adsenseSlotId: siteSettings.adsenseSlotId,
    adsterraScriptCode: siteSettings.adsterraScriptCode,
    adsterraDirectLink: siteSettings.adsterraDirectLink,
    autoNewsEnabled: Boolean(autoNewsSettings.enabled),
    enabledSources: {
      bbc: Boolean(autoNewsSettings.enabledSources.bbc),
      prothomalo: Boolean(autoNewsSettings.enabledSources.prothomalo),
      dhakapost: Boolean(autoNewsSettings.enabledSources.dhakapost),
      jagonews: Boolean(autoNewsSettings.enabledSources.jagonews),
    },
    updatedAt: new Date().toISOString(),
  };
}
