import React from 'react';
import { Lock } from 'lucide-react';
import { InfoPageKey, SiteSettings } from '../types/news';
import { DEFAULT_SITE_SETTINGS, resolveSafeExternalUrl } from '../utils/siteSettings';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  siteSettings: SiteSettings;
  isAdmin: boolean;
  flushTop?: boolean;
  onGoHome: () => void;
  onOpenEPaper: () => void;
  onOpenNewsroom: () => void;
  onOpenAdminLogin: () => void;
  onOpenInfo: (page: InfoPageKey) => void;
}

export const Footer: React.FC<FooterProps> = ({
  siteSettings,
  isAdmin,
  flushTop = false,
  onGoHome,
  onOpenEPaper,
  onOpenNewsroom,
  onOpenAdminLogin,
  onOpenInfo,
}) => {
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
    <footer className={`bg-[#111827] text-[#D1D5DB] border-t-4 border-[#C81E1E] ${flushTop ? '' : 'mt-16'}`}>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
          {/* Brand & Editorial Declaration */}
          <div className="md:col-span-5 space-y-4">
            <button
              type="button"
              onClick={onGoHome}
              aria-label="Earth616 প্রচ্ছদে ফিরে যান"
              className="inline-block"
            >
              <BrandLogo variant="dark" size="md" />
            </button>
            <p className="text-[14.5px] leading-relaxed text-[#9CA3AF] max-w-md">
              সত্য, নিরপেক্ষ ও দায়িত্বশীল সাংবাদিকতার প্রত্যয়ে বাংলাদেশের সর্বশেষ জাতীয়, রাজনীতি,
              অর্থনীতি, আন্তর্জাতিক, খেলা, বিনোদন ও প্রযুক্তির নির্ভরযোগ্য বাংলা সংবাদ পোর্টাল।
            </p>
            <div className="text-[13.5px] text-[#D1D5DB] space-y-1 pt-1">
              <p>
                <span className="text-[#9CA3AF]">সম্পাদক ও প্রকাশক:</span>{' '}
                {siteSettings.editorPublisher}
              </p>
              <p>
                <span className="text-[#9CA3AF]">বার্তা ও বাণিজ্যিক কার্যালয়:</span>{' '}
                {siteSettings.officeAddress}
              </p>
              <p>
                <span className="text-[#9CA3AF]">ফোন:</span> {siteSettings.phone} ·{' '}
                <span className="text-[#9CA3AF]">ইমেইল:</span> {siteSettings.email}
              </p>
            </div>
          </div>

          {/* Useful Links */}
          <div className="md:col-span-4">
            <h3 className="font-sans text-[15px] font-semibold text-white mb-4">
              গুরুত্বপূর্ণ লিংক
            </h3>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-[14px]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('about')}
                  className="text-[#D1D5DB] hover:text-white transition-colors"
                >
                  আমাদের সম্পর্কে
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('privacy')}
                  className="text-[#D1D5DB] hover:text-white transition-colors"
                >
                  গোপনীয়তা নীতি
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('advertising')}
                  className="text-[#D1D5DB] hover:text-white transition-colors"
                >
                  বিজ্ঞাপন
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('contact')}
                  className="text-[#D1D5DB] hover:text-white transition-colors"
                >
                  যোগাযোগ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenEPaper}
                  className="text-[#D1D5DB] hover:text-white transition-colors"
                >
                  ই-পেপার সংস্করণ
                </button>
              </li>
              {isAdmin && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenNewsroom}
                    className="text-[#D1D5DB] hover:text-white transition-colors"
                  >
                    নিউজরুম প্যানেল
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Social Links */}
          <div className="md:col-span-3">
            <h3 className="font-sans text-[15px] font-semibold text-white mb-4">
              আমাদের অনুসরণ করুন
            </h3>
            <p className="text-[13.5px] text-[#9CA3AF] leading-relaxed mb-4">
              সর্বশেষ সংবাদ ও বিশেষ প্রতিবেদন জানতে যুক্ত থাকুন সামাজিক যোগাযোগমাধ্যমে।
            </p>
            <div className="flex items-center gap-3">
              <a
                href={facebookHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ফেসবুক"
                title="ফেসবুক"
                className="w-9 h-9 border border-white/20 text-white/90 hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white transition-all duration-200 inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-[17px] h-[17px]"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M15.12 5.32H17V2.14A26.11 26.11 0 0 0 14.26 2c-2.72 0-4.58 1.66-4.58 4.7v2.62H6.61v3.56h3.07V22h3.68v-9.12h3.06l.46-3.56h-3.52V6.65c0-1.05.29-1.73 1.76-1.73Z" />
                </svg>
              </a>

              <a
                href={youtubeHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ইউটিউব"
                title="ইউটিউব"
                className="w-9 h-9 border border-white/20 text-white/90 hover:bg-[#FF0000] hover:border-[#FF0000] hover:text-white transition-all duration-200 inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-[18px] h-[18px]"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>

              <a
                href={xHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="এক্স"
                title="এক্স"
                className="w-9 h-9 border border-white/20 text-white/90 hover:bg-white hover:border-white hover:text-[#111827] transition-all duration-200 inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-[15px] h-[15px]"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
                </svg>
              </a>

              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ইনস্টাগ্রাম"
                title="ইনস্টাগ্রাম"
                className="group relative w-9 h-9 border border-white/20 text-white/90 hover:border-transparent hover:text-white transition-all duration-200 inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-px bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                />
                <svg
                  viewBox="0 0 24 24"
                  className="relative z-10 w-[16px] h-[16px]"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-[#9CA3AF]">
          <div className="flex items-center gap-2">
            <p>© ২০২৬ Earth616। সর্বস্বত্ব সংরক্ষিত।</p>
            <button
              type="button"
              onClick={isAdmin ? onOpenNewsroom : onOpenAdminLogin}
              aria-label={isAdmin ? 'নিউজরুম খুলুন' : 'অ্যাডমিন লগইন'}
              title={isAdmin ? 'নিউজরুম' : 'অ্যাডমিন লগইন'}
              className="inline-flex items-center justify-center w-6 h-6 text-[#6B7280] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/50"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <p>Earth616-এ প্রকাশিত কোনো সংবাদ, ছবি বা মতামত অনুমতি ব্যতীত পুনঃপ্রকাশ দণ্ডনীয়।</p>
        </div>
      </div>
    </footer>
  );
};
