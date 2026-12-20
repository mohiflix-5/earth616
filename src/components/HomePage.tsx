import React, { useEffect, useState } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import {
  Article,
  ArticleCategory,
  AutoNewsItem,
  AutoNewsSettings,
  AutoNewsSourceStatus,
} from '../types/news';
import {
  getArticlesByCategory,
  getLatestArticles,
  getLeadArticle,
  getTrendingArticles,
  sortByNewest,
} from '../utils/articles';
import { formatReadTime, formatViewCount, toBengaliDigits } from '../utils/bengali';
import { NewsImage } from './NewsImage';
import { OthersChannelNewsView } from './OthersChannelNewsView';

interface HomePageProps {
  articles: Article[];
  autoNewsSettings: AutoNewsSettings;
  autoNewsItems: AutoNewsItem[];
  autoNewsSources: AutoNewsSourceStatus[];
  autoNewsFetchedAt: string | null;
  autoNewsLoading: boolean;
  autoNewsError: string | null;
  onRefreshAutoNews: () => void;
  onOpenArticle: (articleId: string) => void;
  onSelectCategory: (category: ArticleCategory) => void;
}

function SectionHeading({
  title,
  onMore,
}: {
  title: ArticleCategory | string;
  onMore?: () => void;
}) {
  return (
    <div className="flex items-center justify-between border-b border-[#111827] pb-2 mb-5">
      <div className="relative">
        <h2 className="font-editorial text-[21px] sm:text-[23px] font-bold text-[#111827] leading-tight">
          {title}
        </h2>
        <span
          className="absolute -bottom-[9px] left-0 w-12 h-[3px] bg-[#C81E1E]"
          aria-hidden="true"
        />
      </div>
      {onMore && (
        <button
          type="button"
          onClick={onMore}
          className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-[#C81E1E] hover:text-[#9B1C1C] transition-colors whitespace-nowrap shrink-0"
        >
          <span>আরও পড়ুন</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export const HomePage: React.FC<HomePageProps> = ({
  articles,
  autoNewsSettings,
  autoNewsItems,
  autoNewsSources,
  autoNewsFetchedAt,
  autoNewsLoading,
  autoNewsError,
  onRefreshAutoNews,
  onOpenArticle,
  onSelectCategory,
}) => {
  const [homeTab, setHomeTab] = useState<'earth616' | 'others'>('earth616');
  const [sidebarTab, setSidebarTab] = useState<'latest' | 'trending'>('latest');

  useEffect(() => {
    if (!autoNewsSettings.enabled && homeTab === 'others') {
      setHomeTab('earth616');
    }
  }, [autoNewsSettings.enabled, homeTab]);

  const showOthersTab = autoNewsSettings.enabled && homeTab === 'others';

  const lead = getLeadArticle(articles);
  const newest = sortByNewest(articles);

  // Sub-lead stories shown below the main lead in the hero grid to keep columns balanced
  const subLeadCandidates = newest.filter(
    (a) => a.id !== lead?.id && a.imageUrl.trim().length > 0
  );
  const subLeads = (subLeadCandidates.length >= 3
    ? subLeadCandidates
    : newest.filter((a) => a.id !== lead?.id)
  ).slice(0, 3);

  const subLeadIds = new Set(subLeads.map((a) => a.id));
  const distinctLatest = newest.filter(
    (a) => a.id !== lead?.id && !subLeadIds.has(a.id)
  );
  const latestSidebar = (
    distinctLatest.length >= 5
      ? distinctLatest
      : getLatestArticles(articles, 5, lead?.id)
  ).slice(0, 5);
  const trendingSidebar = getTrendingArticles(articles, 5);
  const activeSidebarList = sidebarTab === 'latest' ? latestSidebar : trendingSidebar;

  const featuredSections: ArticleCategory[] = [
    'জাতীয়',
    'রাজনীতি',
    'অর্থনীতি',
    'খেলা',
    'বিনোদন',
    'প্রযুক্তি',
  ];

  const deskRowCategories: ArticleCategory[] = [
    'আন্তর্জাতিক',
    'অপরাধ',
    'সাহিত্য ও সংস্কৃতি',
    'মতামত',
  ];

  const videoArticles = getArticlesByCategory(articles, 'ভিডিও');

  const tabSwitcher = autoNewsSettings.enabled ? (
    <div
      role="tablist"
      aria-label="সংবাদ উৎস"
      className="flex items-center gap-0 border-b-2 border-[#111827] mb-7"
    >
      <button
        type="button"
        role="tab"
        aria-selected={homeTab === 'earth616'}
        onClick={() => setHomeTab('earth616')}
        className={`relative px-5 sm:px-6 py-3 text-[15px] sm:text-[16px] font-bold transition-colors whitespace-nowrap ${
          homeTab === 'earth616'
            ? 'bg-[#111827] text-white'
            : 'bg-[#F8F9FA] text-[#374151] hover:text-[#C81E1E] border-r border-[#E5E7EB]'
        }`}
      >
        <span>Earth616 News</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={homeTab === 'others'}
        onClick={() => setHomeTab('others')}
        className={`relative px-5 sm:px-6 py-3 text-[15px] sm:text-[16px] font-bold transition-colors whitespace-nowrap ${
          homeTab === 'others'
            ? 'bg-[#C81E1E] text-white'
            : 'bg-[#F8F9FA] text-[#374151] hover:text-[#C81E1E]'
        }`}
      >
        <span>Others Channel News</span>
      </button>
    </div>
  ) : null;

  if (showOthersTab) {
    return (
      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {tabSwitcher}
        <OthersChannelNewsView
          items={autoNewsItems}
          sources={autoNewsSources}
          settings={autoNewsSettings}
          fetchedAt={autoNewsFetchedAt}
          loading={autoNewsLoading}
          error={autoNewsError}
          onRefresh={onRefreshAutoNews}
        />
      </main>
    );
  }

  if (!lead) {
    return (
      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {tabSwitcher}
        <div className="py-12 text-center">
          <h1 className="font-editorial text-2xl font-bold text-[#111827]">
            এখনো কোনো সংবাদ প্রকাশিত হয়নি
          </h1>
          <p className="mt-2 text-[#6B7280]">
            নিউজরুম প্যানেল থেকে আপনার প্রথম সংবাদ প্রকাশ করুন।
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-12">
      <div>
        {tabSwitcher}
        {/* HERO NEWS GRID */}
        <section aria-label="প্রধান সংবাদ" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left/Center: Lead Story + 3 Sub-Lead Photo Cards */}
        <div className="lg:col-span-8 lg:pr-8 lg:border-r lg:border-[#E5E7EB] space-y-8">
          <article className="group">
            <a href={`/news/${encodeURIComponent(lead.id)}`} onClick={(event) => { event.preventDefault(); onOpenArticle(lead.id); }} > onOpenArticle(lead.id)}
              className="w-full text-left block"
            >
              <NewsImage
                article={lead}
                aspectClass="aspect-[16/9]"
                priority
                className="w-full"
              />
              <div className="mt-4 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#6B7280]">
                  <span className="font-semibold text-[#C81E1E]">{lead.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lead.publishedLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lead.reporter}</span>
                </div>
                <h1 className="font-editorial text-[28px] sm:text-[34px] lg:text-[38px] font-bold leading-[1.22] text-[#111827] group-hover:text-[#C81E1E] transition-colors">
                  {lead.title}
                </h1>
                <p className="text-[16px] sm:text-[17px] leading-[1.65] text-[#374151] line-clamp-2 max-w-[68ch]">
                  {lead.summary}
                </p>
              </div>
            </a>
          </article>

          {/* Secondary Featured Stories Strip */}
          {subLeads.length > 0 && (
            <div className="pt-6 border-t border-[#E5E7EB] grid grid-cols-1 sm:grid-cols-3 gap-6">
              {subLeads.map((item, index) => (
                <article
                  key={item.id}
                  className={`group flex flex-col ${
                    index > 0 ? 'sm:border-l sm:border-[#E5E7EB] sm:pl-6' : ''
                  }`}
                >
                  <a href={`/news/${encodeURIComponent(item.id)}`} onClick={(event) => { event.preventDefault(); onOpenArticle(item.id); }} > onOpenArticle(item.id)}
                    className="w-full text-left flex flex-col h-full"
                  >
                    <NewsImage article={item} aspectClass="aspect-[4/3]" className="w-full" />
                    <div className="mt-3 flex flex-col flex-1 space-y-1.5">
                      <span className="text-[12.5px] font-semibold text-[#C81E1E]">
                        {item.category}
                      </span>
                      <h3 className="font-editorial text-[17px] font-semibold leading-[1.35] text-[#111827] group-hover:text-[#C81E1E] transition-colors line-clamp-3">
                        {item.title}
                      </h3>
                      <span className="mt-auto pt-1 text-[12px] text-[#6B7280]">
                        {item.publishedLabel}
                      </span>
                    </div>
                  </a>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Latest / Most Read Tabs */}
        <aside className="lg:col-span-4 space-y-5" aria-label="সর্বশেষ ও জনপ্রিয় সংবাদ">
          <div className="flex border-b border-[#E5E7EB]" role="tablist" aria-label="সংবাদ তালিকা">
            <button
              type="button"
              role="tab"
              aria-selected={sidebarTab === 'latest'}
              onClick={() => setSidebarTab('latest')}
              className={`flex-1 py-2.5 text-[15px] font-semibold border-b-2 transition-colors whitespace-nowrap ${
                sidebarTab === 'latest'
                  ? 'border-[#C81E1E] text-[#C81E1E]'
                  : 'border-transparent text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              সর্বশেষ
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sidebarTab === 'trending'}
              onClick={() => setSidebarTab('trending')}
              className={`flex-1 py-2.5 text-[15px] font-semibold border-b-2 transition-colors whitespace-nowrap ${
                sidebarTab === 'trending'
                  ? 'border-[#C81E1E] text-[#C81E1E]'
                  : 'border-transparent text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              পঠিত
            </button>
          </div>

          <ol className="divide-y divide-[#E5E7EB]">
            {activeSidebarList.map((item, idx) => (
              <li key={item.id} className="py-4 first:pt-1 last:pb-0">
                <a href={`/news/${encodeURIComponent(item.id)}`} onClick={(event) => { event.preventDefault(); onOpenArticle(item.id); }} > onOpenArticle(item.id)}
                  className="group w-full text-left flex items-start gap-3.5"
                >
                  <span
                    className="font-editorial text-[24px] font-bold leading-none text-[#C81E1E]/80 w-6 shrink-0 pt-0.5 tabular-nums-bn"
                    aria-hidden="true"
                  >
                    {toBengaliDigits(idx + 1)}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <h3 className="font-editorial text-[16px] font-semibold leading-[1.35] text-[#111827] group-hover:text-[#C81E1E] transition-colors line-clamp-2">
                      {item.title}
                    </h3>
                    <div className="flex items-center gap-2 text-[12px] text-[#6B7280]">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {sidebarTab === 'trending'
                          ? formatViewCount(item.views)
                          : item.publishedLabel}
                      </span>
                    </div>
                  </div>
                  <div className="w-[84px] shrink-0">
                    <NewsImage article={item} aspectClass="aspect-[4/3]" compact />
                  </div>
                </a>
              </li>
            ))}
          </ol>

          {/* Editorial Video Spotlight inside Sidebar */}
          {videoArticles.length > 0 && (
            <div className="pt-6 border-t border-[#E5E7EB]">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-editorial text-[18px] font-bold text-[#111827]">
                  বিশেষ ভিডিও
                </h2>
                <button
                  type="button"
                  onClick={() => onSelectCategory('ভিডিও')}
                  className="text-xs font-semibold text-[#C81E1E] hover:underline"
                >
                  সব ভিডিও
                </button>
              </div>
              <a href={`/news/${encodeURIComponent(videoArticles[0].id)}`} onClick={(event) => { event.preventDefault(); onOpenArticle(videoArticles[0].id); }} > onOpenArticle(videoArticles[0].id)}
                className="group w-full text-left block bg-[#111827] text-white p-4 hover:bg-[#1F2937] transition-colors"
              >
                <div className="flex items-center gap-3 mb-2.5">
                  <span className="w-9 h-9 rounded-full bg-[#C81E1E] flex items-center justify-center shrink-0">
                    <Play className="w-4 h-4 fill-current ml-0.5 text-white" aria-hidden="true" />
                  </span>
                  <span className="text-xs text-[#D1D5DB]">
                    {videoArticles[0].location ?? 'ঢাকা'} · {formatReadTime(videoArticles[0].readTimeMinutes)}
                  </span>
                </div>
                <p className="font-editorial text-[16px] font-semibold leading-snug text-white group-hover:text-[#FCA5A5] transition-colors">
                  {videoArticles[0].title}
                </p>
              </a>
            </div>
          )}
        </aside>
      </section>
      </div>

      {/* MULTI-COLUMN PRIMARY CATEGORY BLOCKS (জাতীয়, রাজনীতি, অর্থনীতি, খেলা, বিনোদন, প্রযুক্তি) */}
      <section aria-label="বিভাগভিত্তিক সংবাদ" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 pt-4 border-t border-[#E5E7EB]">
        {featuredSections.map((category) => {
          const catArticles = getArticlesByCategory(articles, category);
          if (catArticles.length === 0) return null;
          const primary = catArticles[0];
          const rest = catArticles.slice(1, 3);

          return (
            <div key={category} className="flex flex-col">
              <SectionHeading
                title={category}
                onMore={() => onSelectCategory(category)}
              />
              <article className="group mb-4">
                <a href={`/news/${encodeURIComponent(primary.id)}`} onClick={(event) => { event.preventDefault(); onOpenArticle(primary.id); }} > onOpenArticle(primary.id)}
                  className="w-full text-left block"
                >
                  <NewsImage article={primary} aspectClass="aspect-[16/10]" className="w-full" />
                  <h3 className="mt-3 font-editorial text-[19px] font-bold leading-[1.32] text-[#111827] group-hover:text-[#C81E1E] transition-colors line-clamp-2">
                    {primary.title}
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-[#4B5563] line-clamp-2">
                    {primary.summary}
                  </p>
                  <div className="mt-2 text-[12px] text-[#6B7280] flex items-center gap-2">
                    <span>{primary.reporter}</span>
                    <span aria-hidden="true">·</span>
                    <span>{primary.publishedLabel}</span>
                  </div>
                </a>
              </article>

              {rest.length > 0 && (
                <ul className="divide-y divide-[#E5E7EB] border-t border-[#E5E7EB] mt-auto">
                  {rest.map((item) => (
                    <li key={item.id} className="py-3 last:pb-0">
                      <a href={`/news/${encodeURIComponent(item.id)}`} onClick={(event) => { event.preventDefault(); onOpenArticle(item.id); }} > onOpenArticle(item.id)}
                        className="group w-full text-left block"
                      >
                        <h4 className="font-editorial text-[15.5px] font-semibold leading-snug text-[#111827] group-hover:text-[#C81E1E] transition-colors line-clamp-2">
                          {item.title}
                        </h4>
                        <span className="mt-1 block text-[12px] text-[#6B7280]">
                          {item.publishedLabel}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </section>

      {/* SECONDARY EDITORIAL DESK: আন্তর্জাতিক, অপরাধ, সাহিত্য ও সংস্কৃতি, মতামত */}
      <section aria-label="বিশেষ বিভাগ" className="bg-[#F8F9FA] border-y border-[#E5E7EB] -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-[1280px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {deskRowCategories.map((category, idx) => {
              const catArticles = getArticlesByCategory(articles, category);
              if (catArticles.length === 0) return null;
              const top = catArticles[0];
              return (
                <div
                  key={category}
                  className={`flex flex-col ${
                    idx > 0 ? 'lg:border-l lg:border-[#E5E7EB] lg:pl-7' : ''
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-[#D1D5DB] pb-2 mb-4">
                    <h2 className="font-editorial text-[18px] font-bold text-[#111827]">
                      {category}
                    </h2>
                    <button
                      type="button"
                      onClick={() => onSelectCategory(category)}
                      className="text-xs font-semibold text-[#C81E1E] hover:underline whitespace-nowrap"
                    >
                      সবগুলো
                    </button>
                  </div>
                  <a href={`/news/${encodeURIComponent(top.id)}`} onClick={(event) => { event.preventDefault(); onOpenArticle(top.id); }} > onOpenArticle(top.id)}
                    className="group text-left flex flex-col flex-1"
                  >
                    <h3 className="font-editorial text-[17.5px] font-bold leading-[1.35] text-[#111827] group-hover:text-[#C81E1E] transition-colors">
                      {top.title}
                    </h3>
                    <p className="mt-2.5 text-[14px] leading-relaxed text-[#4B5563] line-clamp-3">
                      {top.summary}
                    </p>
                    <div className="mt-auto pt-4 flex items-center gap-2 text-[12px] text-[#6B7280]">
                      <span className="font-medium text-[#374151]">{top.reporter}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatReadTime(top.readTimeMinutes)}</span>
                    </div>
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
};
