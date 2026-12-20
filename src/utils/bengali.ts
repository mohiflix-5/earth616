const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

const BENGALI_WEEKDAYS = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার',
];

const GREGORIAN_MONTHS_BN = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

const BANGLA_MONTHS = [
  'বৈশাখ',
  'জ্যৈষ্ঠ',
  'আষাঢ়',
  'শ্রাবণ',
  'ভাদ্র',
  'আশ্বিন',
  'কার্তিক',
  'অগ্রহায়ণ',
  'পৌষ',
  'মাঘ',
  'ফাল্গুন',
  'চৈত্র',
];

export function toBengaliDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BENGALI_DIGITS[Number(digit)] ?? digit);
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export interface BanglaDateParts {
  day: number;
  monthIndex: number;
  monthName: string;
  year: number;
}

/**
 * Computes the official revised Bangladesh Bangla Academy calendar date
 * (Boishakh-Ashwin: 31 days, Kartik-Falgun: 30 days, Falgun: 31 in leap year, Chaitra: 30 days).
 */
export function getBanglaDate(year: number, monthZeroIndexed: number, day: number): BanglaDateParts {
  const targetUtc = Date.UTC(year, monthZeroIndexed, day);
  const pohelaThisYearUtc = Date.UTC(year, 3, 14); // April 14

  const startGregorianYear = targetUtc >= pohelaThisYearUtc ? year : year - 1;
  const startUtc = Date.UTC(startGregorianYear, 3, 14);
  const banglaYear = startGregorianYear - 593;

  const diffDays = Math.floor((targetUtc - startUtc) / 86_400_000);
  const falgunDays = isLeapYear(startGregorianYear + 1) ? 31 : 30;
  const monthLengths = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, falgunDays, 30];

  let remaining = diffDays;
  for (let i = 0; i < monthLengths.length; i++) {
    if (remaining < monthLengths[i]) {
      return {
        day: remaining + 1,
        monthIndex: i,
        monthName: BANGLA_MONTHS[i],
        year: banglaYear,
      };
    }
    remaining -= monthLengths[i];
  }

  return {
    day: 30,
    monthIndex: 11,
    monthName: BANGLA_MONTHS[11],
    year: banglaYear,
  };
}

export function formatHeaderDateLine(date: Date = new Date()): string {
  // Format in Dhaka timezone (UTC+6) so Bangladeshi readers always see the right calendar day.
  const dhakaMs = date.getTime() + 6 * 60 * 60 * 1000;
  const dhaka = new Date(dhakaMs);

  const gYear = dhaka.getUTCFullYear();
  const gMonth = dhaka.getUTCMonth();
  const gDay = dhaka.getUTCDate();
  const weekday = BENGALI_WEEKDAYS[dhaka.getUTCDay()];

  const bangla = getBanglaDate(gYear, gMonth, gDay);

  return `${weekday}, ${toBengaliDigits(gDay)} ${GREGORIAN_MONTHS_BN[gMonth]} ${toBengaliDigits(gYear)} | ${toBengaliDigits(bangla.day)} ${bangla.monthName} ${toBengaliDigits(bangla.year)} বঙ্গাব্দ`;
}

export function formatPublishedDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'আজ প্রকাশিত';
  }
  const dhaka = new Date(date.getTime() + 6 * 60 * 60 * 1000);
  const gYear = dhaka.getUTCFullYear();
  const gMonth = dhaka.getUTCMonth();
  const gDay = dhaka.getUTCDate();
  const hours = String(dhaka.getUTCHours()).padStart(2, '0');
  const minutes = String(dhaka.getUTCMinutes()).padStart(2, '0');

  return `${toBengaliDigits(gDay)} ${GREGORIAN_MONTHS_BN[gMonth]} ${toBengaliDigits(gYear)}, ${toBengaliDigits(hours)}:${toBengaliDigits(minutes)}`;
}

export function estimateReadTimeMinutes(paragraphs: string[]): number {
  const words = paragraphs
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 160));
}

export function formatReadTime(minutes: number): string {
  return `${toBengaliDigits(Math.max(1, Math.round(minutes)))} মিনিটে পড়ুন`;
}

export function formatViewCount(views: number): string {
  return `${toBengaliDigits(views.toLocaleString('en-US').replace(/,/g, ','))} পঠিত`;
}
