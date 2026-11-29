import type { ReactNode } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import type { AbstractIntlMessages } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { LOCALE_CHOSEN_COOKIE, type AppLocale } from "@/i18n/config";
import { isMockMode } from "@/lib/env";
import { FloatingSahayak } from "../assistant/FloatingSahayak";
import { BridgeArchLogo } from "../ui/BridgeArchLogo";
import { PhoneCallIcon, ShieldAlertIcon } from "../ui/Icons";
import {
  AccountHeaderControl,
  LanguageSwitcher,
  OfflineStatusBanner,
  OutdoorThemeToggle,
} from "./HeaderControls";
import { LanguageChooserBanner } from "./LanguageChooserBanner";
import { MobileBottomNav } from "./MobileBottomNav";

export async function SiteShell({ children }: { children: ReactNode }) {
  const t = await getTranslations("common");
  const nav = await getTranslations("nav");
  const ta = await getTranslations("assistant");
  const authT = await getTranslations("auth");
  const locale = (await getLocale()) as AppLocale;
  const allMessages = await getMessages();
  const drawerMessages: AbstractIntlMessages = {
    ...(allMessages.common ? { common: allMessages.common } : {}),
    ...(allMessages.assistant ? { assistant: allMessages.assistant } : {}),
    ...(allMessages.externalLink ? { externalLink: allMessages.externalLink } : {}),
  };
  const mock = isMockMode();
  const cookieStore = await cookies();
  const langChosen = cookieStore.get(LOCALE_CHOSEN_COOKIE)?.value === "1";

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
            <BridgeArchLogo className="h-9 w-9 shrink-0" />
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
              draftTranslation={t("draftTranslation")}
            />
            <OutdoorThemeToggle
              label={t("outdoorMode")}
              onLabel={t("outdoorModeOn")}
              offLabel={t("outdoorModeOff")}
              suggestTitle={t("outdoorSuggestTitle")}
              suggestCta={t("outdoorSuggestCta")}
            />
            <AccountHeaderControl
              signInLabel={t("signIn")}
              signOutLabel={t("signOut")}
              profileMenuLabel={t("profileMenuLabel")}
              myAccountLabel={nav("myAccount")}
              helperModeLabel={nav("helperMode")}
              sessionExpiredMsg={authT("sessionExpired")}
            />
            <Link
              href="/help"
              className="hidden min-h-11 items-center gap-1.5 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-sand)] px-3 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)] sm:inline-flex"
            >
              <PhoneCallIcon className="h-4 w-4" />
              <span>{t("helplineShort")}</span>
            </Link>
          </div>
        </div>

        <nav
          aria-label="Primary"
          className="hidden border-t border-[var(--color-border)] bg-[var(--color-surface-cream)] md:block"
        >
          <div className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-4 py-1.5">
            {[
              { href: "/", label: nav("home") },
              { href: "/schemes", label: nav("schemes") },
              { href: "/check", label: nav("check") },
              { href: "/states", label: nav("states") },
              { href: "/assistant", label: nav("assistant") },
              { href: "/me", label: nav("myAccount") },
              { href: "/helper", label: nav("helperMode") },
              { href: "/trust", label: nav("trust") },
              { href: "/help", label: nav("help") },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                prefetch={item.href === "/me" || item.href === "/helper" ? false : undefined}
                className="inline-flex min-h-11 shrink-0 items-center rounded-[var(--radius-input)] px-3 py-1.5 text-sm font-semibold text-[var(--color-text-ink)] hover:bg-[var(--color-surface-white)] hover:text-[var(--color-primary)]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      </header>

      <LanguageChooserBanner
        initiallyOpen={!langChosen}
        title={t("languageChooserTitle")}
        subtitle={t("languageChooserSubtitle")}
        continueLabel={t("languageChooserContinue")}
        draftLabel={t("draftTranslation")}
        closeLabel={t("close")}
      />

      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 md:pb-8">
        {children}
      </main>

      <footer className="no-print border-t border-[var(--color-border)] bg-[var(--color-surface-white)] px-4 py-8 pb-28 text-sm text-[var(--color-text-muted)] md:pb-10">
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
            <Link href="/assistant" className="hover:underline">{nav("assistant")}</Link>
            <Link href="/about" className="hover:underline">About</Link>
            <Link href="/privacy" className="hover:underline">Privacy & Data Care</Link>
            <Link href="/terms" className="hover:underline">Terms</Link>
            <Link href="/accessibility" className="hover:underline">Accessibility</Link>
          </div>
        </div>
      </footer>

      <MobileBottomNav
        labels={{
          home: nav("home"),
          schemes: nav("schemes"),
          check: nav("check"),
          mySpace: nav("myAccount"),
          help: nav("help"),
        }}
        signInLabel={t("signIn")}
      />

      <FloatingSahayak
        ctaLabel={ta("floatingCta")}
        locale={locale}
        messages={drawerMessages}
      />
    </div>
  );
}
