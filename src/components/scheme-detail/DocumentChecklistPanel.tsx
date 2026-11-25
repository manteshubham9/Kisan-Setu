"use client";

import { useState } from "react";
import { Printer, Share2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import type { ChecklistStateValue, DocumentItem } from "@/lib/api/types";
import { pickLocalized } from "@/lib/format";
import { useAppStore } from "@/lib/store/app-store";
import { Chip } from "../ui/Chip";
import { Button } from "../ui/Button";
import { Sheet } from "../ui/Sheet";
import { SourceDrawer } from "../trust/SourceDrawer";
import { TrustBadge } from "../trust/TrustBadge";

const EMPTY_CHECKLIST: Record<string, ChecklistStateValue> = {};

export function DocumentChecklistPanel({
  schemeId,
  schemeTitle,
  items,
}: {
  schemeId: string;
  schemeTitle: string;
  items: DocumentItem[];
}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("schemeDetail");
  const tc = useTranslations("common");
  const [combinedOpen, setCombinedOpen] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);

  const checklistMap = useAppStore((s) => s.checklists[schemeId] ?? EMPTY_CHECKLIST);
  const setChecklistItem = useAppStore((s) => s.setChecklistItem);
  const savedSchemes = useAppStore((s) => s.savedSchemes);

  const requiredDocs = items.filter((d) => d.requirement === "REQUIRED");
  const readyCount = requiredDocs.filter((d) => checklistMap[d.id] === "HAVE").length;
  const readinessPct =
    requiredDocs.length > 0 ? Math.round((readyCount / requiredDocs.length) * 100) : 100;

  const toggleDocState = (docId: string, nextState: ChecklistStateValue) => {
    setChecklistItem(schemeId, docId, nextState);
    void import("@/lib/offline/db").then(async ({ getOfflineDb }) => {
      const db = getOfflineDb();
      if (!db) return;
      const existing = await db.checklists.get(schemeId);
      await db.checklists.put({
        schemeId,
        items: { ...(existing?.items ?? {}), [docId]: nextState },
        updatedAt: new Date().toISOString(),
      });
    });
  };

  const handleShare = async () => {
    const lines = items.map(
      (d) =>
        `- ${pickLocalized(d.name, locale).value} [${checklistMap[d.id] ?? "NEED"}] (${pickLocalized(d.whereToGet, locale).value})`,
    );
    const summaryText = `${schemeTitle}\n${t("checklistHeading")} (${tc("selfReportedLabel")}):\n${lines.join("\n")}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: schemeTitle, text: summaryText });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(summaryText);
        setShareNote("Checklist copied to clipboard for WhatsApp / SMS sharing.");
      }
    } catch {
      setShareNote("Summary ready to print.");
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-[var(--color-text-ink)]">
              {t("checklistHeading")}
            </h2>
            <Chip variant="neutral">{tc("selfReportedLabel")}</Chip>
          </div>
          <p className="text-base font-medium text-[var(--color-primary)]">
            {t("checklistReadiness", { ready: readyCount, total: requiredDocs.length })} ({readinessPct}%)
          </p>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>{tc("print")}</span>
          </Button>
          <Button variant="secondary" onClick={handleShare}>
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>{tc("share")}</span>
          </Button>
          {savedSchemes.length > 0 ? (
            <Button variant="ghost" onClick={() => setCombinedOpen(true)}>
              {t("checklistCombinedLink")} ({savedSchemes.length})
            </Button>
          ) : null}
        </div>
      </div>

      {shareNote ? (
        <p role="status" className="rounded bg-[var(--color-surface-subtle)] px-4 py-2 text-sm font-medium">
          {shareNote}
        </p>
      ) : null}

      <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--color-surface-subtle)]">
        <div
          className="h-full bg-[var(--color-primary)] transition-all"
          style={{ width: `${readinessPct}%` }}
        />
      </div>

      {items.length === 0 ? (
        <p className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 text-[var(--color-text-muted)]">
          {tc("emptyTitle")}
        </p>
      ) : (
        <div className="space-y-4">
          {items.map((doc) => {
            const state = checklistMap[doc.id] ?? "NEED";
            return (
              <article
                key={doc.id}
                className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-[var(--color-text-ink)]">
                        {pickLocalized(doc.name, locale).value}
                      </h3>
                      <Chip variant={doc.requirement === "REQUIRED" ? "accent" : "neutral"}>
                        {doc.requirement}
                      </Chip>
                    </div>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                      {pickLocalized(doc.whatItIs, locale).value}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <TrustBadge trust={doc.trust} showDate={false} />
                    <SourceDrawer trust={doc.trust} />
                  </div>
                </div>

                <dl className="grid gap-3 rounded-[var(--radius-input)] bg-[var(--color-surface-sand)] p-3.5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-bold text-[var(--color-text-ink)]">{t("docWhereToGet")}</dt>
                    <dd className="text-[var(--color-text-muted)]">
                      {pickLocalized(doc.whereToGet, locale).value}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[var(--color-text-ink)]">{t("docTime")}</dt>
                    <dd className="text-[var(--color-text-muted)]">
                      {pickLocalized(doc.typicalTime, locale).value}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[var(--color-text-ink)]">{t("docCost")}</dt>
                    <dd className="text-[var(--color-text-muted)]">
                      {pickLocalized(doc.typicalCost, locale).value}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[var(--color-text-ink)]">{t("docValidity")}</dt>
                    <dd className="text-[var(--color-text-muted)]">
                      {pickLocalized(doc.validity, locale).value}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-bold text-[var(--color-warm)]">{t("docMistakes")}</dt>
                    <dd className="text-[var(--color-text-ink)]">
                      {pickLocalized(doc.commonMistakes, locale).value}
                    </dd>
                  </div>
                </dl>

                <div className="no-print flex flex-wrap gap-2" role="group" aria-label={pickLocalized(doc.name, locale).value}>
                  {(
                    [
                      { key: "HAVE", label: t("docStateHave") },
                      { key: "NEED", label: t("docStateNeed") },
                      { key: "APPLIED", label: t("docStateApplied") },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      aria-pressed={state === opt.key}
                      onClick={() => toggleDocState(doc.id, opt.key)}
                      className={
                        state === opt.key
                          ? "min-h-11 rounded-[var(--radius-input)] bg-[var(--color-primary)] px-4 py-2 text-sm font-bold text-[var(--color-on-primary)]"
                          : "min-h-11 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-sand)] px-4 py-2 text-sm font-semibold text-[var(--color-text-ink)]"
                      }
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Sheet
        open={combinedOpen}
        onOpenChange={setCombinedOpen}
        title={t("checklistCombinedLink")}
        closeLabel={tc("close")}
      >
        <div className="space-y-3">
          <p className="text-sm text-[var(--color-text-muted)]">
            Shared documents (like Land Record 7/12 and Active Bank Passbook) carry across your saved schemes:
          </p>
          <ul className="space-y-2">
            {savedSchemes.map((s) => (
              <li
                key={s.schemeId}
                className="flex items-center justify-between rounded border border-[var(--color-border)] bg-[var(--color-surface-sand)] p-3"
              >
                <span className="font-semibold">{s.titleEn}</span>
                <a
                  href={`/schemes/${s.slug}?tab=documents`}
                  className="text-sm font-bold text-[var(--color-primary)] underline"
                >
                  Open checklist
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Sheet>
    </section>
  );
}
