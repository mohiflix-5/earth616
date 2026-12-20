import React, { useMemo, useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import {
  AutoNewsItem,
  AutoNewsSettings,
  AutoNewsSourceId,
  AutoNewsSourceStatus,
} from '../types/news';
import { formatPublishedDateTime, toBengaliDigits } from '../utils/bengali';
import {
  filterAutoNewsItems,
  getSourceAccent,
  RSS_SOURCES,
  sanitizeExternalHttpUrl,
  sanitizeRssImageUrl,
} from '../utils/rss';

interface OthersChannelNewsViewProps {
  items: AutoNewsItem[];
  sources: AutoNewsSourceStatus[];
  settings: AutoNewsSettings;
  fetchedAt: string | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

function AutoNewsThumbnail({ item }: { item: AutoNewsItem }) {
  const [failed, setFailed] = useState(false);
  const safeImg = sanitizeRssImageUrl(item.imageUrl);
  const accent = getSourceAccent(item.sourceId);

  if (!safeImg || failed) {
    return (
      <div
        className="relative aspect-[16/10] w-full flex flex-col justify-between p-4 border-b border-[#E5E7EB] text-white overflow-hidden"
        style={{
          background: `linear-gradient(135deg, #111827 0%, ${accent} 100%)`,
        }}
      >
        <span className="text-[11.5px] font-semibold tracking-wide text-white/85">
          {item.sourceName}
        </span>
        <p className="font-editorial text-[16px] font-bold leading-snug line-clamp-3 text-white">
          {item.title}
        </p>
      </div>
    );
  }

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F3F4F6]">
      <img
        src={safeImg}
        alt={item.title}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
      />
    </div>
  );
}

export const OthersChannelNewsView: React.FC<OthersChannelNewsViewProps> = ({
  items,
  sources,
  settings,
  fetchedAt,
  loading,
  error,
  onRefresh,
}) => {
  const [activeChannel, setActiveChannel] = useState<AutoNewsSourceId | 'ALL'>('ALL');

  const enabledSourceList = useMemo(
    () => RSS_SOURCES.filter((s) => settings.enabledSources[s.id]),
    [settings.enabledSources]
  );

  // Reset channel filter if that channel was turned off in Newsroom
  const effectiveChannel: AutoNewsSourceId | 'ALL' =
    activeChannel === 'ALL' || settings.enabledSources[activeChannel]
      ? activeChannel
      : 'ALL';

  const visibleItems = useMemo(
    () => filterAutoNewsItems(items, settings.enabledSources, effectiveChannel),
    [items, settings.enabledSources, effectiveChannel]
  );

  const countBySource = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of sources) {
      map[s.id] = s.count;
    }
    return map;
  }, [sources]);

  return (
    <section aria-label="Others Channel News" className="space-y-6">
      {/* Editorial Filter & Refresh Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E5E7EB] pb-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="চ্যানেল ফিল্টার">
          <button
            type="button"
            onClick={() => setActiveChannel('ALL')}
            className={`px-3.5 py-1.5 text-[13.5px] font-semibold border transition-colors whitespace-nowrap ${
              effectiveChannel === 'ALL'
                ? 'bg-[#111827] text-white border-[#111827]'
                : 'bg-white text-[#374151] border-[#D1D5DB] hover:border-[#111827]'
            }`}
          >
            সব চ্যানেল
          </button>
          {enabledSourceList.map((src) => {
            const count = countBySource[src.id];
            const isSelected = effectiveChannel === src.id;
            return (
              <button
                key={src.id}
                type="button"
                onClick={() => setActiveChannel(src.id)}
                className={`px-3.5 py-1.5 text-[13.5px] font-medium border transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#C81E1E] text-white border-[#C81E1E] font-semibold'
                    : 'bg-white text-[#374151] border-[#D1D5DB] hover:border-[#C81E1E] hover:text-[#C81E1E]'
                }`}
              >
                {src.name}
                {typeof count === 'number' && count > 0 && (
                  <span className="ml-1.5 opacity-80 tabular-nums-bn">
                    ({toBengaliDigits(count)})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-[12.5px] text-[#6B7280] shrink-0">
          {fetchedAt && (
            <span className="tabular-nums-bn">
              সর্বশেষ হালনাগাদ: {formatPublishedDateTime(fetchedAt)}
            </span>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold text-[#111827] border border-[#D1D5DB] bg-white hover:border-[#111827] disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>রিফ্রেশ</span>
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && visibleItems.length === 0 && (
        <div
          aria-live="polite"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
        >
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="border border-[#E5E7EB] bg-white animate-pulse">
              <div className="aspect-[16/10] bg-[#E5E7EB]" />
              <div className="p-4 space-y-3">
                <div className="h-3.5 w-28 bg-[#E5E7EB]" />
                <div className="h-5 w-full bg-[#E5E7EB]" />
                <div className="h-5 w-4/5 bg-[#E5E7EB]" />
                <div className="h-3.5 w-full bg-[#F3F4F6]" />
                <div className="h-9 w-36 bg-[#E5E7EB] mt-3" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && visibleItems.length === 0 && (
        <div className="border border-[#E5E7EB] bg-[#F8F9FA] p-10 text-center space-y-3">
          <p className="font-editorial text-[19px] font-bold text-[#111827]">
            অন্যান্য চ্যানেলের সংবাদ এখন লোড করা যাচ্ছে না
          </p>
          <p className="text-[14px] text-[#6B7280]">{error}</p>
          <button
            type="button"
            onClick={onRefresh}
            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-[#C81E1E] text-white text-sm font-semibold hover:bg-[#9B1C1C] transition-colors"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>আবার চেষ্টা করুন</span>
          </button>
        </div>
      )}

      {/* Empty State (e.g., all channels turned off in Newsroom) */}
      {!loading && !error && visibleItems.length === 0 && (
        <div className="border border-[#E5E7EB] bg-[#F8F9FA] p-10 text-center space-y-2">
          <p className="font-editorial text-[19px] font-bold text-[#111827]">
            কোনো সংবাদ চ্যানেল সক্রিয় নেই
          </p>
          <p className="text-[14px] text-[#6B7280]">
            নিউজরুমের অটো নিউজ ফিড বিভাগ থেকে অন্তত একটি চ্যানেল চালু করুন।
          </p>
        </div>
      )}

      {/* RSS News Cards Grid */}
      {visibleItems.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {visibleItems.map((item) => {
            const safeLink = sanitizeExternalHttpUrl(item.link);
            const accent = getSourceAccent(item.sourceId);

            return (
              <article
                key={item.id}
                className="group border border-[#E5E7EB] bg-white flex flex-col hover:border-[#9CA3AF] transition-colors"
              >
                <AutoNewsThumbnail item={item} />

                <div className="p-4 sm:p-5 flex flex-col flex-1 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                    <span
                      className="font-bold tracking-tight"
                      style={{ color: accent }}
                    >
                      সূত্র: {item.sourceName}
                    </span>
                    <span className="text-[#6B7280] tabular-nums-bn">
                      {item.publishedLabel}
                    </span>
                  </div>

                  <h3 className="font-editorial text-[18.5px] font-bold leading-[1.35] text-[#111827] group-hover:text-[#C81E1E] transition-colors line-clamp-3">
                    {item.title}
                  </h3>

                  {item.summary && (
                    <p className="text-[14px] leading-[1.65] text-[#4B5563] line-clamp-3">
                      {item.summary}
                    </p>
                  )}

                  <div className="mt-auto pt-4">
                    {safeLink && (
                      <a
                        href={safeLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13.5px] font-semibold border border-[#111827] text-[#111827] hover:bg-[#C81E1E] hover:border-[#C81E1E] hover:text-white transition-colors"
                      >
                        <span>মূল সংবাদ পড়ুন</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
