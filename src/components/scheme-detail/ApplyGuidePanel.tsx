"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { getApiClient, type SchemeApplyStepsResponse, type SchemeDetail } from "@/lib/api";
import { pickLocalized } from "@/lib/format";
import { useAppStore } from "@/lib/store/app-store";
import { ExternalOfficialLink } from "../trust/ExternalOfficialLink";
import { SourceDrawer } from "../trust/SourceDrawer";
import { TrustBadge } from "../trust/TrustBadge";
import { Button } from "../ui/Button";

export function ApplyGuidePanel({
  scheme,
  applySteps,
}: {
  scheme: SchemeDetail;
  applySteps: SchemeApplyStepsResponse;
}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("schemeDetail");
  const tc = useTranslations("common");
  const router = useRouter();
  const upsertApplication = useAppStore((s) => s.upsertApplication);
  const user = useAppStore((s) => s.user);

  const [referenceNo, setReferenceNo] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const handleMarkApplied = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const now = new Date().toISOString();
    const today = now.slice(0, 10);

    try {
      const localApp = {
        id: "app-local-" + Date.now().toString(36),
        profileId: "local-profile",
        schemeId: scheme.id,
        schemeSlug: scheme.slug,
        schemeTitle: scheme.title,
        stage: "APPLIED" as const,
        referenceNo: referenceNo.trim() || undefined,
        appliedOn: today,
        notes: notes.trim() || "Applied on official portal.",
        proofPhotoNames: [],
        events: [
          {
            id: "ev-" + Date.now().toString(36),
            fromStage: "PREPARING" as const,
            toStage: "APPLIED" as const,
            note: notes.trim() || "Marked as applied by farmer.",
            createdAt: now,
          },
        ],
        updatedAt: now,
        trust: {
          class: "SELF_REPORTED" as const,
          verificationState: scheme.trust.verificationState,
          sources: [],
        },
      };

      if (user) {
        const api = await getApiClient();
        const profiles = await api.getProfiles().catch(() => []);
        const remote = await api.createApplication({
          profileId: profiles[0]?.id ?? "local-profile",
          schemeId: scheme.id,
          stage: "APPLIED",
          referenceNo: referenceNo.trim() || undefined,
          appliedOn: today,
          notes: notes.trim() || "Applied via official portal.",
        });
        upsertApplication(remote);
      } else {
        upsertApplication(localApp);
      }
      router.push(user ? "/me" : "/signin?next=%2Fme");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
        <div className="flex flex-wrap items-center gap-2">
          <TrustBadge trust={applySteps.trust} />
          <SourceDrawer trust={applySteps.trust} />
        </div>
        <ExternalOfficialLink href={applySteps.officialPortalUrl} variant="button">
          {t("openOfficialPortal")}
        </ExternalOfficialLink>
      </div>

      <div className="flex items-start gap-3 rounded-[var(--radius-card)] border-2 border-[var(--color-warm)] bg-[var(--color-warm-bg)] p-4 text-sm font-semibold text-[var(--color-warm)]">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p>{tc("antiFraudWarning")}</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
          <h3 className="text-lg font-bold text-[var(--color-text-ink)]">
            {t("applyOnlineTrack")}
          </h3>
          {applySteps.onlineSteps.length === 0 ? (
            <p className="text-sm text-[var(--color-text-muted)]">{tc("emptyTitle")}</p>
          ) : (
            <ol className="space-y-3">
              {applySteps.onlineSteps.map((step) => (
                <li
                  key={step.position}
                  className="rounded-[var(--radius-input)] bg-[var(--color-surface-sand)] p-4"
                >
                  <p className="font-bold text-[var(--color-primary)]">
                    {step.position}. {pickLocalized(step.title, locale).value}
                  </p>
                  <p className="mt-1 text-sm text-[var(--color-text-ink)]">
                    {pickLocalized(step.instruction, locale).value}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
          <h3 className="text-lg font-bold text-[var(--color-text-ink)]">
            {t("applyOfflineTrack")}
          </h3>
          {applySteps.offlineSteps.length === 0 ? (
            <p className="text-sm text-[var(--color-text-muted)]">{tc("emptyTitle")}</p>
          ) : (
            <ol className="space-y-3">
              {applySteps.offlineSteps.map((step) => (
                <li
                  key={step.position}
                  className="rounded-[var(--radius-input)] bg-[var(--color-surface-sand)] p-4"
                >
                  <p className="font-bold text-[var(--color-primary)]">
                    {step.position}. {pickLocalized(step.title, locale).value}
                  </p>
                  <p className="mt-1 text-sm text-[var(--color-text-ink)]">
                    {pickLocalized(step.instruction, locale).value}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <form
        onSubmit={handleMarkApplied}
        className="space-y-4 rounded-[var(--radius-card)] border-2 border-[var(--color-primary)] bg-[var(--color-surface-white)] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-[var(--color-text-ink)]">
            {t("iHaveApplied")}
          </h3>
          <span className="text-xs font-semibold text-[var(--color-trust-self-text)]">
            {tc("selfReportedLabel")}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1 text-sm font-semibold">
            <span>Application / reference number (optional)</span>
            <input
              type="text"
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              placeholder="e.g. MH-2026-88421"
              className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
            />
          </label>
          <label className="block space-y-1 text-sm font-semibold">
            <span>Notes (optional)</span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="CSC / date / officer name"
              className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
            />
          </label>
        </div>

        <Button type="submit" variant="primary" size="lg" disabled={saving}>
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          <span>{t("iHaveApplied")}</span>
        </Button>
      </form>
    </section>
  );
}
