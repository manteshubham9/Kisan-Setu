import Link from "next/link";
import type { AppLocale } from "@/i18n/config";
import type { SchemeSummary } from "@/lib/api/types";
import { getStateDisplayName } from "@/lib/data/indian-states";
import { pickLocalized } from "@/lib/format";
import { Chip } from "../ui/Chip";
import { CalendarIcon } from "../ui/Icons";
import { TrustBadgeView } from "../trust/TrustBadgeView";
import { VerificationBannerView } from "../trust/VerificationBannerView";
import { SchemeSaveButton } from "./SchemeSaveButton";

export interface SchemeCardServerLabels {
  viewDetail: string;
  save: string;
  saved: string;
  ongoingLabel: string;
  deadlineShort: string;
  classLabel: string;
  stateLabel: string;
  staleLabel: string;
  staleWarning: string;
  notVerifiedBanner: string;
  viewSources: string;
  checkedDateText?: string;
}

const FRIENDLY_STATUS: Record<string, string> = {
  OPEN: "Open for applications",
  ONGOING: "Open all year",
  UPCOMING: "Opening soon",
  CLOSED: "Closed",
  DISCONTINUED: "Ended",
};

export function SchemeCardServer({
  scheme,
  locale,
  labels,
}: {
  scheme: SchemeSummary;
  locale: AppLocale;
  labels: SchemeCardServerLabels;
}) {
  const titlePick = pickLocalized(scheme.title, locale);
  const benefitPick = pickLocalized(scheme.oneLineBenefit, locale);
  const isUnverified =
    scheme.trust.verificationState === "UNVERIFIED" ||
    scheme.trust.verificationState === "UNDER_REVIEW" ||
    scheme.trust.verificationState === "WITHDRAWN";

  const scopeLabel =
    scheme.level === "CENTRAL" && !scheme.stateCode
      ? "Central · All India"
      : scheme.stateCode
        ? getStateDisplayName(scheme.stateCode)
        : "State scheme";

  return (
    <article className="flex flex-col justify-between gap-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)]">
      <div className="space-y-3">
        {isUnverified || scheme.trust.verificationState === "STALE" ? (
          <VerificationBannerView
            verificationState={scheme.trust.verificationState}
            staleMessage={labels.staleWarning}
            notVerifiedMessage={labels.notVerifiedBanner}
          />
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <Chip variant={scheme.level === "CENTRAL" ? "primary" : "neutral"}>
            {scopeLabel}
          </Chip>
          <Chip variant={scheme.status === "OPEN" ? "accent" : "neutral"}>
            {FRIENDLY_STATUS[scheme.status] ?? scheme.status}
          </Chip>
          {scheme.deadline ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-warm)]">
              <CalendarIcon className="h-3.5 w-3.5" />
              {labels.deadlineShort}
            </span>
          ) : (
            <span className="text-xs text-[var(--color-text-muted)]">
              {labels.ongoingLabel}
            </span>
          )}
        </div>

        <div>
          <h3 className="text-lg font-bold leading-snug text-[var(--color-text-ink)]">
            <Link
              href={`/schemes/${scheme.slug}`}
              className="hover:text-[var(--color-primary)] hover:underline"
            >
              {titlePick.value}
            </Link>
          </h3>
          {locale !== "en" && titlePick.value !== scheme.title.en ? (
            <p className="text-xs text-[var(--color-text-muted)]">{scheme.title.en}</p>
          ) : null}
          <p className="mt-1.5 text-base text-[var(--color-text-muted)]">{benefitPick.value}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <TrustBadgeView
            trust={scheme.trust}
            classLabel={labels.classLabel}
            stateLabel={labels.stateLabel}
            staleLabel={labels.staleLabel}
            checkedMetaText={labels.checkedDateText}
          />
          <Link
            href={`/schemes/${scheme.slug}?tab=sources`}
            className="inline-flex min-h-11 items-center rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-sand)] px-3 py-1.5 text-sm font-medium text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)] hover:underline"
          >
            {labels.viewSources}
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3">
        <Link
          href={`/schemes/${scheme.slug}`}
          className="inline-flex min-h-12 items-center justify-center rounded-[var(--radius-input)] bg-[var(--color-primary)] px-4 py-2 text-base font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]"
        >
          {labels.viewDetail}
        </Link>

        <SchemeSaveButton
          schemeId={scheme.id}
          slug={scheme.slug}
          titleEn={scheme.title.en}
          titleHi={scheme.title.hi}
          titleMr={scheme.title.mr}
          saveLabel={labels.save}
          savedLabel={labels.saved}
        />
      </div>
    </article>
  );
}
