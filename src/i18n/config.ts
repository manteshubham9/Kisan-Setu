export const LOCALES = ["en", "hi", "mr"] as const;
export type AppLocale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: AppLocale = "en";
export const LOCALE_COOKIE = "kisansetu_locale";

export const LOCALE_LABELS: Record<AppLocale, { native: string; status: "FINAL" | "DRAFT - NEEDS REVIEW" }> = {
  en: { native: "English", status: "FINAL" },
  hi: { native: "हिन्दी", status: "DRAFT - NEEDS REVIEW" },
  mr: { native: "मराठी", status: "DRAFT - NEEDS REVIEW" },
};

export function normalizeLocale(value: string | undefined | null): AppLocale {
  if (value === "hi" || value === "mr" || value === "en") {
    return value;
  }
  return DEFAULT_LOCALE;
}
