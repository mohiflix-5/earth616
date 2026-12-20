import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Article, ARTICLE_CATEGORIES } from '../types/news';
import { searchArticles } from '../utils/articles';
import { toBengaliDigits } from '../utils/bengali';
import { NewsImage } from './NewsImage';

interface SearchModalProps {
  open: boolean;
  articles: Article[];
  onClose: () => void;
  onOpenArticle: (articleId: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  articles,
  onClose,
  onOpenArticle,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = useMemo(() => searchArticles(articles, query), [articles, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="সংবাদ অনুসন্ধান"
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-3xl bg-white shadow-2xl border border-[#E5E7EB] flex flex-col max-h-[82vh] overflow-hidden">
        {/* Search Header */}
        <div className="p-4 sm:p-5 border-b border-[#E5E7EB]">
          <div className="flex items-center gap-3">
            <Search className="w-5 h-5 text-[#C81E1E] shrink-0" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="শিরোনাম, বিষয়, বিভাগ বা প্রতিবেদকের নাম লিখুন..."
              aria-label="সংবাদ খুঁজুন"
              className="flex-1 text-[16px] sm:text-[17px] text-[#111827] placeholder:text-[#9CA3AF] bg-transparent outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-xs font-medium text-[#6B7280] hover:text-[#111827] px-2 py-1"
              >
                মুছুন
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="অনুসন্ধান বন্ধ করুন"
              className="w-9 h-9 inline-flex items-center justify-center text-[#4B5563] hover:text-[#111827] hover:bg-[#F3F4F6] shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-xs text-[#6B7280] whitespace-nowrap shrink-0">
              দ্রুত খুঁজুন:
            </span>
            {ARTICLE_CATEGORIES.slice(0, 6).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setQuery(cat)}
                className="text-xs font-medium text-[#374151] hover:text-[#C81E1E] bg-[#F3F4F6] hover:bg-[#FEE2E2]/60 px-2.5 py-1 transition-colors whitespace-nowrap shrink-0"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        <div className="overflow-y-auto p-4 sm:p-5 flex-1">
          <p className="text-xs text-[#6B7280] mb-4 tabular-nums-bn">
            {query.trim()
              ? `"${query.trim()}" দিয়ে ${toBengaliDigits(results.length)}টি সংবাদ পাওয়া গেছে`
              : `সাম্প্রতিক ${toBengaliDigits(results.length)}টি সংবাদ`}
          </p>

          {results.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="font-editorial text-lg font-semibold text-[#111827]">
                কোনো সংবাদ পাওয়া যায়নি
              </p>
              <p className="text-sm text-[#6B7280]">
                অন্য কোনো শব্দ বা বিভাগের নাম দিয়ে আবার অনুসন্ধান করে দেখুন।
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#E5E7EB]">
              {results.slice(0, 12).map((article) => (
                <li key={article.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenArticle(article.id);
                      onClose();
                    }}
                    className="group w-full text-left py-3.5 flex items-start gap-4 hover:bg-[#F8F9FA] px-2 -mx-2 transition-colors"
                  >
                    <div className="w-24 sm:w-28 shrink-0">
                      <NewsImage article={article} aspectClass="aspect-[4/3]" compact />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                        <span className="font-semibold text-[#C81E1E]">{article.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.publishedLabel}</span>
                      </div>
                      <h4 className="font-editorial text-[16px] font-semibold leading-snug text-[#111827] group-hover:text-[#C81E1E] transition-colors line-clamp-2">
                        {article.title}
                      </h4>
                      <p className="text-[13.5px] text-[#4B5563] line-clamp-1 hidden sm:block">
                        {article.summary}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
