"use client";

import { useAppStore } from "@/lib/store/app-store";
import { BookmarkCheckIcon, BookmarkIcon } from "../ui/Icons";

export function SchemeSaveButton({
  schemeId,
  slug,
  titleEn,
  titleHi,
  titleMr,
  saveLabel = "Save",
  savedLabel = "Saved",
}: {
  schemeId: string;
  slug: string;
  titleEn: string;
  titleHi?: string;
  titleMr?: string;
  saveLabel?: string;
  savedLabel?: string;
}) {
  const savedSchemes = useAppStore((s) => s.savedSchemes);
  const toggleSaveScheme = useAppStore((s) => s.toggleSaveScheme);
  const isSaved = savedSchemes.some((s) => s.schemeId === schemeId);

  return (
    <button
      type="button"
      onClick={() =>
        toggleSaveScheme({
          schemeId,
          slug,
          titleEn,
          titleHi,
          titleMr,
          savedAt: new Date().toISOString(),
        })
      }
      aria-pressed={isSaved}
      className="inline-flex min-h-12 items-center gap-1.5 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-sand)] px-3.5 text-sm font-semibold text-[var(--color-text-ink)] hover:bg-[var(--color-surface-subtle)]"
    >
      {isSaved ? (
        <>
          <BookmarkCheckIcon className="h-4 w-4 text-[var(--color-primary)]" />
          <span>{savedLabel}</span>
        </>
      ) : (
        <>
          <BookmarkIcon className="h-4 w-4" />
          <span>{saveLabel}</span>
        </>
      )}
    </button>
  );
}
