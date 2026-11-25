"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Globe, Sun, WifiOff } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { LOCALE_COOKIE, LOCALE_LABELS, LOCALES, type AppLocale } from "@/i18n/config";
import { useAppStore } from "@/lib/store/app-store";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function LanguageSwitcher() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("common");
  const router = useRouter();

  const onChange = (nextLocale: AppLocale) => {
    document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };

  const activeMeta = LOCALE_LABELS[locale];

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <label htmlFor="ks-lang-select" className="sr-only">
        {t("languageLabel")}
      </label>
      <div className="inline-flex min-h-11 items-center gap-1 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] px-2.5">
        <Globe className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
        <select
          id="ks-lang-select"
          value={locale}
          onChange={(e) => onChange(e.target.value as AppLocale)}
          aria-label={t("languageLabel")}
          className="min-h-10 bg-transparent pr-1 text-sm font-semibold text-[var(--color-text-ink)] focus:outline-none"
        >
          {LOCALES.map((code) => (
            <option key={code} value={code}>
              {LOCALE_LABELS[code].native}
            </option>
          ))}
        </select>
      </div>
      {activeMeta.status !== "FINAL" ? (
        <span className="rounded bg-[var(--color-stale-bg)] px-2 py-0.5 text-xs font-semibold text-[var(--color-stale-text)] border border-[var(--color-stale-border)]">
          {t("draftBadge")}
        </span>
      ) : null}
    </div>
  );
}

export function OutdoorThemeToggle() {
  const outdoorTheme = useAppStore((s) => s.outdoorTheme);
  const toggleOutdoorTheme = useAppStore((s) => s.toggleOutdoorTheme);
  const t = useTranslations("common");

  return (
    <button
      type="button"
      onClick={toggleOutdoorTheme}
      aria-pressed={outdoorTheme}
      title={t("outdoorMode")}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] px-3 text-sm font-semibold text-[var(--color-text-ink)] hover:bg-[var(--color-surface-subtle)]"
    >
      <Sun className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
      <span className="hidden sm:inline">
        {outdoorTheme ? t("outdoorModeOn") : t("outdoorModeOff")}
      </span>
    </button>
  );
}

export function OfflineStatusBanner() {
  const [offline, setOffline] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const t = useTranslations("common");

  useEffect(() => {
    const syncStatus = () => setOffline(!navigator.onLine);
    syncStatus();
    window.addEventListener("online", syncStatus);
    window.addEventListener("offline", syncStatus);

    const onInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onInstall);

    return () => {
      window.removeEventListener("online", syncStatus);
      window.removeEventListener("offline", syncStatus);
      window.removeEventListener("beforeinstallprompt", onInstall);
    };
  }, []);

  if (!offline && !installPrompt) return null;

  return (
    <div className="space-y-1">
      {offline ? (
        <div
          role="status"
          className="flex items-center justify-center gap-2 bg-[var(--color-text-ink)] px-4 py-2 text-sm font-medium text-[var(--color-surface-white)]"
        >
          <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t("offlineBanner")}</span>
        </div>
      ) : null}
      {installPrompt ? (
        <div className="flex items-center justify-between gap-2 bg-[var(--color-surface-subtle)] px-4 py-2 text-sm text-[var(--color-text-ink)]">
          <span>{t("tagline")}</span>
          <button
            type="button"
            onClick={async () => {
              await installPrompt.prompt();
              await installPrompt.userChoice;
              setInstallPrompt(null);
            }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-input)] bg-[var(--color-primary)] px-3 py-1.5 text-sm font-semibold text-[var(--color-on-primary)]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{t("installApp")}</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
