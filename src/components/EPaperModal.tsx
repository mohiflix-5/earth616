import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Article } from '../types/news';
import { sortByNewest } from '../utils/articles';
import { formatHeaderDateLine } from '../utils/bengali';
import { BrandLogo } from './BrandLogo';
import { NewsImage } from './NewsImage';

interface EPaperModalProps {
  open: boolean;
  articles: Article[];
  onClose: () => void;
  onOpenArticle: (articleId: string) => void;
}

const EDITIONS = [
  { id: 1, label: 'পৃষ্ঠা ১ · প্রথম পাতা' },
  { id: 2, label: 'পৃষ্ঠা ২ · অর্থনীতি ও বিশ্ব' },
  { id: 3, label: 'পৃষ্ঠা ৩ · খেলা ও সংস্কৃতি' },
] as const;

export const EPaperModal: React.FC<EPaperModalProps> = ({
  open,
  articles,
  onClose,
  onOpenArticle,
}) => {
  const [page, setPage] = useState<number>(1);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const sorted = sortByNewest(articles);
  const pageArticles =
    page === 1
      ? sorted
      : page === 2
        ? sorted.filter((a) =>
            ['অর্থনীতি', 'আন্তর্জাতিক', 'প্রযুক্তি', 'রাজনীতি'].includes(a.category)
          )
        : sorted.filter((a) =>
            ['খেলা', 'বিনোদন', 'সাহিত্য ও সংস্কৃতি', 'মতামত'].includes(a.category)
          );

  const lead =
    (page === 1
      ? pageArticles.find((a) => a.isLead && a.imageUrl.trim()) ??
        pageArticles.find((a) => a.imageUrl.trim())
      : pageArticles.find((a) => a.imageUrl.trim())) ??
    pageArticles[0] ??
    sorted[0];
  const columns = pageArticles.filter((a) => a.id !== lead?.id).slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Earth616 ই-পেপার সংস্করণ"
    >
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-5xl bg-[#FAF9F6] border border-[#D1D5DB] shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="bg-white border-b border-[#E5E7EB] px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-[#111827]">ই-পেপার সংস্করণ</span>
            <span className="text-[#9CA3AF] hidden sm:inline" aria-hidden="true">
              |
            </span>
            <span className="text-xs text-[#6B7280] hidden sm:inline">
              {formatHeaderDateLine(new Date())}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ই-পেপার বন্ধ করুন"
            className="w-9 h-9 inline-flex items-center justify-center text-[#111827] hover:bg-[#F3F4F6]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Page Selector */}
        <div className="bg-[#F3F4F6] border-b border-[#E5E7EB] px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {EDITIONS.map((ed) => (
            <button
              key={ed.id}
              type="button"
              onClick={() => setPage(ed.id)}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                page === ed.id
                  ? 'bg-[#111827] text-white'
                  : 'bg-white text-[#374151] border border-[#D1D5DB] hover:border-[#111827]'
              }`}
            >
              {ed.label}
            </button>
          ))}
        </div>

        {/* Broadsheet Paper Canvas */}
        <div className="overflow-y-auto p-5 sm:p-8 flex-1">
          <div className="bg-white border border-[#D6D3D1] p-5 sm:p-8 max-w-4xl mx-auto shadow-sm">
            {/* Broadsheet Masthead */}
            <div className="border-b-2 border-[#111827] pb-4 mb-6 text-center space-y-1">
              <div className="flex items-center justify-between text-[11px] text-[#6B7280] border-b border-[#E5E7EB] pb-2 mb-3">
                <span>ঢাকা সংস্করণ</span>
                <span>বর্ষ ১২ · সংখ্যা ৩৪৮</span>
                <span>মূল্য ১২ টাকা</span>
              </div>
              <BrandLogo size="lg" />
              <p className="text-xs text-[#4B5563] pt-1">
                {formatHeaderDateLine(new Date())}
              </p>
            </div>

            {lead && (
              <div className="space-y-6">
                <button
                  type="button"
                  onClick={() => {
                    onOpenArticle(lead.id);
                    onClose();
                  }}
                  className="group w-full text-left grid grid-cols-1 md:grid-cols-12 gap-5 pb-6 border-b border-[#D6D3D1]"
                >
                  <div className="md:col-span-6 space-y-2.5">
                    <span className="text-xs font-bold text-[#C81E1E]">{lead.category}</span>
                    <h2 className="font-editorial text-[24px] sm:text-[28px] font-bold leading-tight text-[#111827] group-hover:text-[#C81E1E] transition-colors">
                      {lead.title}
                    </h2>
                    <p className="text-[14.5px] leading-relaxed text-[#374151]">
                      {lead.summary}
                    </p>
                    <p className="text-xs text-[#6B7280]">{lead.reporter}</p>
                  </div>
                  <div className="md:col-span-6">
                    <NewsImage article={lead} aspectClass="aspect-[16/10]" hideTitleOverlay />
                  </div>
                </button>

                {columns.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {columns.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onOpenArticle(item.id);
                          onClose();
                        }}
                        className={`group text-left flex flex-col space-y-2 ${
                          idx > 0 ? 'md:border-l md:border-[#E5E7EB] md:pl-5' : ''
                        }`}
                      >
                        <span className="text-[11.5px] font-bold text-[#C81E1E]">
                          {item.category}
                        </span>
                        <h3 className="font-editorial text-[17px] font-bold leading-snug text-[#111827] group-hover:text-[#C81E1E] transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-[13.5px] leading-relaxed text-[#4B5563] line-clamp-4">
                          {item.summary}
                        </p>
                        <span className="mt-auto pt-2 text-[11.5px] text-[#6B7280]">
                          {item.reporter} · {item.publishedLabel}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
