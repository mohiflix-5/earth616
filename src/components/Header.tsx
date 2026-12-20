import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Menu,
  PenSquare,
  Search,
  Video,
  X,
} from 'lucide-react';
import {
  AppView,
  Article,
  ArticleCategory,
  NAV_CATEGORIES,
  NavCategory,
  SiteSettings,
} from '../types/news';
import { formatHeaderDateLine } from '../utils/bengali';
import { DEFAULT_SITE_SETTINGS, resolveSafeExternalUrl } from '../utils/siteSettings';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  view: AppView;
  breakingArticles: Article[];
  siteSettings: SiteSettings;
  isAdmin: boolean;
  onGoHome: () => void;
  onSelectCategory: (category: ArticleCategory) => void;
  onOpenArticle: (articleId: string) => void;
  onOpenSearch: () => void;
  onOpenEPaper: () => void;
  onOpenNewsroom: () => void;
}

function SocialIcons({
  siteSettings,
  compact = false,
}: {
  siteSettings: SiteSettings;
  compact?: boolean;
}) {
  const iconSize = compact ? 'w-4 h-4' : 'w-[15px] h-[15px]';
  const btnClass =
    'w-8 h-8 inline-flex items-center justify-center text-[#374151] hover:text-[#C81E1E] transition-colors shrink-0';

  const facebookHref = resolveSafeExternalUrl(
    siteSettings.facebookUrl,
    DEFAULT_SITE_SETTINGS.facebookUrl
  );
  const youtubeHref = resolveSafeExternalUrl(
    siteSettings.youtubeUrl,
    DEFAULT_SITE_SETTINGS.youtubeUrl
  );
  const xHref = resolveSafeExternalUrl(siteSettings.xUrl, DEFAULT_SITE_SETTINGS.xUrl);
  const instagramHref = resolveSafeExternalUrl(
    siteSettings.instagramUrl,
    DEFAULT_SITE_SETTINGS.instagramUrl
  );

  return (
    <div className="flex items-center gap-0.5" aria-label="সামাজিক যোগাযোগমাধ্যম">
      <a
        href={facebookHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="ফেসবুকে Earth616"
        className={btnClass}
      >
        <svg viewBox="0 0 24 24" className={iconSize} fill="currentColor" aria-hidden="true">
          <path d="M13.5 22v-8.2h2.7l.4-3.2h-3.1V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V22h3.3z" />
        </svg>
      </a>
      <a
        href={youtubeHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="ইউটিউবে Earth616"
        className={btnClass}
      >
        <svg viewBox="0 0 24 24" className={iconSize} fill="currentColor" aria-hidden="true">
          <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3L10 15z" />
        </svg>
      </a>
      <a
        href={xHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="এক্স-এ Earth616"
        className={btnClass}
      >
        <svg viewBox="0 0 24 24" className={iconSize} fill="currentColor" aria-hidden="true">
          <path d="M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.9-6.4L6.3 22H3.2l7.2-8.2L2.8 2h6.3l4.4 5.8L18.9 2zm-1.1 18h1.7L8.2 3.9H6.4L17.8 20z" />
        </svg>
      </a>
      <a
        href={instagramHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="ইনস্টাগ্রামে Earth616"
        className={btnClass}
      >
        <svg viewBox="0 0 24 24" className={iconSize} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      </a>
    </div>
  );
}

export const Header: React.FC<HeaderProps> = ({
  view,
  breakingArticles,
  siteSettings,
  isAdmin,
  onGoHome,
  onSelectCategory,
  onOpenArticle,
  onOpenSearch,
  onOpenEPaper,
  onOpenNewsroom,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dateLine = useMemo(() => formatHeaderDateLine(new Date()), []);
  const activeNav: NavCategory | null =
    view.type === 'home'
      ? 'প্রচ্ছদ'
      : view.type === 'category'
        ? view.category
        : null;

  const handleNavClick = (cat: NavCategory) => {
    setMobileMenuOpen(false);
    if (cat === 'প্রচ্ছদ') {
      onGoHome();
    } else {
      onSelectCategory(cat);
    }
  };

  return (
    <>
      {/* Top Utility Masthead */}
      <div className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Desktop Masthead */}
          <div className="hidden lg:grid lg:grid-cols-[1fr_auto_1fr] items-center gap-6 py-4">
            {/* Left: Current Bengali & English Date */}
            <div className="flex items-center gap-2 text-[13px] text-[#4B5563] whitespace-nowrap">
              <Calendar className="w-4 h-4 text-[#C81E1E] shrink-0" aria-hidden="true" />
              <span className="tabular-nums-bn">{dateLine}</span>
            </div>

            {/* Center: Brand Wordmark */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={onGoHome}
                aria-label="Earth616 প্রচ্ছদে ফিরে যান"
                className="py-1 focus-visible:outline-[#C81E1E]"
              >
                <BrandLogo size="lg" />
              </button>
            </div>

            {/* Right: Utility Buttons & Social */}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onOpenEPaper}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] font-medium text-[#111827] hover:text-[#C81E1E] transition-colors whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-4 h-4 text-[#6B7280]" aria-hidden="true" />
                <span>ই-পেপার</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectCategory('ভিডিও')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] font-medium text-[#111827] hover:text-[#C81E1E] transition-colors whitespace-nowrap shrink-0"
              >
                <Video className="w-4 h-4 text-[#6B7280]" aria-hidden="true" />
                <span>ভিডিও</span>
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={onOpenNewsroom}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    view.type === 'newsroom'
                      ? 'bg-[#C81E1E] text-white border-[#C81E1E]'
                      : 'bg-white text-[#111827] border-[#D1D5DB] hover:border-[#111827]'
                  }`}
                >
                  <PenSquare className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>নিউজরুম</span>
                </button>
              )}
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label="সংবাদ খুঁজুন"
                className="w-9 h-9 inline-flex items-center justify-center text-[#111827] hover:text-[#C81E1E] hover:bg-[#F3F4F6] transition-colors shrink-0"
              >
                <Search className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
              <span className="h-5 w-px bg-[#E5E7EB] mx-1" aria-hidden="true" />
              <SocialIcons siteSettings={siteSettings} />
            </div>
          </div>

          {/* Mobile/Tablet Masthead */}
          <div className="flex lg:hidden items-center justify-between gap-3 py-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
              aria-expanded={mobileMenuOpen}
              className="w-10 h-10 inline-flex items-center justify-center text-[#111827] hover:bg-[#F3F4F6] -ml-2 shrink-0"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={onGoHome}
              aria-label="Earth616 প্রচ্ছদে ফিরে যান"
              className="shrink-0"
            >
              <BrandLogo size="md" />
            </button>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label="সংবাদ খুঁজুন"
                className="w-10 h-10 inline-flex items-center justify-center text-[#111827] hover:bg-[#F3F4F6]"
              >
                <Search className="w-[18px] h-[18px]" />
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={onOpenNewsroom}
                  aria-label="নিউজরুম খুলুন"
                  className={`px-2.5 h-9 inline-flex items-center justify-center text-xs font-semibold border whitespace-nowrap ${
                    view.type === 'newsroom'
                      ? 'bg-[#C81E1E] text-white border-[#C81E1E]'
                      : 'bg-white text-[#111827] border-[#D1D5DB]'
                  }`}
                >
                  নিউজরুম
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Main Category Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E5E7EB]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="প্রধান বিভাগ"
            className="flex items-center justify-start lg:justify-center gap-1 overflow-x-auto no-scrollbar h-12"
          >
            {NAV_CATEGORIES.map((category) => {
              const isActive = activeNav === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleNavClick(category)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative h-12 px-3 inline-flex items-center text-[14.5px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#C81E1E] font-semibold'
                      : 'text-[#1F2937] hover:text-[#C81E1E]'
                  }`}
                >
                  {category}
                  {isActive && (
                    <span
                      className="absolute bottom-0 left-3 right-3 h-[2.5px] bg-[#C81E1E]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="মোবাইল নেভিগেশন মেনু"
            className="relative w-72 max-w-[85vw] bg-white h-full shadow-xl flex flex-col overflow-y-auto"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#E5E7EB]">
              <BrandLogo size="sm" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="মেনু বন্ধ করুন"
                className="w-9 h-9 inline-flex items-center justify-center text-[#111827]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-4 py-2.5 text-xs text-[#6B7280] bg-[#F8F9FA] border-b border-[#E5E7EB]">
              {dateLine}
            </div>
            <div className="flex-1 py-2">
              {NAV_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleNavClick(category)}
                  className={`w-full text-left px-5 py-2.5 text-[15px] border-b border-[#F3F4F6] ${
                    activeNav === category
                      ? 'text-[#C81E1E] font-semibold bg-[#FDF2F2]'
                      : 'text-[#111827] hover:bg-[#F8F9FA]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
            <div className="p-4 border-t border-[#E5E7EB] space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenEPaper();
                }}
                className="w-full py-2.5 px-4 text-sm font-medium text-[#111827] border border-[#D1D5DB] flex items-center justify-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                <span>ই-পেপার পড়ুন</span>
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenNewsroom();
                  }}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#C81E1E] flex items-center justify-center gap-2"
                >
                  <PenSquare className="w-4 h-4" />
                  <span>নিউজরুম প্যানেল</span>
                </button>
              )}
              <div className="pt-2 flex justify-center">
                <SocialIcons siteSettings={siteSettings} compact />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Breaking News Ticker (শিরোনাম) */}
      {view.type !== 'newsroom' && view.type !== 'admin-login' && breakingArticles.length > 0 && (
        <div className="bg-[#F8F9FA] border-b border-[#E5E7EB]">
          <div className="max-w-[1280px] mx-auto flex items-stretch overflow-hidden">
            <div className="bg-[#C81E1E] text-white px-4 sm:px-5 py-2 text-[13.5px] font-bold tracking-wide whitespace-nowrap shrink-0 flex items-center z-10 shadow-[4px_0_12px_-4px_rgba(0,0,0,0.18)]">
              শিরোনাম
            </div>
            <div className="ticker-container relative flex-1 overflow-hidden flex items-center">
              <div
                className="pointer-events-none absolute left-0 top-0 bottom-0 w-5 bg-gradient-to-r from-[#F8F9FA] to-transparent z-10"
                aria-hidden="true"
              />
              <div className="ticker-track py-2 pl-4">
                {[...breakingArticles, ...breakingArticles].map((article, idx) => (
                  <button
                    key={`${article.id}-${idx}`}
                    type="button"
                    onClick={() => onOpenArticle(article.id)}
                    className="inline-flex items-center text-[14px] text-[#111827] hover:text-[#C81E1E] transition-colors whitespace-nowrap px-4"
                  >
                    <span className="font-medium">{article.title}</span>
                    <span className="ml-4 text-[#9CA3AF]" aria-hidden="true">
                      |
                    </span>
                  </button>
                ))}
              </div>
              <div
                className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#F8F9FA] to-transparent z-10"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
