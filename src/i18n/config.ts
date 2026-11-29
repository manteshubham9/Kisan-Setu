export const LOCALES = [
  "en",
  "as",
  "bn",
  "brx",
  "doi",
  "gu",
  "hi",
  "kn",
  "ks",
  "kok",
  "mai",
  "ml",
  "mni",
  "mr",
  "ne",
  "or",
  "pa",
  "sa",
  "sat",
  "sd",
  "ta",
  "te",
  "ur",
] as const;

export type AppLocale = (typeof LOCALES)[number];

export type LocaleScript =
  | "latin"
  | "devanagari"
  | "bengali"
  | "gujarati"
  | "gurmukhi"
  | "kannada"
  | "malayalam"
  | "oriya"
  | "tamil"
  | "telugu"
  | "arabic"
  | "ol-chiki"
  | "meetei-mayek";

export interface LocaleDescriptor {
  code: AppLocale;
  native: string;
  english: string;
  script: LocaleScript;
  dir: "ltr" | "rtl";
  status: "FINAL" | "DRAFT - NEEDS REVIEW";
}

export const DEFAULT_LOCALE: AppLocale = "en";
export const LOCALE_COOKIE = "kisansetu_locale";
export const LOCALE_CHOSEN_COOKIE = "kisansetu_lang_chosen";
export const AUTH_SESSION_COOKIE = "kisansetu_authed";

export const LOCALE_LABELS: Record<AppLocale, LocaleDescriptor> = {
  en: { code: "en", native: "English", english: "English", script: "latin", dir: "ltr", status: "FINAL" },
  as: { code: "as", native: "অসমীয়া", english: "Assamese", script: "bengali", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  bn: { code: "bn", native: "বাংলা", english: "Bengali", script: "bengali", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  brx: { code: "brx", native: "बड़ो", english: "Bodo", script: "devanagari", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  doi: { code: "doi", native: "डोगरी", english: "Dogri", script: "devanagari", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  gu: { code: "gu", native: "ગુજરાતી", english: "Gujarati", script: "gujarati", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  hi: { code: "hi", native: "हिन्दी", english: "Hindi", script: "devanagari", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  kn: { code: "kn", native: "ಕನ್ನಡ", english: "Kannada", script: "kannada", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  ks: { code: "ks", native: "کٲشُر", english: "Kashmiri", script: "arabic", dir: "rtl", status: "DRAFT - NEEDS REVIEW" },
  kok: { code: "kok", native: "कोंकणी", english: "Konkani", script: "devanagari", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  mai: { code: "mai", native: "मैथिली", english: "Maithili", script: "devanagari", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  ml: { code: "ml", native: "മലയാളം", english: "Malayalam", script: "malayalam", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  mni: { code: "mni", native: "ꯃꯤꯇꯩ ꯂꯣꯟ", english: "Manipuri", script: "meetei-mayek", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  mr: { code: "mr", native: "मराठी", english: "Marathi", script: "devanagari", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  ne: { code: "ne", native: "नेपाली", english: "Nepali", script: "devanagari", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  or: { code: "or", native: "ଓଡ଼ିଆ", english: "Odia", script: "oriya", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  pa: { code: "pa", native: "ਪੰਜਾਬੀ", english: "Punjabi", script: "gurmukhi", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  sa: { code: "sa", native: "संस्कृतम्", english: "Sanskrit", script: "devanagari", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  sat: { code: "sat", native: "ᱥᱟᱱᱛᱟᱲᱤ", english: "Santali", script: "ol-chiki", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  sd: { code: "sd", native: "سنڌي", english: "Sindhi", script: "arabic", dir: "rtl", status: "DRAFT - NEEDS REVIEW" },
  ta: { code: "ta", native: "தமிழ்", english: "Tamil", script: "tamil", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  te: { code: "te", native: "తెలుగు", english: "Telugu", script: "telugu", dir: "ltr", status: "DRAFT - NEEDS REVIEW" },
  ur: { code: "ur", native: "اردو", english: "Urdu", script: "arabic", dir: "rtl", status: "DRAFT - NEEDS REVIEW" },
};

const LOCALE_SET = new Set<string>(LOCALES);

export function normalizeLocale(value: string | undefined | null): AppLocale {
  if (value && LOCALE_SET.has(value)) {
    return value as AppLocale;
  }
  return DEFAULT_LOCALE;
}

export function getSpeechRecognitionLang(locale: AppLocale): string {
  const bcp47: Partial<Record<AppLocale, string>> = {
    en: "en-IN",
    hi: "hi-IN",
    mr: "mr-IN",
    bn: "bn-IN",
    gu: "gu-IN",
    kn: "kn-IN",
    ml: "ml-IN",
    or: "or-IN",
    pa: "pa-IN",
    ta: "ta-IN",
    te: "te-IN",
    ur: "ur-IN",
    as: "as-IN",
    ne: "ne-NP",
  };
  return bcp47[locale] ?? `${locale}-IN`;
}
