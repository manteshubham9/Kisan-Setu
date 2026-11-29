"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { normalizeLocale } from "@/i18n/config";
import {
  getApiClient,
  type EligibilityEvaluateResponse,
  type EligibilityOutcome,
  type EligibilityResultItem,
} from "@/lib/api";
import { formatInr, formatPlainDate, pickLocalized } from "@/lib/format";
import { getCachedRuleset } from "@/lib/offline/db";
import { evaluateEligibilityBatch } from "@/lib/rule-engine";
import { useAppStore } from "@/lib/store/app-store";
import { SourceDrawer } from "../trust/SourceDrawer";
import { TrustBadge } from "../trust/TrustBadge";
import { VerificationBanner } from "../trust/VerificationBanner";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { EmptyState, ErrorState, LoadingState } from "../ui/RouteStates";

const OUTCOME_GROUPS: EligibilityOutcome[] = [
  "LIKELY",
  "ALMOST",
  "MAYBE",
  "CANNOT_TELL",
  "NOT_ELIGIBLE",
];

const FIELD_LABELS: Record<string, string> = {
  stateCode: "State or UT",
  districtCode: "District",
  farmerType: "Main farming work",
  tenure: "Land relationship",
  landRange: "Land size",
  crops: "Crops or livestock",
  activities: "Farming activities",
  socialCategory: "Social category",
  gender: "Gender",
  shgMember: "SHG / FPO membership",
  ageBand: "Age group",
  hasBankAccount: "Aadhaar-linked bank account",
  incomeBand: "Yearly income band",
};

const REASON_STATUS_LABELS: Record<string, string> = {
  PASSED: "Matches",
  FAILED: "Does not match",
  UNKNOWN: "Needs details",
};

function buildLocalTrackedApp(res: EligibilityResultItem) {
  const now = new Date().toISOString();
  const suffix = Math.random().toString(36).slice(2, 10);
  return {
    id: `app-local-${suffix}`,
    profileId: "local-profile",
    schemeId: res.schemeId,
    schemeSlug: res.slug,
    schemeTitle: res.title,
    stage: "PREPARING" as const,
    notes: "Added from preliminary eligibility results.",
    proofPhotoNames: [],
    events: [
      {
        id: `ev-${suffix}`,
        fromStage: "SAVED" as const,
        toStage: "PREPARING" as const,
        note: "Started document preparation",
        createdAt: now,
      },
    ],
    updatedAt: now,
    trust: {
      class: "SELF_REPORTED" as const,
      verificationState: res.trust.verificationState,
      sources: [],
    },
  };
}

export default function EligibilityResultsView({
  onEditAnswers,
}: {
  onEditAnswers?: () => void;
}) {
  const locale = normalizeLocale(useLocale());
  const t = useTranslations("results");
  const tt = useTranslations("trust");
  const tc = useTranslations("common");

  const wizardProfile = useAppStore((s) => s.wizardProfile);
  const lastEvaluation = useAppStore((s) => s.lastEvaluation);
  const setLastEvaluation = useAppStore((s) => s.setLastEvaluation);
  const savedSchemes = useAppStore((s) => s.savedSchemes);
  const toggleSaveScheme = useAppStore((s) => s.toggleSaveScheme);
  const upsertApplication = useAppStore((s) => s.upsertApplication);

  const [loading, setLoading] = useState(!lastEvaluation);
  const [error, setError] = useState<string | null>(null);
  const [trackedNotice, setTrackedNotice] = useState<string | null>(null);

  const runEval = async () => {
    setLoading(true);
    setError(null);
    const profile = {
      stateCode: wizardProfile.stateCode ?? "MH",
      districtCode: wizardProfile.districtCode,
      farmerType: wizardProfile.farmerType,
      tenure: wizardProfile.tenure,
      landRange: wizardProfile.landRange,
      activities: wizardProfile.activities ?? [],
      crops: wizardProfile.crops ?? [],
      socialCategory: wizardProfile.socialCategory,
      gender: wizardProfile.gender,
      ageBand: wizardProfile.ageBand,
      hasBankAccount: wizardProfile.hasBankAccount,
      incomeBand: wizardProfile.incomeBand,
    };

    try {
      const cached = await getCachedRuleset(profile.stateCode);
      if (!navigator.onLine && cached) {
        setLastEvaluation(
          evaluateEligibilityBatch(cached.bundle.schemes, profile, `${cached.rulesetVersion} (offline)`),
        );
      } else {
        const api = await getApiClient();
        const res = await api.evaluateEligibility({ profile });
        setLastEvaluation(res);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : tc("errorTitle"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (lastEvaluation) return;
    let active = true;
    const profile = {
      stateCode: wizardProfile.stateCode ?? "MH",
      districtCode: wizardProfile.districtCode,
      farmerType: wizardProfile.farmerType,
      tenure: wizardProfile.tenure,
      landRange: wizardProfile.landRange,
      activities: wizardProfile.activities ?? [],
      crops: wizardProfile.crops ?? [],
      socialCategory: wizardProfile.socialCategory,
      gender: wizardProfile.gender,
      ageBand: wizardProfile.ageBand,
      hasBankAccount: wizardProfile.hasBankAccount,
      incomeBand: wizardProfile.incomeBand,
    };
    async function initEval() {
      try {
        const cached = await getCachedRuleset(profile.stateCode);
        if (!navigator.onLine && cached) {
          if (active) {
            setLastEvaluation(
              evaluateEligibilityBatch(
                cached.bundle.schemes,
                profile,
                `${cached.rulesetVersion} (offline)`,
              ),
            );
          }
        } else {
          const api = await getApiClient();
          const res = await api.evaluateEligibility({ profile });
          if (active) setLastEvaluation(res);
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : tc("errorTitle"));
      } finally {
        if (active) setLoading(false);
      }
    }
    void initEval();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={runEval} />;

  if (!lastEvaluation || lastEvaluation.results.length === 0) {
    return (
      <EmptyState
        title={tc("emptyTitle")}
        body={tc("preliminaryDisclaimer")}
        action={
          <Link
            href="/check"
            className="inline-flex min-h-12 items-center rounded-[var(--radius-input)] bg-[var(--color-primary)] px-5 py-2.5 font-semibold text-[var(--color-on-primary)]"
          >
            {t("editAnswers")}
          </Link>
        }
      />
    );
  }

  const trackScheme = (res: EligibilityResultItem) => {
    upsertApplication(buildLocalTrackedApp(res));
    setTrackedNotice(`${pickLocalized(res.title, locale).value} added to My Applications.`);
  };

  const renderCard = (item: EligibilityResultItem) => {
    const isSaved = savedSchemes.some((s) => s.schemeId === item.schemeId);
    return (
      <article
        key={item.schemeId}
        className="space-y-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)]"
      >
        {item.isStale ? (
          <VerificationBanner
            verificationState="STALE"
            verifiedAt={item.trust.verifiedAt}
          />
        ) : null}

        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-xl font-bold text-[var(--color-text-ink)]">
              <Link href={`/schemes/${item.slug}`} className="hover:underline">
                {pickLocalized(item.title, locale).value}
              </Link>
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <TrustBadge trust={item.trust} />
              <SourceDrawer trust={item.trust} />
            </div>
          </div>

          {item.estimatedBenefit ? (
            <div className="rounded-[var(--radius-input)] border border-[var(--color-trust-estimate-border)] bg-[var(--color-trust-estimate-bg)] px-3 py-2 text-right text-sm">
              <span className="block text-xs font-bold text-[var(--color-trust-estimate-text)]">
                {tt("classes.ESTIMATE")}
              </span>
              <span className="text-base font-bold text-[var(--color-text-ink)]">
                {item.estimatedBenefit.min === item.estimatedBenefit.max
                  ? formatInr(item.estimatedBenefit.max, locale)
                  : `${formatInr(item.estimatedBenefit.min, locale)} – ${formatInr(item.estimatedBenefit.max, locale)}`}
              </span>
            </div>
          ) : null}
        </div>

        <div className="space-y-2">
          <p className="text-sm font-bold text-[var(--color-text-ink)]">{t("reasonsHeading")}</p>
          <ul className="space-y-1.5 text-sm">
            {item.reasons.map((r) => (
              <li key={r.ruleId} className="flex flex-wrap items-start gap-2">
                {r.status === "PASSED" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-trust-verified-text)]" aria-hidden="true" />
                ) : r.status === "FAILED" ? (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-warm)]" aria-hidden="true" />
                ) : (
                  <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-trust-preliminary-text)]" aria-hidden="true" />
                )}
                <span className="flex-1">
                  <strong>{REASON_STATUS_LABELS[r.status] ?? r.status}:</strong>{" "}
                  {String(r.params?.description ?? r.messageKey)}
                </span>
                <Chip variant={r.severity === "HARD" ? "primary" : "neutral"}>
                  {r.severity === "HARD" ? tc("mustHave") : tc("helpsIfYouHave")}
                </Chip>
              </li>
            ))}
          </ul>
        </div>

        {item.missing.length > 0 ? (
          <div className="rounded-[var(--radius-input)] bg-[var(--color-surface-sand)] p-3 text-sm">
            <p className="font-bold text-[var(--color-text-ink)]">{t("missingHeading")}</p>
            <ul className="mt-1 list-disc pl-5 text-[var(--color-text-muted)]">
              {item.missing.map((m) => (
                <li key={m.field}>
                  <strong>{FIELD_LABELS[m.field] ?? m.field}:</strong> {m.whyItMatters}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2 pt-1">
          <Link
            href={`/schemes/${item.slug}?tab=documents`}
            className="inline-flex min-h-11 items-center rounded-[var(--radius-input)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)]"
          >
            {t("openChecklist")}
          </Link>
          <Link
            href={`/schemes/${item.slug}?tab=benefits`}
            className="inline-flex min-h-11 items-center rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-sand)] px-4 py-2 text-sm font-semibold text-[var(--color-text-ink)]"
          >
            {t("openCalculator")}
          </Link>
          <Button variant="secondary" onClick={() => trackScheme(item)}>
            {t("addToApplications")}
          </Button>
          <Button
            variant="ghost"
            onClick={() =>
              toggleSaveScheme({
                schemeId: item.schemeId,
                slug: item.slug,
                titleEn: item.title.en,
                titleHi: item.title.hi,
                titleMr: item.title.mr,
                savedAt: new Date().toISOString(),
              })
            }
          >
            {isSaved ? tc("saved") : tc("save")}
          </Button>
        </div>
      </article>
    );
  };

  const evalData: EligibilityEvaluateResponse = lastEvaluation;
  const verifiedMatchesCount = evalData.results.filter(
    (r) => !r.isStale && (r.outcome === "LIKELY" || r.outcome === "ALMOST" || r.outcome === "MAYBE"),
  ).length;
  const staleCount = evalData.results.filter((r) => r.isStale).length;

  return (
    <div className="space-y-6">
      <div
        role="note"
        className="flex items-start gap-3 rounded-[var(--radius-card)] border-2 border-[var(--color-trust-preliminary-border)] bg-[var(--color-trust-preliminary-bg)] p-4 text-[var(--color-trust-preliminary-text)]"
      >
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p className="font-bold">{tc("preliminaryDisclaimer")}</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-text-ink)]">{t("title")}</h1>
          <p className="text-sm text-[var(--color-text-muted)]">
            {t("rulesetMeta", {
              date: formatPlainDate(evalData.evaluatedAt ?? new Date().toISOString(), locale),
            })}
          </p>
        </div>
        {onEditAnswers ? (
          <Button variant="secondary" onClick={onEditAnswers}>
            {t("editAnswers")}
          </Button>
        ) : (
          <Link
            href="/check"
            className="inline-flex min-h-12 items-center rounded-[var(--radius-input)] border-2 border-[var(--color-primary)] px-4 py-2 font-semibold text-[var(--color-text-ink)]"
          >
            {t("editAnswers")}
          </Link>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-4">
          <p className="text-xs font-semibold text-[var(--color-text-muted)]">
            {t("verifiedMatchesLabel")}
          </p>
          <p className="mt-1 text-2xl font-bold text-[var(--color-primary)]">
            {verifiedMatchesCount}
          </p>
        </div>
        <div className="rounded-[var(--radius-input)] border border-[var(--color-stale-border)] bg-[var(--color-stale-bg)] p-4">
          <p className="text-xs font-semibold text-[var(--color-stale-text)]">
            {t("staleMatchesLabel")}
          </p>
          <p className="mt-1 text-2xl font-bold text-[var(--color-stale-text)]">{staleCount}</p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">{t("staleSummaryNote")}</p>
        </div>
      </div>

      {trackedNotice ? (
        <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded bg-[var(--color-trust-verified-bg)] p-3 text-sm font-semibold text-[var(--color-trust-verified-text)]">
          <span>{trackedNotice}</span>
          <Link href="/me" className="underline">
            View My Applications →
          </Link>
        </div>
      ) : null}

      {OUTCOME_GROUPS.map((outcome) => {
        const group = evalData.results.filter((r) => r.outcome === outcome);
        if (group.length === 0) return null;

        return (
          <section key={outcome} className="space-y-4">
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-[var(--color-text-ink)]">
                {t(`groups.${outcome}`)}
              </h2>
              <Chip variant={outcome === "LIKELY" ? "primary" : "neutral"}>{group.length}</Chip>
            </div>

            {outcome === "NOT_ELIGIBLE" ? (
              <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-4">
                <p className="font-bold text-[var(--color-text-ink)]">{t("whatYouCanDo")}</p>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">{t("tenantAltNote")}</p>
                <Link
                  href="/schemes?sector=dairy_allied"
                  className="mt-2 inline-block text-sm font-bold text-[var(--color-primary)] underline"
                >
                  Explore allied & tenant options →
                </Link>
              </div>
            ) : null}

            <div className="space-y-4">{group.map(renderCard)}</div>
          </section>
        );
      })}
    </div>
  );
}
