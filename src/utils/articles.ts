import { Article, ArticleCategory, ArticleFormInput } from '../types/news';
import { estimateReadTimeMinutes, formatPublishedDateTime } from './bengali';

export interface ArticleValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ArticleFormInput, string>>;
}

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return true;
  if (/^data:image\/(png|jpe?g|webp|gif|avif|bmp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateArticleInput(input: ArticleFormInput): ArticleValidationResult {
  const errors: Partial<Record<keyof ArticleFormInput, string>> = {};

  if (!input.title.trim() || input.title.trim().length < 6) {
    errors.title = 'কমপক্ষে ৬ অক্ষরের একটি স্পষ্ট শিরোনাম লিখুন।';
  }
  if (!input.summary.trim() || input.summary.trim().length < 15) {
    errors.summary = 'সংবাদটির সংক্ষিপ্ত সারসংক্ষেপ লিখুন (কমপক্ষে ১৫ অক্ষর)।';
  }
  if (!input.contentText.trim() || input.contentText.trim().length < 30) {
    errors.contentText = 'বিস্তারিত সংবাদ লিখুন (কমপক্ষে ৩০ অক্ষর)।';
  }
  if (!input.reporter.trim()) {
    errors.reporter = 'প্রতিবেদকের নাম উল্লেখ করুন।';
  }
  if (!isSafeImageUrl(input.imageUrl)) {
    errors.imageUrl = 'সঠিক ছবির ঠিকানা (https:// বা আপেক্ষিক পাথ) দিন।';
  }
  if (!isSafeImageUrl(input.reporterImageUrl)) {
    errors.reporterImageUrl = 'প্রতিবেদকের ছবিটি সঠিক নয়। আবার ছবি আপলোড করুন।';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function sortByNewest(articles: Article[]): Article[] {
  return [...articles].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export function getLeadArticle(articles: Article[]): Article | undefined {
  const sorted = sortByNewest(articles);
  return sorted.find((a) => a.isLead) ?? sorted[0];
}

export function getBreakingArticles(articles: Article[]): Article[] {
  const breaking = sortByNewest(articles.filter((a) => a.isBreaking));
  return breaking.length > 0 ? breaking : sortByNewest(articles).slice(0, 5);
}

export function getTrendingArticles(articles: Article[], limit = 5): Article[] {
  return [...articles].sort((a, b) => b.views - a.views).slice(0, limit);
}

export function getLatestArticles(
  articles: Article[],
  limit = 5,
  excludeId?: string
): Article[] {
  return sortByNewest(articles)
    .filter((a) => a.id !== excludeId)
    .slice(0, limit);
}

export function getArticlesByCategory(
  articles: Article[],
  category: ArticleCategory
): Article[] {
  return sortByNewest(articles.filter((a) => a.category === category));
}

export function getRelatedArticles(
  articles: Article[],
  current: Article,
  limit = 4
): Article[] {
  const sameCategory = sortByNewest(
    articles.filter((a) => a.id !== current.id && a.category === current.category)
  );
  const others = sortByNewest(
    articles.filter((a) => a.id !== current.id && a.category !== current.category)
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function searchArticles(articles: Article[], query: string): Article[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return sortByNewest(articles);

  return sortByNewest(
    articles.filter((article) => {
      const haystack = [
        article.title,
        article.summary,
        article.category,
        article.reporter,
        article.location ?? '',
        ...article.content,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized);
    })
  );
}

export function splitParagraphs(contentText: string): string[] {
  return contentText
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function createArticleRecord(
  articles: Article[],
  input: ArticleFormInput,
  nowIso: string = new Date().toISOString()
): Article[] {
  const paragraphs = splitParagraphs(input.contentText);
  const themes: Article['editorialTheme'][] = [
    'crimson',
    'slate',
    'forest',
    'amber',
    'navy',
    'charcoal',
  ];
  const theme = themes[articles.length % themes.length];

  const nextArticle: Article = {
    id: `news-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title: input.title.trim(),
    category: input.category,
    summary: input.summary.trim(),
    content: paragraphs,
    imageUrl: input.imageUrl.trim(),
    imageCaption: input.imageCaption.trim() || `${input.category} সংক্রান্ত ফাইল ছবি`,
    reporter: input.reporter.trim(),
    reporterTitle: input.reporterTitle.trim() || undefined,
    reporterImageUrl: input.reporterImageUrl.trim() || undefined,
    location: input.location.trim() || 'ঢাকা',
    publishedAt: nowIso,
    publishedLabel: formatPublishedDateTime(nowIso),
    readTimeMinutes: estimateReadTimeMinutes(paragraphs),
    views: 1,
    isBreaking: input.isBreaking,
    isLead: input.isLead,
    editorialTheme: theme,
  };

  const normalizedExisting = input.isLead
    ? articles.map((a) => ({ ...a, isLead: false }))
    : articles;

  return [nextArticle, ...normalizedExisting];
}

export function updateArticleRecord(
  articles: Article[],
  articleId: string,
  input: ArticleFormInput
): Article[] {
  const paragraphs = splitParagraphs(input.contentText);

  return articles.map((article) => {
    if (article.id === articleId) {
      return {
        ...article,
        title: input.title.trim(),
        category: input.category,
        summary: input.summary.trim(),
        content: paragraphs,
        imageUrl: input.imageUrl.trim(),
        imageCaption: input.imageCaption.trim() || article.imageCaption,
        reporter: input.reporter.trim(),
        reporterTitle: input.reporterTitle.trim() || undefined,
        reporterImageUrl: input.reporterImageUrl.trim() || undefined,
        location: input.location.trim() || article.location || 'ঢাকা',
        readTimeMinutes: estimateReadTimeMinutes(paragraphs),
        isBreaking: input.isBreaking,
        isLead: input.isLead,
      };
    }
    if (input.isLead) {
      return { ...article, isLead: false };
    }
    return article;
  });
}

export function deleteArticleRecord(articles: Article[], articleId: string): Article[] {
  const remaining = articles.filter((a) => a.id !== articleId);
  if (remaining.length > 0 && !remaining.some((a) => a.isLead)) {
    const newestId = sortByNewest(remaining)[0].id;
    return remaining.map((a) => (a.id === newestId ? { ...a, isLead: true } : a));
  }
  return remaining;
}
