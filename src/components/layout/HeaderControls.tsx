"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LOCALE_COOKIE, LOCALE_LABELS, LOCALES, type AppLocale } from "@/i18n/config";
import { useAppStore } from "@/lib/store/app-store";
import { DownloadIcon, GlobeIcon, SunIcon, WifiOffIcon } from "../ui/Icons";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function LanguageSwitcher({
  locale,
  languageLabel,
  draftBadge,
  draftTranslation,
}: {
  locale: AppLocale;
  languageLabel: string;
  draftBadge: string;
  draftTranslation: string;
}) {
  const router = useRouter();

  const onChange = (nextLocale: AppLocale) => {
    document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };

  const activeMeta = LOCALE_LABELS[locale];

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <label htmlFor="ks-lang-select" className="sr-only">
        {languageLabel}
      </label>
      <div className="inline-flex min-h-11 items-center gap-1 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] px-2.5">
        <GlobeIcon className="h-4 w-4 text-[var(--color-primary)]" />
        <select
          id="ks-lang-select"
          value={locale}
          onChange={(e) => onChange(e.target.value as AppLocale)}
          aria-label={languageLabel}
          className="min-h-10 bg-transparent pr-1 text-sm font-semibold text-[var(--color-text-ink)] focus:outline-none"
        >
          {LOCALES.map((code) => {
            const meta = LOCALE_LABELS[code];
            return (
              <option key={code} value={code}>
                {meta.status === "FINAL" ? meta.native : `${meta.native} — ${draftTranslation}`}
              </option>
            );
          })}
        </select>
      </div>
      {activeMeta.status !== "FINAL" ? (
        <span className="rounded border border-[var(--color-stale-border)] bg-[var(--color-stale-bg)] px-2 py-0.5 text-xs font-semibold text-[var(--color-stale-text)]">
          {draftBadge}
        </span>
      ) : null}
    </div>
  );
}

export function OutdoorThemeToggle({
  label,
  onLabel,
  offLabel,
}: {
  label: string;
  onLabel: string;
  offLabel: string;
}) {
  const outdoorTheme = useAppStore((s) => s.outdoorTheme);
  const toggleOutdoorTheme = useAppStore((s) => s.toggleOutdoorTheme);

  return (
    <button
      type="button"
      onClick={toggleOutdoorTheme}
      aria-pressed={outdoorTheme}
      title={label}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] px-3 text-sm font-semibold text-[var(--color-text-ink)] hover:bg-[var(--color-surface-subtle)]"
    >
      <SunIcon className="h-4 w-4 text-[var(--color-primary)]" />
      <span className="hidden sm:inline">{outdoorTheme ? onLabel : offLabel}</span>
    </button>
  );
}

export function OfflineStatusBanner({
  offlineText,
  tagline,
  installLabel,
}: {
  offlineText: string;
  tagline: string;
  installLabel: string;
}) {
  const [offline, setOffline] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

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
          <WifiOffIcon className="h-4 w-4 shrink-0" />
          <span>{offlineText}</span>
        </div>
      ) : null}
      {installPrompt ? (
        <div className="flex items-center justify-between gap-2 bg-[var(--color-surface-subtle)] px-4 py-2 text-sm text-[var(--color-text-ink)]">
          <span>{tagline}</span>
          <button
            type="button"
            onClick={async () => {
              await installPrompt.prompt();
              await installPrompt.userChoice;
              setInstallPrompt(null);
            }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-input)] bg-[var(--color-primary)] px-3 py-1.5 text-sm font-semibold text-[var(--color-on-primary)]"
          >
            <DownloadIcon className="h-4 w-4" />
            <span>{installLabel}</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
