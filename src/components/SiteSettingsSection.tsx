import React, { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, Save } from 'lucide-react';
import { SiteSettings } from '../types/news';
import { DEFAULT_SITE_SETTINGS, validateSiteSettings } from '../utils/siteSettings';

interface SiteSettingsSectionProps {
  siteSettings: SiteSettings;
  onSave: (nextSettings: SiteSettings) => void;
}

export const SiteSettingsSection: React.FC<SiteSettingsSectionProps> = ({
  siteSettings,
  onSave,
}) => {
  const [draft, setDraft] = useState<SiteSettings>(siteSettings);
  const [errors, setErrors] = useState<Partial<Record<keyof SiteSettings, string>>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    setDraft(siteSettings);
  }, [siteSettings]);

  const handleFieldChange = (field: keyof SiteSettings, value: string) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (statusMessage) {
      setStatusMessage(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateSiteSettings(draft);
    if (!validation.valid) {
      setErrors(validation.errors);
      setStatusMessage(null);
      return;
    }
    setErrors({});
    setDraft(validation.normalized);
    onSave(validation.normalized);
    setStatusMessage('সাইট সেটিংস সফলভাবে সংরক্ষণ করা হয়েছে। হেডার ও ফুটারে নতুন তথ্য সাথে সাথে হালনাগাদ হয়েছে।');
  };

  const handleResetDefaults = () => {
    const defaults = { ...DEFAULT_SITE_SETTINGS };
    setDraft(defaults);
    setErrors({});
    onSave(defaults);
    setStatusMessage('ডিফল্ট সাইট সেটিংস ফিরিয়ে আনা হয়েছে এবং সংরক্ষণ করা হয়েছে।');
  };

  return (
    <section
      aria-labelledby="site-settings-heading"
      className="border border-[#E5E7EB] bg-white"
    >
      <div className="px-5 sm:px-7 py-5 border-b border-[#E5E7EB] bg-[#F8F9FA]">
        <h2
          id="site-settings-heading"
          className="font-editorial text-[22px] font-bold text-[#111827]"
        >
          সাইট সেটিংস
        </h2>
        <p className="text-[14px] text-[#4B5563] mt-1">
          হেডার ও ফুটারে প্রদর্শিত সম্পাদকীয় পরিচয়, কার্যালয়ের ঠিকানা, যোগাযোগের তথ্য এবং সামাজিক
          যোগাযোগমাধ্যমের লিঙ্ক এখান থেকে পরিবর্তন ও সংরক্ষণ করুন।
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-6" noValidate>
        {statusMessage && (
          <div
            role="status"
            className="p-3.5 bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] text-sm flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Organization & Contact Details */}
          <div className="space-y-4">
            <h3 className="font-editorial text-[17px] font-bold text-[#111827] border-b border-[#E5E7EB] pb-2">
              সম্পাদকীয় ও যোগাযোগের তথ্য
            </h3>

            <div>
              <label
                htmlFor="ss-editor"
                className="block text-sm font-semibold text-[#111827] mb-1"
              >
                সম্পাদক ও প্রকাশক *
              </label>
              <input
                id="ss-editor"
                type="text"
                value={draft.editorPublisher}
                onChange={(e) => handleFieldChange('editorPublisher', e.target.value)}
                placeholder="সম্পাদক ও প্রকাশকের নাম"
                className="w-full px-3 py-2 text-[15px] border border-[#D1D5DB] focus:border-[#C81E1E] outline-none"
              />
              {errors.editorPublisher && (
                <p className="mt-1 text-xs text-[#C81E1E]">{errors.editorPublisher}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="ss-address"
                className="block text-sm font-semibold text-[#111827] mb-1"
              >
                বার্তা ও বাণিজ্যিক কার্যালয় *
              </label>
              <textarea
                id="ss-address"
                rows={2}
                value={draft.officeAddress}
                onChange={(e) => handleFieldChange('officeAddress', e.target.value)}
                placeholder="কার্যালয়ের পূর্ণ ঠিকানা"
                className="w-full px-3 py-2 text-[15px] border border-[#D1D5DB] focus:border-[#C81E1E] outline-none resize-y"
              />
              {errors.officeAddress && (
                <p className="mt-1 text-xs text-[#C81E1E]">{errors.officeAddress}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="ss-phone"
                  className="block text-sm font-semibold text-[#111827] mb-1"
                >
                  ফোন নম্বর *
                </label>
                <input
                  id="ss-phone"
                  type="text"
                  value={draft.phone}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                  placeholder="+৮৮০ ২-৫৫০১২৩৪৫"
                  className="w-full px-3 py-2 text-[15px] border border-[#D1D5DB] focus:border-[#C81E1E] outline-none"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-[#C81E1E]">{errors.phone}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="ss-email"
                  className="block text-sm font-semibold text-[#111827] mb-1"
                >
                  ইমেইল *
                </label>
                <input
                  id="ss-email"
                  type="email"
                  value={draft.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  placeholder="newsroom@earth616.com"
                  className="w-full px-3 py-2 text-[15px] border border-[#D1D5DB] focus:border-[#C81E1E] outline-none"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-[#C81E1E]">{errors.email}</p>
                )}
              </div>
            </div>
          </div>

          {/* Social Media Links */}
          <div className="space-y-4">
            <h3 className="font-editorial text-[17px] font-bold text-[#111827] border-b border-[#E5E7EB] pb-2">
              সামাজিক যোগাযোগমাধ্যমের লিঙ্ক
            </h3>

            <div>
              <label
                htmlFor="ss-facebook"
                className="flex items-center gap-2 text-sm font-semibold text-[#111827] mb-1"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 text-[#1877F2] shrink-0"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M15.12 5.32H17V2.14A26.11 26.11 0 0 0 14.26 2c-2.72 0-4.58 1.66-4.58 4.7v2.62H6.61v3.56h3.07V22h3.68v-9.12h3.06l.46-3.56h-3.52V6.65c0-1.05.29-1.73 1.76-1.73Z" />
                </svg>
                <span>Facebook URL *</span>
              </label>
              <input
                id="ss-facebook"
                type="url"
                value={draft.facebookUrl}
                onChange={(e) => handleFieldChange('facebookUrl', e.target.value)}
                placeholder="https://facebook.com/yourpage"
                className="w-full px-3 py-2 text-[14.5px] border border-[#D1D5DB] focus:border-[#C81E1E] outline-none"
              />
              {errors.facebookUrl && (
                <p className="mt-1 text-xs text-[#C81E1E]">{errors.facebookUrl}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="ss-youtube"
                className="flex items-center gap-2 text-sm font-semibold text-[#111827] mb-1"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 text-[#FF0000] shrink-0"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
                <span>YouTube URL *</span>
              </label>
              <input
                id="ss-youtube"
                type="url"
                value={draft.youtubeUrl}
                onChange={(e) => handleFieldChange('youtubeUrl', e.target.value)}
                placeholder="https://youtube.com/@yourchannel"
                className="w-full px-3 py-2 text-[14.5px] border border-[#D1D5DB] focus:border-[#C81E1E] outline-none"
              />
              {errors.youtubeUrl && (
                <p className="mt-1 text-xs text-[#C81E1E]">{errors.youtubeUrl}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="ss-x"
                className="flex items-center gap-2 text-sm font-semibold text-[#111827] mb-1"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-3.5 h-3.5 text-[#111827] shrink-0"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
                </svg>
                <span>X (Twitter) URL *</span>
              </label>
              <input
                id="ss-x"
                type="url"
                value={draft.xUrl}
                onChange={(e) => handleFieldChange('xUrl', e.target.value)}
                placeholder="https://x.com/yourhandle"
                className="w-full px-3 py-2 text-[14.5px] border border-[#D1D5DB] focus:border-[#C81E1E] outline-none"
              />
              {errors.xUrl && (
                <p className="mt-1 text-xs text-[#C81E1E]">{errors.xUrl}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="ss-instagram"
                className="flex items-center gap-2 text-sm font-semibold text-[#111827] mb-1"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 text-[#DD2A7B] shrink-0"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
                </svg>
                <span>Instagram URL *</span>
              </label>
              <input
                id="ss-instagram"
                type="url"
                value={draft.instagramUrl}
                onChange={(e) => handleFieldChange('instagramUrl', e.target.value)}
                placeholder="https://instagram.com/yourhandle"
                className="w-full px-3 py-2 text-[14.5px] border border-[#D1D5DB] focus:border-[#C81E1E] outline-none"
              />
              {errors.instagramUrl && (
                <p className="mt-1 text-xs text-[#C81E1E]">{errors.instagramUrl}</p>
              )}
            </div>

            <p className="text-xs text-[#6B7280] pt-1 leading-relaxed">
              সংরক্ষিত সামাজিক যোগাযোগমাধ্যমের লিঙ্কগুলো হেডার ও ফুটারের উভয় আইকনে যুক্ত হয় এবং
              ক্লিক করলে নতুন ট্যাবে খোলে।
            </p>
          </div>
        </div>

        <section className="border border-[#E5E7EB] bg-[#F8F9FA] p-4 sm:p-5 space-y-4">
          <div>
            <h3 className="font-editorial text-[18px] font-bold text-[#111827]">বিজ্ঞাপন ব্যবস্থাপনা (AdSense ও Adsterra)</h3>
            <p className="text-xs text-[#6B7280] mt-1">বিজ্ঞাপন চালু করে Google AdSense-এর Publisher ID ও Slot ID অথবা Adsterra-এর সম্পূর্ণ ad script / Direct Link দিন। অনুমোদিত বিজ্ঞাপন নেটওয়ার্কের কোডই ব্যবহার করুন।</p>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold text-[#111827]">
            <input type="checkbox" checked={draft.adsEnabled} onChange={(e) => setDraft((prev) => ({ ...prev, adsEnabled: e.target.checked }))} className="w-4 h-4 accent-[#C81E1E]" />
            ওয়েবসাইটে বিজ্ঞাপন দেখান
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="adsense-client" className="block text-sm font-semibold text-[#111827] mb-1">AdSense Publisher ID</label>
              <input id="adsense-client" type="text" value={draft.adsenseClientId} onChange={(e) => setDraft((prev) => ({ ...prev, adsenseClientId: e.target.value }))} placeholder="ca-pub-XXXXXXXXXXXXXXXX" className="w-full px-3 py-2 text-sm border border-[#D1D5DB] outline-none focus:border-[#C81E1E]" />
            </div>
            <div>
              <label htmlFor="adsense-slot" className="block text-sm font-semibold text-[#111827] mb-1">AdSense Ad Slot ID</label>
              <input id="adsense-slot" type="text" value={draft.adsenseSlotId} onChange={(e) => setDraft((prev) => ({ ...prev, adsenseSlotId: e.target.value }))} placeholder="1234567890" className="w-full px-3 py-2 text-sm border border-[#D1D5DB] outline-none focus:border-[#C81E1E]" />
            </div>
          </div>
          <div>
            <label htmlFor="adsterra-code" className="block text-sm font-semibold text-[#111827] mb-1">Adsterra Ad Code / Script</label>
            <textarea id="adsterra-code" rows={5} value={draft.adsterraScriptCode} onChange={(e) => setDraft((prev) => ({ ...prev, adsterraScriptCode: e.target.value }))} placeholder={'Adsterra থেকে পাওয়া সম্পূর্ণ HTML / script code এখানে paste করুন'} className="w-full px-3 py-2 text-xs font-mono border border-[#D1D5DB] outline-none focus:border-[#C81E1E] resize-y" />
          </div>
          <div>
            <label htmlFor="adsterra-link" className="block text-sm font-semibold text-[#111827] mb-1">Adsterra Direct Link (ঐচ্ছিক)</label>
            <input id="adsterra-link" type="url" value={draft.adsterraDirectLink} onChange={(e) => setDraft((prev) => ({ ...prev, adsterraDirectLink: e.target.value }))} placeholder="https://..." className="w-full px-3 py-2 text-sm border border-[#D1D5DB] outline-none focus:border-[#C81E1E]" />
            <p className="text-xs text-[#6B7280] mt-1">Direct Link দেওয়া থাকলে বিজ্ঞাপন হিসেবে আলাদা লিঙ্ক দেখানো হবে না; এটি আলাদা placement-এর জন্য পরবর্তী ধাপে ব্যবহার করা যাবে।</p>
          </div>
          <p className="text-xs text-[#92400E] bg-[#FFFBEB] border border-[#FDE68A] p-3">নোট: AdSense চালু হওয়ার আগে Google-এর approval, site verification এবং ads.txt প্রয়োজন হতে পারে। শুধু Publisher ID ও Slot ID দিলেই approval নিশ্চিত হয় না।</p>
        </section>

        <div className="pt-5 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#C81E1E] hover:bg-[#9B1C1C] text-white text-[15px] font-semibold transition-colors"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>সেটিংস সংরক্ষণ করুন</span>
          </button>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 border border-[#D1D5DB] text-sm font-medium text-[#374151] hover:bg-[#F3F4F6] transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>ডিফল্ট তথ্য ফিরিয়ে আনুন</span>
          </button>
        </div>
      </form>
    </section>
  );
};
