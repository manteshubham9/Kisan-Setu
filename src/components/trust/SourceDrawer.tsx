"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { BookOpenCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Trust } from "@/lib/api/types";
import { ExternalOfficialLink } from "./ExternalOfficialLink";
import { TrustBadge } from "./TrustBadge";

const Sheet = dynamic(() => import("../ui/Sheet").then((m) => m.Sheet), { ssr: false });

export interface SourceDrawerProps {
  trust: Trust;
  triggerLabel?: string;
}

export function SourceDrawer({ trust, triggerLabel }: SourceDrawerProps) {
  const [open, setOpen] = useState(false);
  const t = useTranslations("trust");
  const tc = useTranslations("common");

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-sand)] px-3 py-1.5 text-sm font-medium text-[var(--color-primary)] underline-offset-2 hover:bg-[var(--color-surface-subtle)] hover:underline"
      >
        <BookOpenCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{triggerLabel ?? t("viewSources", { count: trust.sources.length })}</span>
      </button>

      {open ? (
        <Sheet
          open={open}
          onOpenChange={setOpen}
          title={t("sourceDrawerTitle")}
          closeLabel={tc("close")}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <TrustBadge trust={trust} />
            </div>

            {trust.rulesetVersion ? (
              <p className="text-sm text-[var(--color-text-muted)]">
                Ruleset: <span className="font-semibold text-[var(--color-text-ink)]">{trust.rulesetVersion}</span>
              </p>
            ) : null}

            {trust.sources.length === 0 ? (
              <p className="rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-sand)] p-3 text-sm text-[var(--color-text-muted)]">
                {tc("emptyTitle")}
              </p>
            ) : (
              <ul className="space-y-3">
                {trust.sources.map((src) => (
                  <li
                    key={src.id}
                    className="rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-sand)] p-4"
                  >
                    <p className="font-semibold text-[var(--color-text-ink)]">{src.title}</p>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                      {t("sourcePublisher")}: {src.publisher}
                    </p>
                    {src.docRef ? (
                      <p className="text-sm text-[var(--color-text-muted)]">
                        {t("sourceDocRef")}: {src.docRef}
                      </p>
                    ) : null}
                    <p className="text-sm text-[var(--color-text-muted)]">
                      {t("sourceRetrieved")}: {src.retrievedAt}
                    </p>
                    <div className="mt-3">
                      <ExternalOfficialLink href={src.url}>
                        {t("openSource")}
                      </ExternalOfficialLink>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Sheet>
      ) : null}
    </>
  );
}
