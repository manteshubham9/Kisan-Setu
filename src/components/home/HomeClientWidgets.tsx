"use client";

import Link from "next/link";
import { useAppStore } from "@/lib/store/app-store";
import { ArrowRightIcon, MapPinIcon } from "../ui/Icons";

export function HomeStateSelector({
  states,
  stateLabel,
  allStatesOption,
}: {
  states: ReadonlyArray<{ code: string; name: string }>;
  stateLabel: string;
  allStatesOption: string;
}) {
  const selectedStateCode = useAppStore((s) => s.selectedStateCode);
  const setSelectedStateCode = useAppStore((s) => s.setSelectedStateCode);

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <label
        htmlFor="home-state-select"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-text-ink)]"
      >
        <MapPinIcon className="h-4 w-4 text-[var(--color-primary)]" />
        <span>{stateLabel}</span>
      </label>
      <select
        id="home-state-select"
        value={selectedStateCode}
        onChange={(e) => setSelectedStateCode(e.target.value)}
        className="min-h-12 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] px-3 py-2 text-base font-medium text-[var(--color-text-ink)]"
      >
        <option value="ALL">{allStatesOption}</option>
        {states.map((st) => (
          <option key={st.code} value={st.code}>
            {st.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export function HomeResumeCard({
  resumeCardTitle,
  resumeCheckCta,
  resumeAppsCta,
}: {
  resumeCardTitle: string;
  resumeCheckCta: string;
  resumeAppsCta: string;
}) {
  const wizardStep = useAppStore((s) => s.wizardStep);
  const applications = useAppStore((s) => s.applications);
  const savedSchemes = useAppStore((s) => s.savedSchemes);
  const lastEvaluation = useAppStore((s) => s.lastEvaluation);

  const hasProgress =
    wizardStep > 0 ||
    applications.length > 0 ||
    savedSchemes.length > 0 ||
    lastEvaluation !== null;

  if (!hasProgress) return null;

  return (
    <section
      aria-label={resumeCardTitle}
      className="rounded-[var(--radius-card)] border-2 border-[var(--color-primary)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)]"
    >
      <h2 className="text-lg font-bold text-[var(--color-text-ink)]">{resumeCardTitle}</h2>
      <div className="mt-3 flex flex-wrap gap-3">
        {wizardStep > 0 || lastEvaluation ? (
          <Link
            href={lastEvaluation ? "/check/results" : "/check"}
            className="inline-flex min-h-12 items-center gap-2 rounded-[var(--radius-input)] bg-[var(--color-primary)] px-4 py-2 text-base font-semibold text-[var(--color-on-primary)]"
          >
            <span>{resumeCheckCta}</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        ) : null}
        {applications.length > 0 || savedSchemes.length > 0 ? (
          <Link
            href="/me"
            className="inline-flex min-h-12 items-center gap-2 rounded-[var(--radius-input)] border-2 border-[var(--color-primary)] bg-[var(--color-surface-white)] px-4 py-2 text-base font-semibold text-[var(--color-text-ink)]"
          >
            <span>
              {resumeAppsCta} ({applications.length})
            </span>
          </Link>
        ) : null}
      </div>
    </section>
  );
}
