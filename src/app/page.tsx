import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import type { AppLocale } from "@/i18n/config";
import { getApiClient } from "@/lib/api";
import { INDIAN_STATES_AND_UTS } from "@/lib/data/indian-states";
import { formatPlainDate, pickLocalized } from "@/lib/format";
import { HomeResumeCard, HomeStateSelector } from "@/components/home/HomeClientWidgets";
import { SchemeCardServer } from "@/components/schemes/SchemeCardServer";
import { VoiceSearchBar } from "@/components/schemes/VoiceSearchBar";
import { CheckCircleIcon, PhoneCallIcon } from "@/components/ui/Icons";
import {
  HeroFarmIllustration,
  NeedDairyIllustration,
  NeedIncomeIllustration,
  NeedInsuranceIllustration,
  NeedIrrigationIllustration,
  NeedLandTenantIllustration,
  NeedTractorIllustration,
} from "@/components/ui/Illustrations";

export const revalidate = 3600;

export default async function HomePage() {
  const t = await getTranslations("home");
  const tc = await getTranslations("common");
  const ts = await getTranslations("schemes");
  const tt = await getTranslations("trust");
  const locale = (await getLocale()) as AppLocale;
  const api = await getApiClient();

  const [schemesPage, contacts] = await Promise.all([
    api.getSchemes({ limit: 4 }),
    api.getContacts(),
  ]);

  const closingSoon = schemesPage.items.slice(0, 3);
  const nationalHelpline = contacts.find((c) => c.scope === "NATIONAL") ?? contacts[0];
  const stateOptions = INDIAN_STATES_AND_UTS.map(({ code, name }) => ({ code, name }));

  const needs = [
    { href: "/schemes?sector=income_support", label: t("needIncome"), Illustration: NeedIncomeIllustration },
    { href: "/schemes?sector=irrigation", label: t("needIrrigation"), Illustration: NeedIrrigationIllustration },
    { href: "/schemes?sector=mechanization", label: t("needMechanization"), Illustration: NeedTractorIllustration },
    { href: "/schemes?sector=crop_insurance", label: t("needInsurance"), Illustration: NeedInsuranceIllustration },
    { href: "/schemes?sector=dairy_allied", label: t("needAllied"), Illustration: NeedDairyIllustration },
    { href: "/schemes?sector=soil_inputs", label: t("needTenant"), Illustration: NeedLandTenantIllustration },
  ];

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border)] bg-gradient-to-br from-[var(--color-hero-from)] to-[var(--color-hero-to)] p-5 text-[var(--color-on-primary)] shadow-[var(--shadow-card)] sm:p-8">
        <div className="grid items-center gap-6 lg:grid-cols-[1.25fr_0.95fr]">
          <div className="space-y-5">
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
              {t("heroTitle")}
            </h1>
            <p className="text-lg opacity-95">{t("heroSubtitle")}</p>

            <div className="rounded-[var(--radius-card)] bg-[var(--color-surface-white)] p-4 text-[var(--color-text-ink)] shadow-[var(--shadow-card)] space-y-3">
              <HomeStateSelector
                states={stateOptions}
                stateLabel={t("stateLabel")}
                allStatesOption={tc("allStatesOption")}
              />
              <VoiceSearchBar
                locale={locale}
                placeholder={t("searchPlaceholder")}
                searchLabel={t("searchButton")}
                voiceSearchLabel={tc("voiceSearch")}
                voiceListeningLabel={tc("voiceListening")}
              />
            </div>

            <div className="grid gap-3 pt-1 sm:grid-cols-3">
              <Link
                href="/check"
                className="inline-flex min-h-14 items-center justify-center rounded-[var(--radius-input)] bg-[var(--color-accent)] px-4 py-3 text-center text-base font-bold text-[var(--color-on-accent)] hover:brightness-95"
              >
                {t("ctaFindForMe")}
              </Link>
              <Link
                href="/check"
                className="inline-flex min-h-14 items-center justify-center rounded-[var(--radius-input)] bg-[var(--color-surface-white)] px-4 py-3 text-center text-base font-bold text-[var(--color-primary)] hover:bg-[var(--color-surface-cream)]"
              >
                {t("ctaCheckEligibility")}
              </Link>
              <a
                href="#browse-by-need"
                className="inline-flex min-h-14 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-surface-white)] bg-transparent px-4 py-3 text-center text-base font-bold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]"
              >
                {t("ctaBrowseByNeed")}
              </a>
            </div>
          </div>

          <div className="rounded-[var(--radius-card)] bg-[var(--color-surface-white)] p-2 shadow-[var(--shadow-card)]">
            <HeroFarmIllustration className="h-auto w-full" />
          </div>
        </div>
      </section>

      <HomeResumeCard
        resumeCardTitle={t("resumeCardTitle")}
        resumeCheckCta={t("resumeCheckCta")}
        resumeAppsCta={t("resumeAppsCta")}
      />

      <section id="browse-by-need" className="space-y-4">
        <h2 className="text-2xl font-bold text-[var(--color-text-ink)]">
          {t("needCategoriesTitle")}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {needs.map(({ href, label, Illustration }) => (
            <Link
              key={label}
              href={href}
              className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-4 text-center font-semibold text-[var(--color-text-ink)] shadow-[var(--shadow-card)] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-cream)]"
            >
              <Illustration className="h-12 w-12" />
              <span className="text-sm leading-tight">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold text-[var(--color-text-ink)]">
            {t("closingSoonTitle")}
          </h2>
          <Link
            href="/schemes"
            className="inline-flex min-h-11 items-center font-semibold text-[var(--color-primary)] hover:underline"
          >
            {t("ctaBrowseByNeed")} →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {closingSoon.map((scheme) => (
            <SchemeCardServer
              key={scheme.id}
              scheme={scheme}
              locale={locale}
              labels={{
                viewDetail: ts("viewDetail"),
                save: tc("save"),
                saved: tc("saved"),
                ongoingLabel: ts("ongoingLabel"),
                deadlineShort: scheme.deadline
                  ? ts("deadlineLabelShort", { date: formatPlainDate(scheme.deadline, locale) })
                  : "",
                classLabel: tt(`classes.${scheme.trust.class}`),
                stateLabel: tt(`states.${scheme.trust.verificationState}`),
                staleLabel: tt("states.STALE"),
                staleWarning: tt("staleWarning", {
                  date: formatPlainDate(scheme.trust.verifiedAt, locale) || "earlier",
                }),
                notVerifiedBanner: tc("notVerifiedBanner"),
                viewSources: tt("viewSources", { count: scheme.trust.sources.length }),
                checkedDateText: scheme.trust.verifiedAt
                  ? tt("verifiedMeta", { date: formatPlainDate(scheme.trust.verifiedAt, locale) })
                  : "",
              }}
            />
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-2 text-[var(--color-trust-verified-text)]">
            <CheckCircleIcon className="h-6 w-6 shrink-0" />
            <h2 className="text-xl font-bold text-[var(--color-text-ink)]">
              {t("trustStripTitle")}
            </h2>
          </div>
          <p className="text-base text-[var(--color-text-muted)]">{t("trustStripBody")}</p>
          <Link
            href="/trust"
            className="inline-flex min-h-11 items-center font-semibold text-[var(--color-primary)] hover:underline"
          >
            {t("learnTrustCta")} →
          </Link>
        </div>

        <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-2 text-[var(--color-primary)]">
            <PhoneCallIcon className="h-6 w-6 shrink-0" />
            <h2 className="text-xl font-bold text-[var(--color-text-ink)]">
              {tc("helplineShort")}
            </h2>
          </div>
          {nationalHelpline ? (
            <div className="space-y-1">
              <p className="font-semibold text-[var(--color-text-ink)]">
                {pickLocalized(nationalHelpline.name, locale).value}
              </p>
              <p className="text-lg font-bold text-[var(--color-primary)]">
                {nationalHelpline.phone}
              </p>
              <p className="text-sm text-[var(--color-text-muted)]">
                {pickLocalized(nationalHelpline.hours, locale).value}
              </p>
            </div>
          ) : null}
          <Link
            href="/help"
            className="inline-flex min-h-11 items-center font-semibold text-[var(--color-primary)] hover:underline"
          >
            {tc("helplineShort")} & Help →
          </Link>
        </div>
      </section>
    </div>
  );
}
