"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Flag, Pause, Volume2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Tabs } from "radix-ui";
import { normalizeLocale } from "@/i18n/config";
import {
  getApiClient,
  type SchemeApplyStepsResponse,
  type SchemeChecklistResponse,
  type SchemeDetail,
} from "@/lib/api";
import { getStateDisplayName } from "@/lib/data/indian-states";
import { formatPlainDate, pickLocalized } from "@/lib/format";
import { useAppStore } from "@/lib/store/app-store";
import { ExternalOfficialLink } from "../trust/ExternalOfficialLink";
import { SourceDrawer } from "../trust/SourceDrawer";
import { TrustBadge } from "../trust/TrustBadge";
import { VerificationBanner } from "../trust/VerificationBanner";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { LoadingState } from "../ui/RouteStates";
import { Sheet } from "../ui/Sheet";
import { ApplyGuidePanel } from "./ApplyGuidePanel";
import { DocumentChecklistPanel } from "./DocumentChecklistPanel";

const BenefitCalculatorPanel = dynamic(() => import("./BenefitCalculatorPanel"), {
  ssr: false,
  loading: () => <LoadingState />,
});

export function SchemeDetailClient({
  scheme,
  checklist,
  applySteps,
}: {
  scheme: SchemeDetail;
  checklist: SchemeChecklistResponse;
  applySteps: SchemeApplyStepsResponse;
}) {
  const locale = normalizeLocale(useLocale());
  const t = useTranslations("schemeDetail");
  const ts = useTranslations("schemes");
  const tc = useTranslations("common");
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") ?? "overview";

  const [tab, setTab] = useState(initialTab);
  const [playing, setPlaying] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportDesc, setReportDesc] = useState("");
  const [reportDone, setReportDone] = useState(false);
  const [updatedSinceVisit, setUpdatedSinceVisit] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const savedSchemes = useAppStore((s) => s.savedSchemes);
  const toggleSaveScheme = useAppStore((s) => s.toggleSaveScheme);
  const markSchemeVisited = useAppStore((s) => s.markSchemeVisited);
  const isSaved = savedSchemes.some((s) => s.schemeId === scheme.id);

  const latestVersionNo = scheme.versionHistory[0]?.versionNo;

  useEffect(() => {
    const prevSeen = useAppStore.getState().seenSchemeVersions[scheme.id];
    const hasUpdate = Boolean(
      prevSeen &&
        ((prevSeen.versionId && latestVersionNo && prevSeen.versionId !== latestVersionNo) ||
          (prevSeen.verifiedAt &&
            scheme.trust.verifiedAt &&
            prevSeen.verifiedAt !== scheme.trust.verifiedAt)),
    );
    markSchemeVisited(scheme.id, latestVersionNo, scheme.trust.verifiedAt);
    if (!hasUpdate) return;
    const id = window.setTimeout(() => setUpdatedSinceVisit(true), 0);
    return () => window.clearTimeout(id);
  }, [scheme.id, latestVersionNo, scheme.trust.verifiedAt, markSchemeVisited]);

  const levelChipLabel =
    scheme.level === "CENTRAL"
      ? ts("centralLabel")
      : scheme.stateCode
        ? getStateDisplayName(scheme.stateCode)
        : ts("stateLabel");

  const statusChipLabel =
    scheme.status === "OPEN"
      ? "Open now"
      : scheme.status === "ONGOING"
        ? ts("ongoingLabel")
        : scheme.status === "UPCOMING"
          ? "Opening soon"
          : "Closed";

  const toggleAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      void audio.play();
      setPlaying(true);
    }
  };

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDesc.trim()) return;
    const api = await getApiClient();
    await api.submitReport({
      kind: "SCHEME_ERROR",
      schemeSlug: scheme.slug,
      description: reportDesc.trim(),
    });
    setReportDone(true);
    setReportDesc("");
  };

  const tabItems = [
    { id: "overview", label: t("tabs.overview") },
    { id: "eligibility", label: t("tabs.eligibility") },
    { id: "benefits", label: t("tabs.benefits") },
    { id: "documents", label: t("tabs.documents") },
    { id: "apply", label: t("tabs.apply") },
    { id: "faq", label: t("tabs.faq") },
    { id: "sources", label: t("tabs.sources") },
  ];

  return (
    <div className="space-y-6">
      <VerificationBanner
        verificationState={scheme.trust.verificationState}
        verifiedAt={scheme.trust.verifiedAt}
      />

      <header className="space-y-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Chip variant="primary">{levelChipLabel}</Chip>
          <Chip variant="accent">{statusChipLabel}</Chip>
          {updatedSinceVisit ? <Chip variant="warm">{tc("updatedSinceVisit")}</Chip> : null}
          <TrustBadge trust={scheme.trust} />
          <SourceDrawer trust={scheme.trust} />
        </div>

        <h1 className="text-2xl font-bold text-[var(--color-text-ink)] sm:text-3xl">
          {pickLocalized(scheme.title, locale).value}
        </h1>

        <div className="rounded-[var(--radius-input)] bg-[var(--color-surface-sand)] p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--color-primary)]">
            {t("summary30s")}
          </p>
          <p className="mt-1 text-base text-[var(--color-text-ink)]">
            {pickLocalized(scheme.summary30s, locale).value}
          </p>

          {scheme.audioUri ? (
            <div className="mt-3">
              <audio
                ref={audioRef}
                src={scheme.audioUri}
                onEnded={() => setPlaying(false)}
                preload="none"
              />
              <Button variant="secondary" onClick={toggleAudio}>
                {playing ? (
                  <>
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    <span>{t("pauseAudio")}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    <span>{t("playAudio")}</span>
                  </>
                )}
              </Button>
            </div>
          ) : (
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">{t("noAudioNote")}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/check"
            className="inline-flex min-h-12 items-center justify-center rounded-[var(--radius-input)] bg-[var(--color-primary)] px-5 py-2.5 font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]"
          >
            {t("checkQualifyCta")}
          </Link>
          <ExternalOfficialLink href={scheme.officialPortalUrl} variant="button">
            {t("openOfficialPortal")}
          </ExternalOfficialLink>
          <Button
            variant="secondary"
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
          >
            {isSaved ? tc("saved") : tc("save")}
          </Button>
          <Button variant="ghost" onClick={() => setReportOpen(true)}>
            <Flag className="h-4 w-4" aria-hidden="true" />
            <span>{t("reportError")}</span>
          </Button>
        </div>
      </header>

      <Tabs.Root value={tab} onValueChange={setTab} className="space-y-4">
        <Tabs.List className="flex gap-2 overflow-x-auto border-b border-[var(--color-border)] pb-2">
          {tabItems.map((item) => (
            <Tabs.Trigger
              key={item.id}
              value={item.id}
              className="min-h-11 shrink-0 rounded-[var(--radius-input)] px-4 py-2 text-sm font-bold text-[var(--color-text-ink)] data-[state=active]:bg-[var(--color-primary)] data-[state=active]:text-[var(--color-on-primary)]"
            >
              {item.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="overview" className="space-y-4">
          <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
            <p className="text-base text-[var(--color-text-ink)]">
              {pickLocalized(scheme.overview, locale).value}
            </p>
            <p className="mt-3 text-sm text-[var(--color-text-muted)]">
              Department: {pickLocalized(scheme.departmentName, locale).value}
            </p>
          </div>

          {scheme.facts.length > 0 ? (
            <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
              <h2 className="text-lg font-bold text-[var(--color-text-ink)]">
                {t("factsHeading")}
              </h2>
              <ul className="space-y-3">
                {scheme.facts.map((fact) => (
                  <li
                    key={fact.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-input)] bg-[var(--color-surface-sand)] p-3"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[var(--color-text-muted)]">
                        {pickLocalized(fact.label, locale).value}
                      </p>
                      <p className="font-bold text-[var(--color-text-ink)]">
                        {pickLocalized(fact.value, locale).value}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <TrustBadge trust={fact.trust} showDate={false} />
                      <SourceDrawer trust={fact.trust} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Tabs.Content>

        <Tabs.Content value="eligibility" className="space-y-4">
          <div className="space-y-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
            <h2 className="text-xl font-bold text-[var(--color-text-ink)]">
              {t("rulesHeading")}
            </h2>
            <p className="text-base text-[var(--color-text-muted)]">
              {pickLocalized(scheme.eligibilitySummary, locale).value}
            </p>
            {scheme.rules.length > 0 ? (
              <ul className="space-y-2">
                {scheme.rules.map((r) => (
                  <li
                    key={r.id}
                    className="flex items-center justify-between rounded-[var(--radius-input)] bg-[var(--color-surface-sand)] p-3 text-sm"
                  >
                    <span className="font-medium text-[var(--color-text-ink)]">
                      {pickLocalized(r.description, locale).value}
                    </span>
                    <Chip variant={r.severity === "HARD" ? "primary" : "neutral"}>
                      {r.severity === "HARD" ? tc("mustHave") : tc("helpsIfYouHave")}
                    </Chip>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--color-text-muted)]">{tc("emptyTitle")}</p>
            )}
            <Link
              href="/check"
              className="inline-flex min-h-12 items-center rounded-[var(--radius-input)] bg-[var(--color-primary)] px-5 py-2.5 font-semibold text-[var(--color-on-primary)]"
            >
              {t("checkQualifyCta")}
            </Link>
          </div>
        </Tabs.Content>

        <Tabs.Content value="benefits">
          {scheme.benefitFormula ? (
            <BenefitCalculatorPanel formula={scheme.benefitFormula} />
          ) : (
            <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
              <p className="text-base text-[var(--color-text-ink)]">
                {pickLocalized(scheme.oneLineBenefit, locale).value}
              </p>
            </div>
          )}
        </Tabs.Content>

        <Tabs.Content value="documents">
          <DocumentChecklistPanel
            schemeId={scheme.id}
            schemeTitle={pickLocalized(scheme.title, locale).value}
            items={checklist.items}
          />
        </Tabs.Content>

        <Tabs.Content value="apply">
          <ApplyGuidePanel scheme={scheme} applySteps={applySteps} />
        </Tabs.Content>

        <Tabs.Content value="faq" className="space-y-3">
          {scheme.faqs.length === 0 ? (
            <p className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 text-[var(--color-text-muted)]">
              {tc("emptyTitle")}
            </p>
          ) : (
            scheme.faqs.map((faq) => (
              <article
                key={faq.id}
                className="space-y-2 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5"
              >
                <h3 className="text-lg font-bold text-[var(--color-text-ink)]">
                  {pickLocalized(faq.question, locale).value}
                </h3>
                <p className="text-base text-[var(--color-text-muted)]">
                  {pickLocalized(faq.answer, locale).value}
                </p>
                <SourceDrawer trust={faq.trust} />
              </article>
            ))
          )}
        </Tabs.Content>

        <Tabs.Content value="sources" className="space-y-4">
          <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
            <h2 className="text-lg font-bold text-[var(--color-text-ink)]">
              {t("versionHistoryHeading")}
            </h2>
            <SourceDrawer trust={scheme.trust} />
            {scheme.versionHistory.length === 0 ? (
              <p className="text-sm text-[var(--color-text-muted)]">{tc("emptyTitle")}</p>
            ) : (
              <ul className="space-y-2">
                {scheme.versionHistory.map((v) => (
                  <li
                    key={v.versionNo}
                    className="rounded-[var(--radius-input)] bg-[var(--color-surface-sand)] p-3 text-sm"
                  >
                    <p className="font-bold">
                      {formatPlainDate(v.effectiveFrom, locale)} · {v.versionNo}
                    </p>
                    <p>{pickLocalized(v.changeNote, locale).value}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Tabs.Content>
      </Tabs.Root>

      <Sheet
        open={reportOpen}
        onOpenChange={(open) => {
          setReportOpen(open);
          if (!open) setReportDone(false);
        }}
        title={t("reportDialogTitle")}
        closeLabel={tc("close")}
      >
        {reportDone ? (
          <p className="rounded bg-[var(--color-trust-verified-bg)] p-4 font-semibold text-[var(--color-trust-verified-text)]">
            {t("reportSuccess")}
          </p>
        ) : (
          <form onSubmit={submitReport} className="space-y-4">
            <label className="block space-y-1 text-sm font-semibold">
              <span>{t("reportDescription")}</span>
              <textarea
                required
                rows={4}
                value={reportDesc}
                onChange={(e) => setReportDesc(e.target.value)}
                className="w-full rounded-[var(--radius-input)] border border-[var(--color-border)] p-3"
              />
            </label>
            <Button type="submit" variant="primary">
              {tc("submit")}
            </Button>
          </form>
        )}
      </Sheet>
    </div>
  );
}
