import React from 'react';
import { ExternalLink, RefreshCw, Rss } from 'lucide-react';
import {
  AutoNewsItem,
  AutoNewsSettings,
  AutoNewsSourceId,
  AutoNewsSourceStatus,
} from '../types/news';
import { formatPublishedDateTime, toBengaliDigits } from '../utils/bengali';
import { getSourceAccent, RSS_SOURCES, sanitizeExternalHttpUrl } from '../utils/rss';

interface AutoNewsSectionProps {
  settings: AutoNewsSettings;
  items: AutoNewsItem[];
  sources: AutoNewsSourceStatus[];
  fetchedAt: string | null;
  loading: boolean;
  error: string | null;
  onChangeSettings: (next: AutoNewsSettings) => void;
  onRefresh: () => void;
}

export const AutoNewsSection: React.FC<AutoNewsSectionProps> = ({
  settings,
  items,
  sources,
  fetchedAt,
  loading,
  error,
  onChangeSettings,
  onRefresh,
}) => {
  const statusMap = new Map<AutoNewsSourceId, AutoNewsSourceStatus>();
  for (const s of sources) {
    statusMap.set(s.id, s);
  }

  const handleToggleMaster = () => {
    onChangeSettings({
      ...settings,
      enabled: !settings.enabled,
    });
  };

  const handleToggleSource = (sourceId: AutoNewsSourceId) => {
    onChangeSettings({
      ...settings,
      enabledSources: {
        ...settings.enabledSources,
        [sourceId]: !settings.enabledSources[sourceId],
      },
    });
  };

  const enabledCount = RSS_SOURCES.filter((s) => settings.enabledSources[s.id]).length;

  return (
    <section
      aria-labelledby="auto-news-heading"
      className="space-y-6"
    >
      {/* Master ON/OFF Control Panel */}
      <div className="border border-[#E5E7EB] bg-white">
        <div className="px-5 sm:px-7 py-5 border-b border-[#E5E7EB] bg-[#F8F9FA] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Rss className="w-5 h-5 text-[#C81E1E] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="auto-news-heading"
                className="font-editorial text-[22px] font-bold text-[#111827]"
              >
                অটো নিউজ ফিড
              </h2>
              <p className="text-[14px] text-[#4B5563] mt-0.5">
                অন্যান্য সংবাদ চ্যানেলের RSS ফিড নিয়ন্ত্রণ করুন। নিজস্ব প্রকাশিত সংবাদের সঙ্গে
                এগুলো কখনোই মিশ্রিত হয় না।
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#111827] bg-white border border-[#D1D5DB] hover:border-[#111827] disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            <RefreshCw
              className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>এখনই রিফ্রেশ করুন</span>
          </button>
        </div>

        <div className="p-5 sm:p-7 space-y-6">
          {/* Master Toggle Switch */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 border border-[#D1D5DB] bg-[#F8F9FA]">
            <div className="space-y-1">
              <label
                htmlFor="auto-news-master-toggle"
                className="block font-editorial text-[17.5px] font-bold text-[#111827] cursor-pointer"
              >
                সাইটে অটো নিউজ (অন্যান্য চ্যানেলের সংবাদ) প্রদর্শন করুন
              </label>
              <p className="text-[13.5px] text-[#4B5563] leading-relaxed">
                {settings.enabled
                  ? 'বর্তমানে চালু আছে: প্রচ্ছদে “Earth616 News” এবং “Others Channel News” নামের দুটি আলাদা ট্যাব দেখা যাচ্ছে।'
                  : 'বর্তমানে বন্ধ আছে: মূল ওয়েবসাইট থেকে “Others Channel News” ট্যাব ও সকল অটো নিউজ সম্পূর্ণভাবে লুকানো রয়েছে।'}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span
                className={`text-xs font-bold tracking-wide ${
                  settings.enabled ? 'text-[#C81E1E]' : 'text-[#6B7280]'
                }`}
              >
                {settings.enabled ? 'চালু (ON)' : 'বন্ধ (OFF)'}
              </span>
              <button
                id="auto-news-master-toggle"
                type="button"
                role="switch"
                aria-checked={settings.enabled}
                onClick={handleToggleMaster}
                className={`relative inline-flex h-7 w-[52px] shrink-0 cursor-pointer items-center border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E1E] ${
                  settings.enabled
                    ? 'bg-[#C81E1E] border-[#C81E1E]'
                    : 'bg-[#D1D5DB] border-[#9CA3AF]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-5 w-5 bg-white shadow transition-transform ${
                    settings.enabled ? 'translate-x-[26px]' : 'translate-x-[4px]'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Per-Channel RSS Source Controls */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-editorial text-[16.5px] font-bold text-[#111827]">
                সংযুক্ত সংবাদ চ্যানেলসমূহ ({toBengaliDigits(enabledCount)}/{toBengaliDigits(RSS_SOURCES.length)})
              </h3>
              {fetchedAt && (
                <span className="text-xs text-[#6B7280] tabular-nums-bn">
                  সর্বশেষ আপডেট: {formatPublishedDateTime(fetchedAt)}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {RSS_SOURCES.map((source) => {
                const isOn = settings.enabledSources[source.id];
                const stat = statusMap.get(source.id);
                return (
                  <label
                    key={source.id}
                    className={`flex items-start justify-between gap-3 p-4 border cursor-pointer transition-colors ${
                      isOn
                        ? 'border-[#111827] bg-white'
                        : 'border-[#E5E7EB] bg-[#F8F9FA] opacity-75'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <span
                        className="block font-editorial text-[16px] font-bold leading-tight"
                        style={{ color: isOn ? source.accentHex : '#4B5563' }}
                      >
                        {source.name}
                      </span>
                      <span className="block text-xs text-[#6B7280] tabular-nums-bn">
                        {stat
                          ? stat.ok
                            ? `${toBengaliDigits(stat.count)}টি সংবাদ পাওয়া গেছে`
                            : 'ফিড এই মুহূর্তে অনুপলব্ধ'
                          : loading
                            ? 'লোড হচ্ছে...'
                            : 'রিফ্রেশ করুন'}
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={isOn}
                      onChange={() => handleToggleSource(source.id)}
                      className="w-4 h-4 mt-1 accent-[#C81E1E] shrink-0"
                    />
                  </label>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="text-sm text-[#C81E1E]" role="alert">
              {error}
            </p>
          )}
        </div>
      </div>

      {/* Latest Fetched RSS Preview inside Newsroom */}
      <div className="border border-[#E5E7EB] bg-white">
        <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between gap-3">
          <h3 className="font-editorial text-[18px] font-bold text-[#111827]">
            সংগৃহীত সর্বশেষ সংবাদ ({toBengaliDigits(items.length)})
          </h3>
          <span className="text-xs text-[#6B7280]">
            মূল ওয়েবসাইটে কেবল “Others Channel News” ট্যাবে দেখানো হয়
          </span>
        </div>

        {items.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#6B7280]">
            {loading
              ? 'অন্যান্য চ্যানেল থেকে সর্বশেষ সংবাদ সংগ্রহ করা হচ্ছে...'
              : 'কোনো সংবাদ এখনো লোড হয়নি। “এখনই রিফ্রেশ করুন” বোতামে ক্লিক করুন।'}
          </div>
        ) : (
          <ul className="divide-y divide-[#E5E7EB] max-h-[460px] overflow-y-auto">
            {items.slice(0, 12).map((item) => {
              const safeLink = sanitizeExternalHttpUrl(item.link);
              return (
                <li
                  key={item.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8F9FA]"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
                      <span
                        className="font-bold"
                        style={{ color: getSourceAccent(item.sourceId) }}
                      >
                        সূত্র: {item.sourceName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums-bn">{item.publishedLabel}</span>
                    </div>
                    <p className="font-editorial text-[15.5px] font-semibold text-[#111827] leading-snug">
                      {item.title}
                    </p>
                  </div>
                  {safeLink && (
                    <a
                      href={safeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-[#D1D5DB] text-[#111827] hover:border-[#C81E1E] hover:text-[#C81E1E] bg-white shrink-0 whitespace-nowrap"
                    >
                      <span>মূল সংবাদ পড়ুন</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
};
