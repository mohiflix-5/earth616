import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { InfoPageKey, SiteSettings } from '../types/news';

interface InfoModalProps {
  page: InfoPageKey | null;
  siteSettings: SiteSettings;
  onClose: () => void;
}

function buildInfoContent(
  siteSettings: SiteSettings
): Record<InfoPageKey, { title: string; paragraphs: string[] }> {
  return {
    about: {
      title: 'আমাদের সম্পর্কে',
      paragraphs: [
        'Earth616 বাংলাদেশের একটি আধুনিক, নিরপেক্ষ ও তথ্যনির্ভর বাংলা অনলাইন সংবাদ পোর্টাল। দেশ ও বিদেশের সর্বশেষ গুরুত্বপূর্ণ সংবাদ, রাজনীতি, অর্থনীতি, খেলা, বিনোদন, প্রযুক্তি ও সাহিত্য-সংস্কৃতির বস্তুনিষ্ঠ খবর পাঠকদের কাছে দ্রুত পৌঁছে দেওয়াই আমাদের মূল লক্ষ্য।',
        'একঝাঁক অভিজ্ঞ সাংবাদিক, গবেষক ও মাল্টিমিডিয়া কর্মীর সমন্বয়ে ঢাকার কারওয়ান বাজার থেকে প্রতিদিন চব্বিশ ঘণ্টা পরিচালিত হয় আমাদের বার্তাকক্ষ। সত্যতা যাচাই, দায়িত্বশীলতা ও জনস্বার্থকে সর্বোচ্চ গুরুত্ব দিয়ে প্রতিটি প্রতিবেদন প্রকাশ করা হয়।',
      ],
    },
    privacy: {
      title: 'গোপনীয়তা নীতি',
      paragraphs: [
        'Earth616 পাঠকদের ব্যক্তিগত তথ্যের সুরক্ষা ও গোপনীয়তা রক্ষায় প্রতিশ্রুতিবদ্ধ। আমাদের ওয়েবসাইটে প্রকাশিত সংবাদ পড়ার জন্য কোনো ব্যক্তিগত তথ্য প্রদান করা বাধ্যতামূলক নয়।',
        'ব্রাউজারের স্থানীয় স্টোরেজ কেবলমাত্র আপনার পাঠ-অভিজ্ঞতা ও নিউজরুমে সংরক্ষিত খসড়া সংবাদ ও সাইট সেটিংস ধরে রাখার জন্য ব্যবহৃত হয়। কোনো তৃতীয় পক্ষের কাছে পাঠকের ব্যক্তিগত তথ্য বিক্রি বা হস্তান্তর করা হয় না।',
      ],
    },
    advertising: {
      title: 'বিজ্ঞাপন ও বাণিজ্যিক যোগাযোগ',
      paragraphs: [
        'দেশের অন্যতম দ্রুত বর্ধনশীল বাংলা অনলাইন সংবাদমাধ্যম হিসেবে Earth616 ব্র্যান্ড, প্রতিষ্ঠান ও করপোরেট গ্রাহকদের জন্য ডিসপ্লে ব্যানার, স্পনসরড প্রতিবেদন এবং বিশেষ ই-পেপার প্রচারণার সুযোগ প্রদান করে।',
        `বিজ্ঞাপন ও পার্টনারশিপ সংক্রান্ত বিস্তারিত জানতে সরাসরি আমাদের বাণিজ্যিক বিভাগে যোগাযোগ করুন: ${siteSettings.email} অথবা ফোন: ${siteSettings.phone} (সকাল ১০টা থেকে সন্ধ্যা ৬টা)।`,
      ],
    },
    contact: {
      title: 'যোগাযোগ',
      paragraphs: [
        `সম্পাদক ও প্রকাশক: ${siteSettings.editorPublisher}।`,
        `বার্তা ও বাণিজ্যিক কার্যালয়: ${siteSettings.officeAddress}।`,
        `বার্তাকক্ষ ও যোগাযোগ: ${siteSettings.email} · টেলিফোন: ${siteSettings.phone}। সংবাদ প্রেরণ বা যেকোনো গঠনমূলক মতামতের জন্য আমাদের সাথে যোগাযোগ করুন।`,
      ],
    },
  };
}

export const InfoModal: React.FC<InfoModalProps> = ({
  page,
  siteSettings,
  onClose,
}) => {
  useEffect(() => {
    if (!page) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [page, onClose]);

  if (!page) return null;
  const content = buildInfoContent(siteSettings)[page];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={content.title}
    >
      <div
        className="fixed inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-xl bg-white border border-[#E5E7EB] shadow-2xl p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3 mb-5">
          <h2 className="font-editorial text-2xl font-bold text-[#111827]">
            {content.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-9 h-9 inline-flex items-center justify-center text-[#4B5563] hover:text-[#111827] hover:bg-[#F3F4F6]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-4 text-[15.5px] leading-[1.8] text-[#374151]">
          {content.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
        <div className="mt-7 pt-4 border-t border-[#E5E7EB] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-[#111827] text-white text-sm font-semibold hover:bg-[#C81E1E] transition-colors"
          >
            ঠিক আছে
          </button>
        </div>
      </div>
    </div>
  );
};
