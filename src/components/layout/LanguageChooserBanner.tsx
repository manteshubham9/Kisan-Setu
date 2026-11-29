"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  LOCALE_CHOSEN_COOKIE,
  LOCALE_COOKIE,
  LOCALE_LABELS,
  LOCALES,
  type AppLocale,
} from "@/i18n/config";
import { GlobeIcon, XMarkIcon } from "./LangChooserIcons";

export function LanguageChooserBanner({
  initiallyOpen,
  title,
  subtitle,
  continueLabel,
  draftLabel,
  closeLabel = "Close",
}: {
  initiallyOpen: boolean;
  title: string;
  subtitle: string;
  continueLabel: string;
  draftLabel: string;
  closeLabel?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(initiallyOpen);

  if (!open) return null;

  const choose = (code: AppLocale) => {
    document.cookie = `${LOCALE_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
    document.cookie = `${LOCALE_CHOSEN_COOKIE}=1; path=/; max-age=31536000; samesite=lax`;
    setOpen(false);
    router.refresh();
  };

  return (
    <section
      id="language-chooser"
      aria-label={title}
      className="no-print border-b border-[var(--color-border)] bg-[var(--color-surface-cream)] px-4 py-5"
    >
      <div className="mx-auto max-w-6xl space-y-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)]">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--color-text-ink)] sm:text-xl">
              <GlobeIcon className="h-5 w-5 text-[var(--color-primary)]" />
              <span>{title}</span>
            </h2>
            <p className="text-sm text-[var(--color-text-muted)]">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => choose("en")}
            aria-label={closeLabel}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-sand)] px-3 text-sm font-semibold text-[var(--color-text-ink)] hover:bg-[var(--color-surface-subtle)]"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6">
          {LOCALES.map((code) => {
            const meta = LOCALE_LABELS[code];
            const isDraft = meta.status !== "FINAL";
            return (
              <button
                key={code}
                type="button"
                onClick={() => choose(code)}
                className="flex min-h-12 flex-col items-start justify-center rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-sand)] px-3 py-2 text-left hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]"
              >
                <span className="text-sm font-bold text-[var(--color-text-ink)]">{meta.native}</span>
                {isDraft ? (
                  <span className="text-[11px] font-medium text-[var(--color-stale-text)]">
                    {draftLabel}
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-[var(--color-primary)]">
                    {meta.english}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => choose("en")}
            className="inline-flex min-h-11 items-center rounded-[var(--radius-input)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]"
          >
            {continueLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
