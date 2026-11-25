import Link from "next/link";
import {
  CheckCircle2,
  Droplets,
  IndianRupee,
  PhoneCall,
  ShieldCheck,
  Sprout,
  Tractor,
  Users,
} from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import type { AppLocale } from "@/i18n/config";
import { getApiClient } from "@/lib/api";
import { pickLocalized } from "@/lib/format";
import { HomeResumeCard, HomeStateSelector } from "@/components/home/HomeClientWidgets";
import { SchemeCard } from "@/components/schemes/SchemeCard";
import { VoiceSearchBar } from "@/components/schemes/VoiceSearchBar";

export default async function HomePage() {
  const t = await getTranslations("home");
  const tc = await getTranslations("common");
  const locale = (await getLocale()) as AppLocale;
  const api = await getApiClient();

  const [schemesPage, contacts] = await Promise.all([
    api.getSchemes({ limit: 4 }),
    api.getContacts(),
  ]);

  const closingSoon = schemesPage.items.slice(0, 3);
  const nationalHelpline = contacts.find((c) => c.scope === "NATIONAL") ?? contacts[0];

  const needs = [
    { href: "/schemes?sector=income_support", label: t("needIncome"), Icon: IndianRupee },
    { href: "/schemes?sector=irrigation", label: t("needIrrigation"), Icon: Droplets },
    { href: "/schemes?sector=mechanization", label: t("needMechanization"), Icon: Tractor },
    { href: "/schemes?sector=crop_insurance", label: t("needInsurance"), Icon: ShieldCheck },
    { href: "/schemes?sector=dairy_allied", label: t("needAllied"), Icon: Sprout },
    { href: "/schemes?sector=soil_inputs", label: t("needTenant"), Icon: Users },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)] sm:p-8">
        <div className="max-w-3xl space-y-5">
          <h1 className="text-3xl font-bold leading-tight text-[var(--color-text-ink)] sm:text-4xl">
            {t("heroTitle")}
          </h1>
          <p className="text-lg text-[var(--color-text-muted)]">{t("heroSubtitle")}</p>

          <HomeStateSelector />
          <VoiceSearchBar />

          <div className="grid gap-3 pt-2 sm:grid-cols-3">
            <Link
              href="/check"
              className="inline-flex min-h-14 items-center justify-center rounded-[var(--radius-input)] bg-[var(--color-primary)] px-4 py-3 text-center text-base font-bold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]"
            >
              {t("ctaFindForMe")}
            </Link>
            <Link
              href="/check"
              className="inline-flex min-h-14 items-center justify-center rounded-[var(--radius-input)] bg-[var(--color-accent)] px-4 py-3 text-center text-base font-bold text-[var(--color-on-accent)] hover:brightness-95"
            >
              {t("ctaCheckEligibility")}
            </Link>
            <a
              href="#browse-by-need"
              className="inline-flex min-h-14 items-center justify-center rounded-[var(--radius-input)] border-2 border-[var(--color-primary)] bg-[var(--color-surface-white)] px-4 py-3 text-center text-base font-bold text-[var(--color-text-ink)] hover:bg-[var(--color-surface-subtle)]"
            >
              {t("ctaBrowseByNeed")}
            </a>
          </div>
        </div>
      </section>

      <HomeResumeCard />

      <section id="browse-by-need" className="space-y-4">
        <h2 className="text-2xl font-bold text-[var(--color-text-ink)]">
          {t("needCategoriesTitle")}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {needs.map(({ href, label, Icon }) => (
            <Link
              key={label}
              href={href}
              className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-4 text-center font-semibold text-[var(--color-text-ink)] shadow-[var(--shadow-card)] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]"
            >
              <Icon className="h-7 w-7 text-[var(--color-primary)]" aria-hidden="true" />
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
            <SchemeCard key={scheme.id} scheme={scheme} />
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-2 text-[var(--color-trust-verified-text)]">
            <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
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
            <PhoneCall className="h-6 w-6 shrink-0" aria-hidden="true" />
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
            {tc("helplineShort")} & FAQ →
          </Link>
        </div>
      </section>
    </div>
  );
}
