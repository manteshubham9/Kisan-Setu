"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LOCALE_CHOSEN_COOKIE,
  LOCALE_COOKIE,
  LOCALE_LABELS,
  LOCALES,
  type AppLocale,
} from "@/i18n/config";
import { getApiClient, setAuthToken } from "@/lib/api";
import { performFullSignOut, setAuthedCookie } from "@/lib/auth/session-actions";
import { useAppStore } from "@/lib/store/app-store";
import {
  DownloadIcon,
  GlobeIcon,
  LogInIcon,
  LogOutIcon,
  SunIcon,
  UserIcon,
  WifiOffIcon,
} from "../ui/Icons";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function LanguageSwitcher({
  locale,
  languageLabel,
  draftTranslation,
}: {
  locale: AppLocale;
  languageLabel: string;
  draftTranslation: string;
}) {
  const router = useRouter();

  const onChange = (nextLocale: AppLocale) => {
    document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
    document.cookie = `${LOCALE_CHOSEN_COOKIE}=1; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };

  const activeMeta = LOCALE_LABELS[locale];

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <label htmlFor="ks-lang-select" className="sr-only">
        {languageLabel}
      </label>
      <div className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] px-3">
        <GlobeIcon className="h-4 w-4 text-[var(--color-primary)]" />
        <select
          id="ks-lang-select"
          value={locale}
          onChange={(e) => onChange(e.target.value as AppLocale)}
          aria-label={languageLabel}
          className="min-h-10 max-w-[175px] bg-transparent pr-1 text-sm font-bold text-[var(--color-text-ink)] focus:outline-none sm:max-w-none"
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
        <span className="rounded-[var(--radius-chip)] border border-[var(--color-stale-border)] bg-[var(--color-stale-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-stale-text)]">
          {draftTranslation}
        </span>
      ) : null}
    </div>
  );
}

export function OutdoorThemeToggle({
  label,
  onLabel,
  offLabel,
  suggestTitle,
  suggestCta,
}: {
  label: string;
  onLabel: string;
  offLabel: string;
  suggestTitle: string;
  suggestCta: string;
}) {
  const outdoorTheme = useAppStore((s) => s.outdoorTheme);
  const toggleOutdoorTheme = useAppStore((s) => s.toggleOutdoorTheme);
  const dismissed = useAppStore((s) => s.outdoorSuggestionDismissed);
  const dismiss = useAppStore((s) => s.dismissOutdoorSuggestion);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={toggleOutdoorTheme}
        aria-pressed={outdoorTheme}
        aria-label={outdoorTheme ? onLabel : offLabel}
        title={label}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] px-3 text-sm font-semibold text-[var(--color-text-ink)] hover:bg-[var(--color-surface-subtle)]"
      >
        <SunIcon className="h-4 w-4 text-[var(--color-primary)]" />
        <span className="hidden sm:inline">{outdoorTheme ? onLabel : offLabel}</span>
      </button>
      {!outdoorTheme && !dismissed ? (
        <span className="hidden items-center gap-1.5 rounded-[var(--radius-chip)] border border-[var(--color-border)] bg-[var(--color-surface-cream)] px-2.5 py-1 text-xs font-medium text-[var(--color-text-ink)] lg:inline-flex">
          <span>{suggestTitle}</span>
          <button
            type="button"
            onClick={() => {
              toggleOutdoorTheme();
              dismiss();
            }}
            className="font-bold text-[var(--color-primary)] underline"
          >
            {suggestCta}
          </button>
        </span>
      ) : null}
    </div>
  );
}

export function AccountHeaderControl({
  signInLabel,
  signOutLabel,
  profileMenuLabel,
  myAccountLabel,
  helperModeLabel,
  sessionExpiredMsg,
}: {
  signInLabel: string;
  signOutLabel: string;
  profileMenuLabel: string;
  myAccountLabel: string;
  helperModeLabel: string;
  sessionExpiredMsg: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const authSession = useAppStore((s) => s.authSession);
  const setUser = useAppStore((s) => s.setUser);
  const setSessionNotice = useAppStore((s) => s.setSessionNotice);
  const [menuOpen, setMenuOpen] = useState(false);

  // Restore persisted session + silent refresh before expiry
  useEffect(() => {
    if (!authSession) return;
    if (authSession.expiresAt <= Date.now()) {
      setAuthedCookie(false);
      setAuthToken(null);
      setUser(null);
      setSessionNotice("expired");
      return;
    }

    if (!user) {
      setUser(authSession.user, Math.max(60, Math.round((authSession.expiresAt - Date.now()) / 1000)));
      setAuthedCookie(true);
    }

    let cancelled = false;
    const msUntilRefresh = Math.max(0, authSession.expiresAt - Date.now() - 5 * 60 * 1000);
    const timer = setTimeout(async () => {
      try {
        const api = await getApiClient();
        const refreshed = await api.refreshSession();
        if (cancelled) return;
        setUser(refreshed.user, refreshed.expiresInSec);
        setAuthedCookie(true);
      } catch {
        if (cancelled) return;
        setAuthedCookie(false);
        setAuthToken(null);
        setUser(null);
        setSessionNotice("expired");
      }
    }, Math.min(msUntilRefresh, 60_000));

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [authSession, user, setUser, setSessionNotice, sessionExpiredMsg]);

  const activeUser = user ?? authSession?.user ?? null;

  if (!activeUser) {
    const nextHref = pathname && pathname !== "/signin" ? `/signin?next=${encodeURIComponent(pathname)}` : "/signin";
    return (
      <Link
        href={nextHref}
        data-testid="header-signin-link"
        className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-input)] bg-[var(--color-primary)] px-3.5 text-sm font-bold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]"
      >
        <LogInIcon className="h-4 w-4" />
        <span>{signInLabel}</span>
      </Link>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((o) => !o)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-input)] border border-[var(--color-primary)] bg-[var(--color-surface-cream)] px-3 text-sm font-bold text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]"
      >
        <UserIcon className="h-4 w-4" />
        <span>{activeUser.maskedPhone}</span>
        <span className="sr-only"> — {profileMenuLabel}</span>
      </button>

      {menuOpen ? (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-52 space-y-1 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-2 shadow-[var(--shadow-sheet)]"
        >
          <Link
            href="/me"
            prefetch={false}
            role="menuitem"
            onClick={() => setMenuOpen(false)}
            className="flex min-h-11 items-center rounded-[var(--radius-input)] px-3 text-sm font-semibold text-[var(--color-text-ink)] hover:bg-[var(--color-surface-cream)]"
          >
            {myAccountLabel}
          </Link>
          <Link
            href="/helper"
            prefetch={false}
            role="menuitem"
            onClick={() => setMenuOpen(false)}
            className="flex min-h-11 items-center rounded-[var(--radius-input)] px-3 text-sm font-semibold text-[var(--color-text-ink)] hover:bg-[var(--color-surface-cream)]"
          >
            {helperModeLabel}
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={async () => {
              setMenuOpen(false);
              await performFullSignOut();
              if (pathname.startsWith("/me") || pathname.startsWith("/helper")) {
                // Full navigation ensures proxy middleware sees cleared auth cookie cleanly
                // eslint-disable-next-line @next/next/no-location-assign-relative-destination
                window.location.assign("/signin");
              } else {
                router.refresh();
              }
            }}
            className="flex min-h-11 w-full items-center gap-2 rounded-[var(--radius-input)] px-3 text-left text-sm font-semibold text-[var(--color-warm)] hover:bg-[var(--color-warm-bg)]"
          >
            <LogOutIcon className="h-4 w-4" />
            <span>{signOutLabel}</span>
          </button>
        </div>
      ) : null}
    </div>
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
