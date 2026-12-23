export const NAV_CATEGORIES = [
  'প্রচ্ছদ',
  'জাতীয়',
  'রাজনীতি',
  'অর্থনীতি',
  'আন্তর্জাতিক',
  'খেলা',
  'বিনোদন',
  'প্রযুক্তি',
  'অপরাধ',
  'সাহিত্য ও সংস্কৃতি',
  'মতামত',
  'ভিডিও',
] as const;

export type NavCategory = (typeof NAV_CATEGORIES)[number];

export type ArticleCategory = Exclude<NavCategory, 'প্রচ্ছদ'>;

export const ARTICLE_CATEGORIES: readonly ArticleCategory[] = [
  'জাতীয়',
  'রাজনীতি',
  'অর্থনীতি',
  'আন্তর্জাতিক',
  'খেলা',
  'বিনোদন',
  'প্রযুক্তি',
  'অপরাধ',
  'সাহিত্য ও সংস্কৃতি',
  'মতামত',
  'ভিডিও',
];

export interface Article {
  id: string;
  title: string;
  category: ArticleCategory;
  summary: string;
  content: string[];
  imageUrl: string;
  imageCaption: string;
  reporter: string;
  reporterTitle?: string;
  reporterImageUrl?: string;
  location?: string;
  publishedAt: string; // ISO string
  publishedLabel: string; // Bengali display string
  readTimeMinutes: number;
  views: number;
  isBreaking: boolean;
  isLead?: boolean;
  editorialTheme?: 'crimson' | 'slate' | 'forest' | 'amber' | 'navy' | 'charcoal';
}

export interface ArticleFormInput {
  title: string;
  category: ArticleCategory;
  summary: string;
  contentText: string;
  imageUrl: string;
  imageCaption: string;
  reporter: string;
  reporterTitle: string;
  reporterImageUrl: string;
  location: string;
  isBreaking: boolean;
  isLead: boolean;
}

export interface SiteSettings {
  editorPublisher: string;
  officeAddress: string;
  phone: string;
  email: string;
  facebookUrl: string;
  youtubeUrl: string;
  xUrl: string;
  instagramUrl: string;
  adsEnabled: boolean;
  adsenseClientId: string;
  adsenseSlotId: string;
  adsterraScriptCode: string;
  adsterraDirectLink: string;
}

export type AutoNewsSourceId = 'bbc' | 'prothomalo' | 'dhakapost' | 'jagonews';

export interface AutoNewsItem {
  id: string;
  sourceId: AutoNewsSourceId;
  sourceName: string;
  title: string;
  summary: string;
  link: string;
  imageUrl: string;
  publishedAt: string;
  publishedLabel: string;
  category?: string;
}

export interface AutoNewsSourceStatus {
  id: AutoNewsSourceId;
  name: string;
  ok: boolean;
  count: number;
}

export interface AutoNewsSettings {
  enabled: boolean;
  enabledSources: Record<AutoNewsSourceId, boolean>;
}

export type InfoPageKey = 'about' | 'privacy' | 'advertising' | 'contact';

export type AppView =
  | { type: 'home' }
  | { type: 'category'; category: ArticleCategory }
  | { type: 'article'; articleId: string }
  | { type: 'newsroom'; editingId?: string }
  | { type: 'admin-login' };
