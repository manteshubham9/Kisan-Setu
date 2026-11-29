"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import type { SchemeSummary } from "@/lib/api/types";
import { getStateDisplayName } from "@/lib/data/indian-states";
import { formatPlainDate, pickLocalized } from "@/lib/format";
import { useAppStore } from "@/lib/store/app-store";
import { Chip } from "../ui/Chip";
import { BookmarkCheckIcon, BookmarkIcon, CalendarIcon, SparklesIcon } from "../ui/Icons";
import { SourceDrawer } from "../trust/SourceDrawer";
import { TrustBadge } from "../trust/TrustBadge";
import { VerificationBanner } from "../trust/VerificationBanner";

const FRIENDLY_STATUS: Record<string, string> = {
  OPEN: "Open for applications",
  ONGOING: "Open all year",
  UPCOMING: "Opening soon",
  CLOSED: "Closed",
  DISCONTINUED: "Ended",
};

export function SchemeCard({ scheme }: { scheme: SchemeSummary }) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("schemes");
  const tc = useTranslations("common");

  const savedSchemes = useAppStore((s) => s.savedSchemes);
  const toggleSaveScheme = useAppStore((s) => s.toggleSaveScheme);
  const seenVersion = useAppStore((s) => s.seenSchemeVersions[scheme.id]);
  const isSaved = savedSchemes.some((s) => s.schemeId === scheme.id);

  const titlePick = pickLocalized(scheme.title, locale);
  const benefitPick = pickLocalized(scheme.oneLineBenefit, locale);
  const isUnverified =
    scheme.trust.verificationState === "UNVERIFIED" ||
    scheme.trust.verificationState === "UNDER_REVIEW" ||
    scheme.trust.verificationState === "WITHDRAWN";

  const wasUpdated =
    Boolean(seenVersion?.verifiedAt) &&
    Boolean(scheme.trust.verifiedAt) &&
    seenVersion!.verifiedAt !== scheme.trust.verifiedAt;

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
          <VerificationBanner
            verificationState={scheme.trust.verificationState}
            verifiedAt={formatPlainDate(scheme.trust.verifiedAt, locale)}
          />
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <Chip variant={scheme.level === "CENTRAL" ? "primary" : "neutral"}>
            {scopeLabel}
          </Chip>
          <Chip variant={scheme.status === "OPEN" ? "accent" : "neutral"}>
            {FRIENDLY_STATUS[scheme.status] ?? scheme.status}
          </Chip>
          {wasUpdated ? (
            <Chip variant="accent">
              <SparklesIcon className="h-3.5 w-3.5" />
              <span>{tc("updatedSinceVisit")}</span>
            </Chip>
          ) : null}
          {scheme.deadline ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-warm)]">
              <CalendarIcon className="h-3.5 w-3.5" />
              {t("deadlineLabelShort", { date: formatPlainDate(scheme.deadline, locale) })}
            </span>
          ) : (
            <span className="text-xs text-[var(--color-text-muted)]">{t("ongoingLabel")}</span>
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
          <TrustBadge trust={scheme.trust} />
          <SourceDrawer trust={scheme.trust} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3">
        <Link
          href={`/schemes/${scheme.slug}`}
          className="inline-flex min-h-12 items-center justify-center rounded-[var(--radius-input)] bg-[var(--color-primary)] px-4 py-2 text-base font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]"
        >
          {t("viewDetail")}
        </Link>

        <button
          type="button"
          onClick={() =>
            toggleSaveScheme({
              schemeId: scheme.id,
              slug: scheme.slug,
              titleEn: scheme.title.en,
              titleHi: scheme.title.hi,
              titleMr: scheme.title.mr,
              savedAt: new Date().toISOString(),
            })
          }
          aria-pressed={isSaved}
          className="inline-flex min-h-12 items-center gap-1.5 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-sand)] px-3.5 text-sm font-semibold text-[var(--color-text-ink)] hover:bg-[var(--color-surface-subtle)]"
        >
          {isSaved ? (
            <>
              <BookmarkCheckIcon className="h-4 w-4 text-[var(--color-primary)]" />
              <span>{tc("saved")}</span>
            </>
          ) : (
            <>
              <BookmarkIcon className="h-4 w-4" />
              <span>{tc("save")}</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
