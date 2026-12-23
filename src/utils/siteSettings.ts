import type { SiteSettings } from '../types/news';

export const SITE_SETTINGS_STORAGE_KEY = 'earth616_site_settings_v1';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  editorPublisher: 'শামসুল আরেফিন',
  officeAddress: '৬১/এ কারওয়ান বাজার, তেজগাঁও, ঢাকা-১২১৫, বাংলাদেশ',
  phone: '+৮৮০ ২-৫৫০১২৩৪৫',
  email: 'newsroom@earth616.com',
  facebookUrl: 'https://facebook.com',
  youtubeUrl: 'https://youtube.com',
  xUrl: 'https://x.com',
  instagramUrl: 'https://instagram.com',
  adsEnabled: false,
  adsenseClientId: '',
  adsenseSlotId: '',
  adsterraScriptCode: '',
  adsterraDirectLink: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UNSAFE_SCHEME_PATTERN = /^(javascript|data|vbscript|file):/i;
const HAS_SCHEME_PATTERN = /^[a-z][a-z0-9+.-]*:/i;

export function normalizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (UNSAFE_SCHEME_PATTERN.test(trimmed)) return '';
  if (HAS_SCHEME_PATTERN.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.toString();
      }
      return '';
    } catch {
      return '';
    }
  }
  // Prepend https:// for bare domain entries like facebook.com/earth616
  try {
    const candidate = new URL(`https://${trimmed}`);
    if (!candidate.hostname.includes('.')) return '';
    return candidate.toString();
  } catch {
    return '';
  }
}

export function resolveSafeExternalUrl(raw: string, fallback: string): string {
  const normalized = normalizeExternalUrl(raw);
  return normalized || fallback;
}

export interface SiteSettingsValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof SiteSettings, string>>;
  normalized: SiteSettings;
}

export function validateSiteSettings(input: SiteSettings): SiteSettingsValidationResult {
  const errors: Partial<Record<keyof SiteSettings, string>> = {};

  const editorPublisher = input.editorPublisher.trim();
  const officeAddress = input.officeAddress.trim();
  const phone = input.phone.trim();
  const email = input.email.trim();

  if (!editorPublisher) {
    errors.editorPublisher = 'সম্পাদক ও প্রকাশকের নাম লিখুন।';
  }
  if (!officeAddress) {
    errors.officeAddress = 'বার্তা ও বাণিজ্যিক কার্যালয়ের ঠিকানা লিখুন।';
  }
  if (!phone) {
    errors.phone = 'ফোন নম্বর লিখুন।';
  }
  if (!email) {
    errors.email = 'ইমেইল ঠিকানা লিখুন।';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'সঠিক ইমেইল ঠিকানা লিখুন।';
  }

  const socialFields: Array<{
    key: 'facebookUrl' | 'youtubeUrl' | 'xUrl' | 'instagramUrl';
    label: string;
  }> = [
    { key: 'facebookUrl', label: 'Facebook' },
    { key: 'youtubeUrl', label: 'YouTube' },
    { key: 'xUrl', label: 'X (Twitter)' },
    { key: 'instagramUrl', label: 'Instagram' },
  ];

  const normalizedSocial: Pick<
    SiteSettings,
    'facebookUrl' | 'youtubeUrl' | 'xUrl' | 'instagramUrl'
  > = {
    facebookUrl: DEFAULT_SITE_SETTINGS.facebookUrl,
    youtubeUrl: DEFAULT_SITE_SETTINGS.youtubeUrl,
    xUrl: DEFAULT_SITE_SETTINGS.xUrl,
    instagramUrl: DEFAULT_SITE_SETTINGS.instagramUrl,
  };

  for (const field of socialFields) {
    const rawValue = input[field.key].trim();
    if (!rawValue) {
      errors[field.key] = `${field.label} লিঙ্কটি খালি রাখা যাবে না।`;
      normalizedSocial[field.key] = '';
      continue;
    }
    const normalized = normalizeExternalUrl(rawValue);
    if (!normalized) {
      errors[field.key] = `সঠিক ${field.label} ওয়েব লিঙ্ক (https://...) লিখুন।`;
      normalizedSocial[field.key] = rawValue;
    } else {
      normalizedSocial[field.key] = normalized;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      editorPublisher,
      officeAddress,
      phone,
      email,
      ...normalizedSocial,
      adsEnabled: Boolean(input.adsEnabled),
      adsenseClientId: input.adsenseClientId?.trim() ?? '',
      adsenseSlotId: input.adsenseSlotId?.trim() ?? '',
      adsterraScriptCode: input.adsterraScriptCode ?? '',
      adsterraDirectLink: normalizeExternalUrl(input.adsterraDirectLink ?? ''),
    },
  };
}

export function mergeSiteSettings(raw: unknown): SiteSettings {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SITE_SETTINGS };
  }
  const obj = raw as Record<string, unknown>;

  const readText = (key: 'editorPublisher' | 'officeAddress' | 'phone' | 'email') => {
    const val = obj[key];
    return typeof val === 'string' && val.trim() ? val.trim() : DEFAULT_SITE_SETTINGS[key];
  };

  const readUrl = (key: 'facebookUrl' | 'youtubeUrl' | 'xUrl' | 'instagramUrl') => {
    const val = obj[key];
    if (typeof val !== 'string') return DEFAULT_SITE_SETTINGS[key];
    return resolveSafeExternalUrl(val, DEFAULT_SITE_SETTINGS[key]);
  };

  return {
    editorPublisher: readText('editorPublisher'),
    officeAddress: readText('officeAddress'),
    phone: readText('phone'),
    email: readText('email'),
    facebookUrl: readUrl('facebookUrl'),
    youtubeUrl: readUrl('youtubeUrl'),
    xUrl: readUrl('xUrl'),
    instagramUrl: readUrl('instagramUrl'),
    adsEnabled: typeof obj.adsEnabled === 'boolean' ? obj.adsEnabled : DEFAULT_SITE_SETTINGS.adsEnabled,
    adsenseClientId: typeof obj.adsenseClientId === 'string' ? obj.adsenseClientId.trim() : '',
    adsenseSlotId: typeof obj.adsenseSlotId === 'string' ? obj.adsenseSlotId.trim() : '',
    adsterraScriptCode: typeof obj.adsterraScriptCode === 'string' ? obj.adsterraScriptCode : '',
    adsterraDirectLink: typeof obj.adsterraDirectLink === 'string' ? resolveSafeExternalUrl(obj.adsterraDirectLink, '') : '',
  };
}
