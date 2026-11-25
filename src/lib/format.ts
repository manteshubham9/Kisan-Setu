import type { AppLocale } from "@/i18n/config";

export function formatInr(amount: number, locale: AppLocale = "en"): string {
  const intlLocale = locale === "hi" ? "hi-IN" : locale === "mr" ? "mr-IN" : "en-IN";
  return new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatIndianNumber(value: number, locale: AppLocale = "en"): string {
  const intlLocale = locale === "hi" ? "hi-IN" : locale === "mr" ? "mr-IN" : "en-IN";
  return new Intl.NumberFormat(intlLocale).format(value);
}

export function pickLocalized(
  text: { en: string; hi?: string; mr?: string } | undefined,
  locale: AppLocale,
): { value: string; isFallback: boolean; isDraft: boolean } {
  if (!text) return { value: "", isFallback: true, isDraft: false };
  if (locale === "hi" && text.hi) {
    return { value: text.hi, isFallback: false, isDraft: true };
  }
  if (locale === "mr" && text.mr) {
    return { value: text.mr, isFallback: false, isDraft: true };
  }
  return {
    value: text.en,
    isFallback: locale !== "en",
    isDraft: false,
  };
}
