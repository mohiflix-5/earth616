import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  LogOut,
  PenSquare,
  Plus,
  Rss,
  Search,
  Settings,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  Article,
  ARTICLE_CATEGORIES,
  ArticleCategory,
  ArticleFormInput,
  AutoNewsItem,
  AutoNewsSettings,
  AutoNewsSourceStatus,
  SiteSettings,
} from '../types/news';
import { isSafeImageUrl, sortByNewest, validateArticleInput } from '../utils/articles';
import { toBengaliDigits } from '../utils/bengali';
import { compressImageFileToDataUrl, compressReporterPhotoFileToDataUrl } from '../utils/imageCompression';
import { AutoNewsSection } from './AutoNewsSection';
import { BrandLogo } from './BrandLogo';
import { SiteSettingsSection } from './SiteSettingsSection';

interface NewsroomPanelProps {
  articles: Article[];
  siteSettings: SiteSettings;
  autoNewsSettings: AutoNewsSettings;
  autoNewsItems: AutoNewsItem[];
  autoNewsSources: AutoNewsSourceStatus[];
  autoNewsFetchedAt: string | null;
  autoNewsLoading: boolean;
  autoNewsError: string | null;
  initialEditingId?: string;
  adminEmail?: string;
  syncNotice?: string | null;
  onGoHome: () => void;
  onLogout: () => void;
  onOpenArticle: (articleId: string) => void;
  onCreateArticle: (input: ArticleFormInput) => void | Promise<void>;
  onUpdateArticle: (articleId: string, input: ArticleFormInput) => void | Promise<void>;
  onDeleteArticle: (articleId: string) => void | Promise<void>;
  onSaveSiteSettings: (nextSettings: SiteSettings) => void | Promise<void>;
  onChangeAutoNewsSettings: (nextSettings: AutoNewsSettings) => void;
  onRefreshAutoNews: () => void;
}

const EMPTY_FORM: ArticleFormInput = {
  title: '',
  category: 'জাতীয়',
  summary: '',
  contentText: '',
  imageUrl: '',
  imageCaption: '',
  reporter: 'নিজস্ব প্রতিবেদক',
  reporterTitle: '',
  reporterImageUrl: '',
  location: 'ঢাকা',
  isBreaking: false,
  isLead: false,
};

export const NewsroomPanel: React.FC<NewsroomPanelProps> = ({
  articles,
  siteSettings,
  autoNewsSettings,
  autoNewsItems,
  autoNewsSources,
  autoNewsFetchedAt,
  autoNewsLoading,
  autoNewsError,
  initialEditingId,
  adminEmail,
  syncNotice,
  onGoHome,
  onLogout,
  onOpenArticle,
  onCreateArticle,
  onUpdateArticle,
  onDeleteArticle,
  onSaveSiteSettings,
  onChangeAutoNewsSettings,
  onRefreshAutoNews,
}) => {
  const [activeTab, setActiveTab] = useState<'articles' | 'autonews' | 'settings'>('articles');
  const [editingId, setEditingId] = useState<string | null>(initialEditingId ?? null);
  const [form, setForm] = useState<ArticleFormInput>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof ArticleFormInput, string>>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [filterCategory, setFilterCategory] = useState<ArticleCategory | 'ALL'>('ALL');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [reporterPhotoFileName, setReporterPhotoFileName] = useState<string | null>(null);
  const [reporterPhotoUploadError, setReporterPhotoUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const reporterPhotoFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!initialEditingId) return;
    const found = articles.find((a) => a.id === initialEditingId);
    if (found) {
      setActiveTab('articles');
      loadArticleIntoForm(found);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialEditingId]);

  const loadArticleIntoForm = (article: Article) => {
    setEditingId(article.id);
    setForm({
      title: article.title,
      category: article.category,
      summary: article.summary,
      contentText: article.content.join('\n\n'),
      imageUrl: article.imageUrl,
      imageCaption: article.imageCaption,
      reporter: article.reporter,
      reporterTitle: article.reporterTitle ?? '',
      reporterImageUrl: article.reporterImageUrl ?? '',
      location: article.location ?? 'ঢাকা',
      isBreaking: article.isBreaking,
      isLead: Boolean(article.isLead),
    });
    setErrors({});
    setUploadError(null);
    setUploadedFileName(null);
    setPreviewFailed(false);
    setReporterPhotoFileName(null);
    setReporterPhotoUploadError(null);
    setStatusMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (reporterPhotoFileInputRef.current) reporterPhotoFileInputRef.current.value = '';
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setUploadError(null);
    setUploadedFileName(null);
    setPreviewFailed(false);
    setReporterPhotoFileName(null);
    setReporterPhotoUploadError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (reporterPhotoFileInputRef.current) reporterPhotoFileInputRef.current.value = '';
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('অনুগ্রহ করে একটি সঠিক ছবির ফাইল (JPG, PNG, WebP বা GIF) নির্বাচন করুন।');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const maxBytes = 6 * 1024 * 1024;
    if (file.size > maxBytes) {
      setUploadError('ছবির আকার সর্বোচ্চ ৬ মেগাবাইটের মধ্যে হতে হবে।');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setUploadError(null);
    setPreviewFailed(false);
    try {
      const compressedDataUrl = await compressImageFileToDataUrl(file);
      setForm((prev) => ({ ...prev, imageUrl: compressedDataUrl }));
      setUploadedFileName(file.name);
      setErrors((prev) => ({ ...prev, imageUrl: undefined }));
    } catch {
      setUploadError('ছবিটি পড়া সম্ভব হয়নি। অন্য একটি ছবি নির্বাচন করে চেষ্টা করুন।');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleReporterPhotoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setReporterPhotoUploadError('প্রতিবেদকের একটি সঠিক ছবি নির্বাচন করুন।');
      if (reporterPhotoFileInputRef.current) reporterPhotoFileInputRef.current.value = '';
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setReporterPhotoUploadError('প্রতিবেদকের ছবির আকার সর্বোচ্চ ৬ মেগাবাইট হতে হবে।');
      if (reporterPhotoFileInputRef.current) reporterPhotoFileInputRef.current.value = '';
      return;
    }
    setReporterPhotoUploadError(null);
    try {
      const compressedPhoto = await compressReporterPhotoFileToDataUrl(file);
      setForm((prev) => ({ ...prev, reporterImageUrl: compressedPhoto }));
      setErrors((prev) => ({ ...prev, reporterImageUrl: undefined }));
      setReporterPhotoFileName(file.name);
    } catch {
      setReporterPhotoUploadError('প্রতিবেদকের ছবিটি প্রসেস করা যায়নি। অন্য ছবি দিয়ে চেষ্টা করুন।');
      if (reporterPhotoFileInputRef.current) reporterPhotoFileInputRef.current.value = '';
    }
  };

  const handleClearReporterPhoto = () => {
    setForm((prev) => ({ ...prev, reporterImageUrl: '' }));
    setReporterPhotoFileName(null);
    setReporterPhotoUploadError(null);
    setErrors((prev) => ({ ...prev, reporterImageUrl: undefined }));
    if (reporterPhotoFileInputRef.current) reporterPhotoFileInputRef.current.value = '';
  };

  const handleClearImage = () => {
    setForm((prev) => ({ ...prev, imageUrl: '' }));
    setUploadedFileName(null);
    setUploadError(null);
    setPreviewFailed(false);
    setErrors((prev) => ({ ...prev, imageUrl: undefined }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    const validation = validateArticleInput(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      setStatusMessage(null);
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);
    try {
      if (editingId) {
        await onUpdateArticle(editingId, form);
        setStatusMessage('সংবাদটি সফলভাবে হালনাগাদ করা হয়েছে।');
      } else {
        await onCreateArticle(form);
        setStatusMessage('নতুন সংবাদটি সফলভাবে প্রকাশিত হয়েছে।');
      }
      resetForm();
    } catch {
      setStatusMessage('সংরক্ষণ করা যায়নি। ইন্টারনেট ও Firebase সংযোগ যাচাই করে আবার চেষ্টা করুন।');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredList = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    return sortByNewest(articles).filter((item) => {
      if (filterCategory !== 'ALL' && item.category !== filterCategory) return false;
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.reporter.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
      );
    });
  }, [articles, filterText, filterCategory]);

  const breakingCount = articles.filter((a) => a.isBreaking).length;

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#111827] pb-4">
        <div className="space-y-2.5">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <span className="h-5 w-px bg-[#D1D5DB]" aria-hidden="true" />
            <span className="text-xs font-semibold tracking-wide text-[#6B7280]">
              সম্পাদনা প্যানেল
            </span>
          </div>
          <h1 className="font-editorial text-[28px] sm:text-[34px] font-bold text-[#111827]">
            নিউজরুম ব্যবস্থাপনা
          </h1>
          <p className="text-[14.5px] text-[#4B5563]">
            নতুন সংবাদ প্রকাশ, শিরোনাম টিকার নিয়ন্ত্রণ এবং প্রকাশিত প্রতিবেদন সম্পাদনা ও মুছে ফেলুন।
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#111827] border border-[#D1D5DB] hover:bg-[#F3F4F6] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>মূল পোর্টালে ফিরুন</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#111827] hover:bg-[#C81E1E] transition-colors whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>লগআউট</span>
          </button>
        </div>
      </div>

      {adminEmail && (
        <div className="text-xs text-[#6B7280] flex flex-wrap items-center justify-between gap-2 -mt-4">
          <span>লগইন অ্যাকাউন্ট: {adminEmail}</span>
          {syncNotice && (
            <span role="alert" className="text-[#991B1B] font-medium">
              {syncNotice}
            </span>
          )}
        </div>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-3 border border-[#E5E7EB] divide-x divide-[#E5E7EB] bg-[#F8F9FA]">
        <div className="p-4 sm:p-5">
          <p className="text-xs sm:text-sm text-[#6B7280]">মোট প্রকাশিত সংবাদ</p>
          <p className="mt-1 font-editorial text-2xl sm:text-3xl font-bold text-[#111827] tabular-nums-bn">
            {toBengaliDigits(articles.length)}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs sm:text-sm text-[#6B7280]">শিরোনাম টিকারে সক্রিয়</p>
          <p className="mt-1 font-editorial text-2xl sm:text-3xl font-bold text-[#C81E1E] tabular-nums-bn">
            {toBengaliDigits(breakingCount)}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs sm:text-sm text-[#6B7280]">সংবাদ বিভাগ</p>
          <p className="mt-1 font-editorial text-2xl sm:text-3xl font-bold text-[#111827] tabular-nums-bn">
            {toBengaliDigits(ARTICLE_CATEGORIES.length)}
          </p>
        </div>
      </div>

      {/* Newsroom Tab Switcher */}
      <div
        role="tablist"
        aria-label="নিউজরুম বিভাগ"
        className="flex items-center gap-6 border-b border-[#E5E7EB]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'articles'}
          onClick={() => setActiveTab('articles')}
          className={`relative pb-3 inline-flex items-center gap-2 text-[15px] font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'articles'
              ? 'text-[#C81E1E]'
              : 'text-[#4B5563] hover:text-[#111827]'
          }`}
        >
          <PenSquare className="w-4 h-4" aria-hidden="true" />
          <span>সংবাদ ব্যবস্থাপনা</span>
          {activeTab === 'articles' && (
            <span
              className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#C81E1E]"
              aria-hidden="true"
            />
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'autonews'}
          onClick={() => {
            setActiveTab('autonews');
            if (autoNewsItems.length === 0 && !autoNewsLoading) {
              onRefreshAutoNews();
            }
          }}
          className={`relative pb-3 inline-flex items-center gap-2 text-[15px] font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'autonews'
              ? 'text-[#C81E1E]'
              : 'text-[#4B5563] hover:text-[#111827]'
          }`}
        >
          <Rss className="w-4 h-4" aria-hidden="true" />
          <span>অটো নিউজ ফিড</span>
          {activeTab === 'autonews' && (
            <span
              className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#C81E1E]"
              aria-hidden="true"
            />
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'settings'}
          onClick={() => setActiveTab('settings')}
          className={`relative pb-3 inline-flex items-center gap-2 text-[15px] font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'settings'
              ? 'text-[#C81E1E]'
              : 'text-[#4B5563] hover:text-[#111827]'
          }`}
        >
          <Settings className="w-4 h-4" aria-hidden="true" />
          <span>সাইট সেটিংস</span>
          {activeTab === 'settings' && (
            <span
              className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#C81E1E]"
              aria-hidden="true"
            />
          )}
        </button>
      </div>

      {activeTab === 'settings' ? (
        <SiteSettingsSection
          siteSettings={siteSettings}
          onSave={onSaveSiteSettings}
        />
      ) : activeTab === 'autonews' ? (
        <AutoNewsSection
          settings={autoNewsSettings}
          items={autoNewsItems}
          sources={autoNewsSources}
          fetchedAt={autoNewsFetchedAt}
          loading={autoNewsLoading}
          error={autoNewsError}
          onChangeSettings={onChangeAutoNewsSettings}
          onRefresh={onRefreshAutoNews}
        />
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Publish / Edit Form */}
        <section className="lg:col-span-5 lg:sticky lg:top-16 border border-[#E5E7EB] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3 mb-5">
            <h2 className="font-editorial text-[20px] font-bold text-[#111827]">
              {editingId ? 'সংবাদ সম্পাদনা করুন' : 'নতুন সংবাদ প্রকাশ করুন'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-[#C81E1E] hover:underline"
              >
                নতুন লিখুন
              </button>
            )}
          </div>

          {statusMessage && (
            <div
              role="status"
              className={`mb-4 p-3 border text-sm flex items-center gap-2 ${statusMessage.startsWith('সংরক্ষণ করা যায়নি') ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]' : 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'}`}
            >
              {statusMessage.startsWith('সংরক্ষণ করা যায়নি') ? (
                <X className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{statusMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="nr-title" className="block text-sm font-semibold text-[#111827] mb-1">
                সংবাদের শিরোনাম *
              </label>
              <input
                id="nr-title"
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="যেমন: ঢাকায় শুরু হলো আন্তর্জাতিক বই উৎসব"
                className="w-full px-3 py-2 text-[15px] border border-[#D1D5DB] focus:border-[#C81E1E] outline-none"
              />
              {errors.title && (
                <p className="mt-1 text-xs text-[#C81E1E]">{errors.title}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="nr-category" className="block text-sm font-semibold text-[#111827] mb-1">
                  বিভাগ *
                </label>
                <select
                  id="nr-category"
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as ArticleCategory })
                  }
                  className="w-full px-3 py-2 text-[15px] border border-[#D1D5DB] focus:border-[#C81E1E] outline-none bg-white"
                >
                  {ARTICLE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-1">
                <label htmlFor="nr-reporter" className="block text-sm font-semibold text-[#111827] mb-1">
                  প্রতিবেদকের নাম *
                </label>
                <input
                  id="nr-reporter"
                  type="text"
                  value={form.reporter}
                  onChange={(e) => setForm({ ...form, reporter: e.target.value })}
                  placeholder="নিজস্ব প্রতিবেদক"
                  className="w-full px-3 py-2 text-[15px] border border-[#D1D5DB] focus:border-[#C81E1E] outline-none"
                />
                {errors.reporter && (
                  <p className="mt-1 text-xs text-[#C81E1E]">{errors.reporter}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
              <div>
                <label htmlFor="nr-reporter-title" className="block text-sm font-semibold text-[#111827] mb-1">
                  চ্যানেলে পদবি / দায়িত্ব
                </label>
                <input
                  id="nr-reporter-title"
                  type="text"
                  value={form.reporterTitle}
                  onChange={(e) => setForm({ ...form, reporterTitle: e.target.value })}
                  placeholder="যেমন: স্টাফ রিপোর্টার, জেলা প্রতিনিধি"
                  className="w-full px-3 py-2 text-[13px] border border-[#D1D5DB] focus:border-[#C81E1E] outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="nr-reporter-photo" className="block text-sm font-semibold text-[#111827] mb-1.5">
                  প্রতিবেদকের ছবি (ঐচ্ছিক)
                </label>
                <div className="flex items-center gap-2">
                  {form.reporterImageUrl && (
                    <img src={form.reporterImageUrl} alt="প্রতিবেদকের প্রিভিউ" className="w-12 h-12 rounded-full object-cover border border-[#D1D5DB] shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor="nr-reporter-photo"
                      className="flex items-center justify-center gap-2 w-full px-2 py-2.5 text-[12px] font-medium text-[#111827] bg-white border border-dashed border-[#9CA3AF] hover:border-[#C81E1E] hover:text-[#C81E1E] transition-colors cursor-pointer"
                    >
                      <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{reporterPhotoFileName ? 'অন্য ছবি নির্বাচন করুন' : form.reporterImageUrl ? 'ছবি পরিবর্তন করুন' : 'কম্পিউটার বা ফোন থেকে ছবি বাছাই করুন'}</span>
                    </label>
                    <input
                      ref={reporterPhotoFileInputRef}
                      id="nr-reporter-photo"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleReporterPhotoFileChange}
                      className="sr-only"
                    />
                    {(reporterPhotoFileName || form.reporterImageUrl) && (
                      <button type="button" onClick={handleClearReporterPhoto} className="mt-1 text-xs font-semibold text-[#C81E1E] hover:underline">
                        ছবি সরিয়ে দিন
                      </button>
                    )}
                  </div>
                </div>
                {(reporterPhotoUploadError || errors.reporterImageUrl) && (
                  <p className="mt-1 text-xs text-[#C81E1E]" role="alert">{reporterPhotoUploadError || errors.reporterImageUrl}</p>
                )}
                <p className="mt-1 text-[11px] text-[#6B7280]">ছবিটি সংবাদ পাতায় নামের পাশে গোল প্রোফাইল হিসেবে দেখাবে।</p>
              </div>
            </div>

            <div>
              <label htmlFor="nr-summary" className="block text-sm font-semibold text-[#111827] mb-1">
                সংক্ষিপ্ত সারসংক্ষেপ *
              </label>
              <textarea
                id="nr-summary"
                rows={2}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                placeholder="সংবাদটির মূল বক্তব্য ২ লাইনে লিখুন..."
                className="w-full px-3 py-2 text-[15px] border border-[#D1D5DB] focus:border-[#C81E1E] outline-none resize-y"
              />
              {errors.summary && (
                <p className="mt-1 text-xs text-[#C81E1E]">{errors.summary}</p>
              )}
            </div>

            <div>
              <label htmlFor="nr-content" className="block text-sm font-semibold text-[#111827] mb-1">
                বিস্তারিত সংবাদ *
              </label>
              <textarea
                id="nr-content"
                rows={6}
                value={form.contentText}
                onChange={(e) => setForm({ ...form, contentText: e.target.value })}
                placeholder="অনুচ্ছেদ আলাদা করতে এন্টার চাপুন..."
                className="w-full px-3 py-2 text-[15px] border border-[#D1D5DB] focus:border-[#C81E1E] outline-none resize-y"
              />
              {errors.contentText && (
                <p className="mt-1 text-xs text-[#C81E1E]">{errors.contentText}</p>
              )}
            </div>

            <div className="space-y-3 border border-[#E5E7EB] bg-[#F8F9FA] p-3.5">
              <div>
                <label htmlFor="nr-image" className="block text-sm font-semibold text-[#111827] mb-1">
                  ছবির লিঙ্ক (URL)
                </label>
                <input
                  id="nr-image"
                  type="text"
                  value={uploadedFileName ? '' : form.imageUrl}
                  disabled={Boolean(uploadedFileName)}
                  onChange={(e) => {
                    setPreviewFailed(false);
                    setUploadError(null);
                    setForm({ ...form, imageUrl: e.target.value });
                  }}
                  placeholder={
                    uploadedFileName
                      ? `আপলোড করা ছবি: ${uploadedFileName}`
                      : 'https://... (ঐচ্ছিক)'
                  }
                  className="w-full px-3 py-2 text-[14px] border border-[#D1D5DB] bg-white disabled:bg-[#F3F4F6] disabled:text-[#6B7280] focus:border-[#C81E1E] outline-none"
                />
                {errors.imageUrl && (
                  <p className="mt-1 text-xs text-[#C81E1E]">{errors.imageUrl}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="nr-image-file"
                  className="block text-sm font-semibold text-[#111827] mb-1.5"
                >
                  অথবা ছবি আপলোড করুন
                </label>
                <label
                  htmlFor="nr-image-file"
                  className="flex items-center justify-center gap-2 w-full px-3 py-2.5 text-[14px] font-medium text-[#111827] bg-white border border-dashed border-[#9CA3AF] hover:border-[#C81E1E] hover:text-[#C81E1E] transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{uploadedFileName ? 'অন্য ছবি নির্বাচন করুন' : 'কম্পিউটার বা ফোন থেকে ছবি বাছাই করুন'}</span>
                </label>
                <input
                  ref={fileInputRef}
                  id="nr-image-file"
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="sr-only"
                />
                {uploadError && (
                  <p className="mt-1 text-xs text-[#C81E1E]" role="alert">
                    {uploadError}
                  </p>
                )}
              </div>

              {form.imageUrl.trim() && isSafeImageUrl(form.imageUrl) && (
                <div className="pt-1">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium text-[#4B5563]">
                      {uploadedFileName ? `প্রিভিউ · ${uploadedFileName}` : 'ছবির প্রিভিউ'}
                    </span>
                    <button
                      type="button"
                      onClick={handleClearImage}
                      aria-label="নির্বাচিত ছবি মুছুন"
                      className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-[#C81E1E] bg-white border border-[#E5E7EB] hover:bg-[#FEE2E2]/60 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>মুছুন</span>
                    </button>
                  </div>
                  <div className="relative aspect-[16/9] w-full overflow-hidden border border-[#D1D5DB] bg-white">
                    {previewFailed ? (
                      <div className="w-full h-full flex items-center justify-center text-xs text-[#6B7280] px-4 text-center">
                        প্রদত্ত ছবির লিঙ্কটি লোড করা যায়নি। সঠিক লিঙ্ক দিন অথবা সরাসরি ফাইল আপলোড করুন।
                      </div>
                    ) : (
                      <img
                        src={form.imageUrl}
                        alt="নির্বাচিত সংবাদের ছবির প্রিভিউ"
                        referrerPolicy="no-referrer"
                        onError={() => setPreviewFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="nr-location" className="block text-sm font-semibold text-[#111827] mb-1">
                  অবস্থান
                </label>
                <input
                  id="nr-location"
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="ঢাকা"
                  className="w-full px-3 py-2 text-[14px] border border-[#D1D5DB] focus:border-[#C81E1E] outline-none"
                />
              </div>
              <div>
                <label htmlFor="nr-caption" className="block text-sm font-semibold text-[#111827] mb-1">
                  ছবির ক্যাপশন
                </label>
                <input
                  id="nr-caption"
                  type="text"
                  value={form.imageCaption}
                  onChange={(e) => setForm({ ...form, imageCaption: e.target.value })}
                  placeholder="ছবি: Earth616"
                  className="w-full px-3 py-2 text-[14px] border border-[#D1D5DB] focus:border-[#C81E1E] outline-none"
                />
              </div>
            </div>

            <div className="pt-1 space-y-2.5">
              <label className="flex items-center gap-2.5 text-sm text-[#111827] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isBreaking}
                  onChange={(e) => setForm({ ...form, isBreaking: e.target.checked })}
                  className="w-4 h-4 accent-[#C81E1E]"
                />
                <span>শিরোনাম টিকারে (ব্রেকিং নিউজ) যুক্ত করুন</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm text-[#111827] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isLead}
                  onChange={(e) => setForm({ ...form, isLead: e.target.checked })}
                  className="w-4 h-4 accent-[#C81E1E]"
                />
                <span>প্রচ্ছদের প্রধান সংবাদ (লিড স্টোরি) হিসেবে নির্বাচন করুন</span>
              </label>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-5 bg-[#C81E1E] hover:bg-[#9B1C1C] disabled:opacity-60 disabled:cursor-wait text-white text-[15px] font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{isSaving ? 'সংরক্ষণ হচ্ছে...' : editingId ? 'পরিবর্তন সংরক্ষণ করুন' : 'সংবাদ প্রকাশ করুন'}</span>
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={isSaving}
                  className="py-2.5 px-4 border border-[#D1D5DB] text-sm font-medium text-[#374151] hover:bg-[#F3F4F6] disabled:opacity-50"
                >
                  বাতিল
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Published Articles Management List */}
        <section className="lg:col-span-7 border border-[#E5E7EB] bg-white">
          <div className="p-4 sm:p-5 border-b border-[#E5E7EB] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="প্রকাশিত সংবাদ খুঁজুন..."
                aria-label="প্রকাশিত সংবাদ খুঁজুন"
                className="w-full pl-9 pr-3 py-2 text-sm border border-[#D1D5DB] focus:border-[#C81E1E] outline-none"
              />
            </div>
            <select
              value={filterCategory}
              onChange={(e) =>
                setFilterCategory(e.target.value as ArticleCategory | 'ALL')
              }
              aria-label="বিভাগ অনুযায়ী ফিল্টার"
              className="px-3 py-2 text-sm border border-[#D1D5DB] bg-white focus:border-[#C81E1E] outline-none"
            >
              <option value="ALL">সকল বিভাগ</option>
              {ARTICLE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <ul className="divide-y divide-[#E5E7EB]">
            {filteredList.length === 0 ? (
              <li className="p-10 text-center text-sm text-[#6B7280]">
                খোঁজার শর্ত অনুযায়ী কোনো সংবাদ পাওয়া যায়নি।
              </li>
            ) : (
              filteredList.map((article) => (
                <li
                  key={article.id}
                  className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    editingId === article.id ? 'bg-[#FDF2F2]/60' : 'hover:bg-[#F8F9FA]'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
                      <span className="font-semibold text-[#C81E1E]">{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.reporter}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.publishedLabel}</span>
                      {article.isLead && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#111827]">প্রধান সংবাদ</span>
                        </>
                      )}
                      {article.isBreaking && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#C81E1E]">শিরোনাম</span>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenArticle(article.id)}
                      className="text-left font-editorial text-[16.5px] font-semibold text-[#111827] hover:text-[#C81E1E] leading-snug block"
                    >
                      {article.title}
                    </button>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => loadArticleIntoForm(article)}
                      aria-label={`"${article.title}" সম্পাদনা করুন`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-[#D1D5DB] text-[#111827] hover:border-[#111827] bg-white"
                    >
                      <PenSquare className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>সম্পাদনা</span>
                    </button>

                    {confirmDeleteId === article.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteArticle(article.id);
                            if (editingId === article.id) resetForm();
                            setConfirmDeleteId(null);
                            setStatusMessage('সংবাদটি তালিকা থেকে মুছে ফেলা হয়েছে।');
                          }}
                          className="px-2.5 py-1.5 text-xs font-semibold bg-[#C81E1E] text-white"
                        >
                          নিশ্চিত মুছুন
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 text-xs font-medium border border-[#D1D5DB] text-[#374151] bg-white"
                        >
                          না
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(article.id)}
                        aria-label={`"${article.title}" মুছে ফেলুন`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-[#E5E7EB] text-[#C81E1E] hover:bg-[#FEE2E2]/60 bg-white"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>মুছুন</span>
                      </button>
                    )}
                  </div>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
      )}
    </main>
  );
};
