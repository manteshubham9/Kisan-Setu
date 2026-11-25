import type { ReactNode } from "react";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import type { AppLocale } from "@/i18n/config";
import { isMockMode } from "@/lib/env";
import { BridgeArchLogo } from "../ui/BridgeArchLogo";
import { PhoneCallIcon, ShieldAlertIcon } from "../ui/Icons";
import { LanguageSwitcher, OfflineStatusBanner, OutdoorThemeToggle } from "./HeaderControls";

export async function SiteShell({ children }: { children: ReactNode }) {
  const t = await getTranslations("common");
  const nav = await getTranslations("nav");
  const locale = (await getLocale()) as AppLocale;
  const mock = isMockMode();

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-[var(--color-accent)] focus:px-4 focus:py-2 focus:font-bold focus:text-[var(--color-on-accent)]"
      >
        {t("skipToMain")}
      </a>

      {mock ? (
        <div
          role="note"
          data-testid="sample-mode-banner"
          className="no-print flex items-center justify-center gap-2 bg-[var(--color-accent)] px-4 py-2 text-center text-sm font-bold text-[var(--color-on-accent)]"
        >
          <ShieldAlertIcon className="h-4 w-4 shrink-0" />
          <span>{t("sampleModeBanner")}</span>
        </div>
      ) : null}

      <div className="no-print">
        <OfflineStatusBanner
          offlineText={t("offlineBanner")}
          tagline={t("tagline")}
          installLabel={t("installApp")}
        />
      </div>

      <header className="no-print border-b border-[var(--color-border)] bg-[var(--color-surface-white)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link
            href="/"
            className="flex min-h-12 items-center gap-2.5 text-[var(--color-primary)]"
          >
            <BridgeArchLogo className="h-8 w-8 shrink-0" />
            <span>
              <span className="block text-xl font-bold leading-none text-[var(--color-text-ink)]">
                {t("brandName")}
              </span>
              <span className="block text-xs text-[var(--color-text-muted)]">
                {t("tagline")}
              </span>
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <LanguageSwitcher
              locale={locale}
              languageLabel={t("languageLabel")}
              draftBadge={t("draftBadge")}
              draftTranslation={t("draftTranslation")}
            />
            <OutdoorThemeToggle
              label={t("outdoorMode")}
              onLabel={t("outdoorModeOn")}
              offLabel={t("outdoorModeOff")}
            />
            <Link
              href="/help"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-sand)] px-3 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]"
            >
              <PhoneCallIcon className="h-4 w-4" />
              <span>{t("helplineShort")}</span>
            </Link>
          </div>
        </div>

        <nav
          aria-label="Primary"
          className="border-t border-[var(--color-border)] bg-[var(--color-surface-sand)]"
        >
          <div className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-4 py-1.5">
            {[
              { href: "/", label: nav("home") },
              { href: "/schemes", label: nav("schemes") },
              { href: "/check", label: nav("check") },
              { href: "/states", label: nav("states") },
              { href: "/me", label: nav("myAccount") },
              { href: "/helper", label: nav("helperMode") },
              { href: "/trust", label: nav("trust") },
              { href: "/help", label: nav("help") },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 shrink-0 items-center rounded-[var(--radius-input)] px-3 py-1.5 text-sm font-semibold text-[var(--color-text-ink)] hover:bg-[var(--color-surface-white)] hover:text-[var(--color-primary)]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      </header>

      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {children}
      </main>

      <footer className="no-print border-t border-[var(--color-border)] bg-[var(--color-surface-white)] px-4 py-8 text-sm text-[var(--color-text-muted)]">
        <div className="mx-auto max-w-6xl space-y-4">
          <p className="font-semibold text-[var(--color-text-ink)]">
            {t("notGovtDisclaimer")}
          </p>
          <p className="text-xs font-medium text-[var(--color-warm)]">
            {t("antiFraudWarning")}
          </p>
          <div className="flex flex-wrap gap-4 pt-1 font-medium text-[var(--color-primary)]">
            <Link href="/trust" className="hover:underline">{nav("trust")}</Link>
            <Link href="/coverage" className="hover:underline">{nav("coverage")}</Link>
            <Link href="/states" className="hover:underline">{nav("states")}</Link>
            <Link href="/about" className="hover:underline">About</Link>
            <Link href="/privacy" className="hover:underline">Privacy (DPDP)</Link>
            <Link href="/terms" className="hover:underline">Terms</Link>
            <Link href="/accessibility" className="hover:underline">Accessibility</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
