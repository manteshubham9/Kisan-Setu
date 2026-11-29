import type { AppLocale } from "@/i18n/config";

export function getIntlLocale(locale: AppLocale = "en"): string {
  return locale === "en" ? "en-IN" : `${locale}-IN`;
}

export function formatInr(amount: number, locale: AppLocale = "en"): string {
  try {
    return new Intl.NumberFormat(getIntlLocale(locale), {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `₹${Math.round(amount).toLocaleString("en-IN")}`;
  }
}

export function formatIndianNumber(value: number, locale: AppLocale = "en"): string {
  try {
    return new Intl.NumberFormat(getIntlLocale(locale)).format(value);
  } catch {
    return value.toLocaleString("en-IN");
  }
}

export function formatPlainDate(dateInput: string | undefined | null, locale: AppLocale = "en"): string {
  if (!dateInput) return "";
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) {
    return dateInput;
  }
  try {
    return new Intl.DateTimeFormat(getIntlLocale(locale), {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(parsed);
  } catch {
    return dateInput.slice(0, 10);
  }
}

export function pickLocalized(
  text: Record<string, string | undefined> | { en: string; hi?: string; mr?: string } | undefined,
  locale: AppLocale,
): { value: string; isFallback: boolean; isDraft: boolean } {
  if (!text) return { value: "", isFallback: true, isDraft: false };
  const record = text as Record<string, string | undefined>;
  const localized = record[locale];
  if (locale !== "en" && localized) {
    return { value: localized, isFallback: false, isDraft: true };
  }
  return {
    value: record.en ?? "",
    isFallback: locale !== "en",
    isDraft: false,
  };
}
