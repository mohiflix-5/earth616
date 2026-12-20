import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Article, ArticleCategory } from '../types/news';
import { getArticlesByCategory } from '../utils/articles';
import { formatReadTime, toBengaliDigits } from '../utils/bengali';
import { NewsImage } from './NewsImage';

interface CategoryPageProps {
  category: ArticleCategory;
  articles: Article[];
  isAdmin: boolean;
  onGoHome: () => void;
  onOpenArticle: (articleId: string) => void;
  onOpenNewsroom: () => void;
}

export const CategoryPage: React.FC<CategoryPageProps> = ({
  category,
  articles,
  isAdmin,
  onGoHome,
  onOpenArticle,
  onOpenNewsroom,
}) => {
  const categoryArticles = getArticlesByCategory(articles, category);
  const lead = categoryArticles[0];
  const rest = categoryArticles.slice(1);

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav aria-label="ব্রেডক্রাম্ব" className="flex items-center gap-1.5 text-[13px] text-[#6B7280] mb-4">
        <button type="button" onClick={onGoHome} className="hover:text-[#C81E1E]">
          প্রচ্ছদ
        </button>
        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="font-semibold text-[#111827]">{category}</span>
      </nav>

      {/* Section Header */}
      <header className="border-b-2 border-[#111827] pb-3 mb-8 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="font-editorial text-[30px] sm:text-[36px] font-bold text-[#111827]">
          {category}
        </h1>
        <span className="text-[13.5px] text-[#6B7280] tabular-nums-bn">
          মোট {toBengaliDigits(categoryArticles.length)}টি সংবাদ
        </span>
      </header>

      {!lead ? (
        <div className="bg-[#F8F9FA] border border-[#E5E7EB] p-10 text-center space-y-3">
          <h2 className="font-editorial text-xl font-semibold text-[#111827]">
            এই বিভাগে এখনো কোনো সংবাদ প্রকাশিত হয়নি
          </h2>
          <p className="text-sm text-[#6B7280]">
            {isAdmin
              ? 'নিউজরুম প্যানেল থেকে নতুন সংবাদ যুক্ত করে এই বিভাগটি সমৃদ্ধ করুন।'
              : 'শীঘ্রই এই বিভাগে নতুন সংবাদ প্রকাশিত হবে।'}
          </p>
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenNewsroom}
              className="mt-2 inline-flex px-5 py-2.5 bg-[#C81E1E] text-white text-sm font-semibold hover:bg-[#9B1C1C] transition-colors"
            >
              নিউজরুমে যান
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-10">
          {/* Category Lead */}
          <article className="group grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch pb-8 border-b border-[#E5E7EB]">
            <div className="lg:col-span-7">
              <a href={`/news/${encodeURIComponent(lead.id)}`} onClick={(event) => { event.preventDefault(); onOpenArticle(lead.id); }} > onOpenArticle(lead.id)}
                className="w-full block h-full"
              >
                <NewsImage article={lead} aspectClass="aspect-[16/10]" priority className="h-full" />
              </a>
            </div>
            <div className="lg:col-span-5 flex flex-col justify-center space-y-3">
              <div className="flex items-center gap-2 text-[13px] text-[#6B7280]">
                <span className="font-semibold text-[#C81E1E]">{lead.category}</span>
                <span aria-hidden="true">·</span>
                <span>{lead.publishedLabel}</span>
              </div>
              <a href={`/news/${encodeURIComponent(lead.id)}`} onClick={(event) => { event.preventDefault(); onOpenArticle(lead.id); }} > onOpenArticle(lead.id)}
                className="text-left block"
              >
                <h2 className="font-editorial text-[26px] sm:text-[30px] font-bold leading-[1.25] text-[#111827] group-hover:text-[#C81E1E] transition-colors">
                  {lead.title}
                </h2>
              </a>
              <p className="text-[16px] leading-[1.7] text-[#374151]">{lead.summary}</p>
              <div className="pt-2 flex items-center gap-2 text-[13px] text-[#6B7280]">
                <span className="font-medium text-[#111827]">{lead.reporter}</span>
                <span aria-hidden="true">·</span>
                <span>{formatReadTime(lead.readTimeMinutes)}</span>
              </div>
            </div>
          </article>

          {/* Remaining Articles */}
          {rest.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {rest.map((item) => (
                <article key={item.id} className="group flex flex-col">
                  <a href={`/news/${encodeURIComponent(item.id)}`} onClick={(event) => { event.preventDefault(); onOpenArticle(item.id); }} > onOpenArticle(item.id)}
                    className="w-full text-left flex flex-col h-full"
                  >
                    <NewsImage article={item} aspectClass="aspect-[16/10]" />
                    <h3 className="mt-3 font-editorial text-[19px] font-bold leading-[1.35] text-[#111827] group-hover:text-[#C81E1E] transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-[#4B5563] line-clamp-2">
                      {item.summary}
                    </p>
                    <div className="mt-auto pt-3 flex items-center gap-2 text-[12.5px] text-[#6B7280]">
                      <span>{item.reporter}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.publishedLabel}</span>
                    </div>
                  </a>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
};
