import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Copy,
  PenSquare,
  Share2,
} from 'lucide-react';
import { Article, ArticleCategory } from '../types/news';
import { getRelatedArticles, getTrendingArticles } from '../utils/articles';
import { formatReadTime, formatViewCount, toBengaliDigits } from '../utils/bengali';
import { NewsImage } from './NewsImage';

interface ArticleDetailProps {
  article: Article;
  allArticles: Article[];
  isAdmin: boolean;
  onGoHome: () => void;
  onSelectCategory: (category: ArticleCategory) => void;
  onOpenArticle: (articleId: string) => void;
  onEditArticle: (articleId: string) => void;
}

export const ArticleDetail: React.FC<ArticleDetailProps> = ({
  article,
  allArticles,
  isAdmin,
  onGoHome,
  onSelectCategory,
  onOpenArticle,
  onEditArticle,
}) => {
  const [copied, setCopied] = useState(false);

  const related = getRelatedArticles(allArticles, article, 4);
  const mostRead = getTrendingArticles(allArticles, 5);

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/news/${encodeURIComponent(article.id)}`
      : `https://earth616.com/news/${article.id}`;

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(article.title);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
    }
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <nav aria-label="ব্রেডক্রাম্ব" className="flex items-center gap-1.5 text-[13.5px] text-[#6B7280]">
          <button type="button" onClick={onGoHome} className="hover:text-[#C81E1E]">
            প্রচ্ছদ
          </button>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <button
            type="button"
            onClick={() => onSelectCategory(article.category)}
            className="hover:text-[#C81E1E] font-medium"
          >
            {article.category}
          </button>
        </nav>

        <div className="flex items-center gap-4">
          {isAdmin && (
            <button
              type="button"
              onClick={() => onEditArticle(article.id)}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#4B5563] hover:text-[#C81E1E]"
            >
              <PenSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>সম্পাদনা করুন</span>
            </button>
          )}
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1 text-[13px] font-medium text-[#111827] hover:text-[#C81E1E]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>প্রচ্ছদে ফিরুন</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Main Article Column */}
        <article className="lg:col-span-8 lg:pr-8 lg:border-r lg:border-[#E5E7EB]">
          <header className="space-y-4 pb-6 border-b border-[#E5E7EB]">
            <button
              type="button"
              onClick={() => onSelectCategory(article.category)}
              className="text-[14px] font-bold text-[#C81E1E] hover:underline"
            >
              {article.category}
            </button>

            <h1 className="font-editorial text-[28px] sm:text-[36px] lg:text-[40px] font-bold leading-[1.22] text-[#111827]">
              {article.title}
            </h1>

            <p className="text-[17px] sm:text-[18.5px] leading-[1.6] text-[#374151]">
              {article.summary}
            </p>

            {/* Byline & Social Share Row */}
            <div className="pt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start gap-3 text-[13.5px]">
                {article.reporterImageUrl && (
                  <img
                    src={article.reporterImageUrl}
                    alt={article.reporter}
                    loading="lazy"
                    className="w-12 h-12 rounded-full object-cover border border-[#E5E7EB] shrink-0"
                  />
                )}
                <div className="space-y-0.5 min-w-0">
                  <p className="font-semibold text-[#111827]">{article.reporter}</p>
                  {article.reporterTitle && (
                    <p className="text-[12.5px] font-medium text-[#6B7280]">{article.reporterTitle}</p>
                  )}
                  <p className="text-[#6B7280] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  {article.location && (
                    <>
                      <span>{article.location}</span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span>প্রকাশ: {article.publishedLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatReadTime(article.readTimeMinutes)}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2" aria-label="সংবাদটি শেয়ার করুন">
                <span className="text-xs text-[#6B7280] mr-1 hidden sm:inline-flex items-center gap-1">
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  শেয়ার:
                </span>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="ফেসবুকে শেয়ার করুন"
                  className="px-3 py-1.5 text-xs font-semibold border border-[#D1D5DB] text-[#1877F2] hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2] transition-colors whitespace-nowrap"
                >
                  ফেসবুক
                </a>
                <a
                  href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="হোয়াটসঅ্যাপে শেয়ার করুন"
                  className="px-3 py-1.5 text-xs font-semibold border border-[#D1D5DB] text-[#166534] hover:bg-[#166534] hover:text-white hover:border-[#166534] transition-colors whitespace-nowrap"
                >
                  হোয়াটসঅ্যাপ
                </a>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  aria-label="লিঙ্ক কপি করুন"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-[#D1D5DB] text-[#111827] hover:bg-[#111827] hover:text-white hover:border-[#111827] transition-colors whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>কপি হয়েছে</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>লিঙ্ক কপি</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </header>

          {/* Featured Image & Caption */}
          <figure className="my-7">
            <NewsImage article={article} aspectClass="aspect-[16/9]" priority />
            {article.imageCaption && (
              <figcaption className="mt-2.5 text-[13px] text-[#6B7280] border-b border-[#F3F4F6] pb-2">
                {article.imageCaption}
              </figcaption>
            )}
          </figure>

          {/* Article Body Prose */}
          <div className="max-w-[70ch] space-y-5 text-[17.5px] sm:text-[18.5px] leading-[1.88] text-[#1F2937]">
            {article.content.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          {/* Bottom Share & Category Footer */}
          <div className="mt-10 pt-6 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-4 text-[13.5px]">
            <div className="flex items-center gap-2 text-[#6B7280]">
              <span>বিভাগ:</span>
              <button
                type="button"
                onClick={() => onSelectCategory(article.category)}
                className="font-semibold text-[#C81E1E] hover:underline"
              >
                {article.category}
              </button>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums-bn">{formatViewCount(article.views)}</span>
            </div>
            <button
              type="button"
              onClick={handleCopyLink}
              className="text-[#111827] hover:text-[#C81E1E] font-medium underline underline-offset-4"
            >
              {copied ? 'লিঙ্ক ক্লিপবোর্ডে কপি হয়েছে' : 'এই সংবাদটির লিঙ্ক কপি করুন'}
            </button>
          </div>
        </article>

        {/* Right Sidebar: আরও পড়ুন & পঠিত */}
        <aside className="lg:col-span-4 space-y-10" aria-label="সম্পর্কিত ও সর্বাধিক পঠিত সংবাদ">
          <section>
            <div className="border-b border-[#111827] pb-2 mb-4 relative">
              <h2 className="font-editorial text-[20px] font-bold text-[#111827]">
                আরও পড়ুন
              </h2>
              <span
                className="absolute -bottom-[1px] left-0 w-12 h-[3px] bg-[#C81E1E]"
                aria-hidden="true"
              />
            </div>
            <ul className="divide-y divide-[#E5E7EB]">
              {related.map((item) => (
                <li key={item.id} className="py-4 first:pt-1">
                  <a href={`/news/${encodeURIComponent(item.id)}`} onClick={(event) => { event.preventDefault(); onOpenArticle(item.id); }}  className="group w-full text-left flex items-start gap-3.5"
                  >
                    <div className="w-24 shrink-0">
                      <NewsImage article={item} aspectClass="aspect-[4/3]" compact />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <span className="text-[12px] font-semibold text-[#C81E1E]">
                        {item.category}
                      </span>
                      <h3 className="font-editorial text-[15.5px] font-semibold leading-snug text-[#111827] group-hover:text-[#C81E1E] transition-colors line-clamp-2">
                        {item.title}
                      </h3>
                      <span className="block text-[12px] text-[#6B7280]">
                        {item.publishedLabel}
                      </span>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <div className="border-b border-[#111827] pb-2 mb-4 relative">
              <h2 className="font-editorial text-[20px] font-bold text-[#111827]">
                সর্বাধিক পঠিত
              </h2>
              <span
                className="absolute -bottom-[1px] left-0 w-12 h-[3px] bg-[#C81E1E]"
                aria-hidden="true"
              />
            </div>
            <ol className="divide-y divide-[#E5E7EB]">
              {mostRead.map((item, idx) => (
                <li key={item.id} className="py-3.5 first:pt-1">
                  <a href={`/news/${encodeURIComponent(item.id)}`} onClick={(event) => { event.preventDefault(); onOpenArticle(item.id); }}  className="group w-full text-left flex items-start gap-3"
                  >
                    <span className="font-editorial text-[20px] font-bold text-[#C81E1E]/85 w-5 shrink-0 leading-none pt-0.5 tabular-nums-bn">
                      {toBengaliDigits(idx + 1)}
                    </span>
                    <h3 className="font-editorial text-[15.5px] font-medium leading-snug text-[#111827] group-hover:text-[#C81E1E] transition-colors">
                      {item.title}
                    </h3>
                  </a>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </main>
  );
};
