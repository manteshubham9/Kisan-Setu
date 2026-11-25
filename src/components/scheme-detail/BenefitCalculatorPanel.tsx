"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import type { BenefitEstimateResponse, BenefitFormula } from "@/lib/api/types";
import { formatInr, pickLocalized } from "@/lib/format";
import { estimateBenefitFromFormula } from "@/lib/rule-engine/calculator";
import { useAppStore } from "@/lib/store/app-store";
import { SourceDrawer } from "../trust/SourceDrawer";
import { TrustBadge } from "../trust/TrustBadge";

export default function BenefitCalculatorPanel({
  formula,
}: {
  formula: BenefitFormula;
}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("schemeDetail");
  const tc = useTranslations("common");
  const wizardProfile = useAppStore((s) => s.wizardProfile);

  const initialInputs = useMemo(() => {
    const map: Record<string, number> = {};
    for (const input of formula.inputs) {
      let val = input.defaultValue;
      if (input.key === "areaUnits" && wizardProfile.landRange) {
        if (wizardProfile.landRange === "UP_TO_1_HA") val = 1;
        else if (wizardProfile.landRange === "1_TO_2_HA") val = 1.5;
        else if (wizardProfile.landRange === "2_TO_5_HA") val = 3;
        else if (wizardProfile.landRange === "ABOVE_5_HA") val = 5;
      }
      map[input.key] = Math.max(input.min, Math.min(input.max, val));
    }
    return map;
  }, [formula.inputs, wizardProfile.landRange]);

  const [overrides, setOverrides] = useState<Record<string, number>>({});
  const inputs = useMemo(
    () => ({ ...initialInputs, ...overrides }),
    [initialInputs, overrides],
  );

  const estimate: BenefitEstimateResponse = useMemo(
    () => estimateBenefitFromFormula(formula, inputs),
    [formula, inputs],
  );

  const setInputs = (updater: (prev: Record<string, number>) => Record<string, number>) => {
    setOverrides((prev) => updater({ ...initialInputs, ...prev }));
  };

  return (
    <section className="space-y-5 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold text-[var(--color-text-ink)]">
          {t("calculatorHeading")}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <TrustBadge trust={estimate.trust} />
          <SourceDrawer trust={estimate.trust} />
        </div>
      </div>

      <p className="rounded-[var(--radius-input)] border border-[var(--color-trust-estimate-border)] bg-[var(--color-trust-estimate-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--color-trust-estimate-text)]">
        {tc("estimateNotice")}
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        {formula.inputs.map((field) => {
          const current = inputs[field.key] ?? field.defaultValue;
          return (
            <label
              key={field.key}
              className="block space-y-2 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-sand)] p-4"
            >
              <span className="block text-sm font-semibold text-[var(--color-text-ink)]">
                {pickLocalized(field.label, locale).value}
              </span>
              <input
                type="range"
                min={field.min}
                max={field.max}
                step={field.step}
                value={current}
                onChange={(e) =>
                  setInputs((prev) => ({ ...prev, [field.key]: Number(e.target.value) }))
                }
                className="w-full accent-[var(--color-primary)]"
              />
              <div className="flex items-center justify-between gap-2">
                <input
                  type="number"
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={current}
                  onChange={(e) =>
                    setInputs((prev) => ({
                      ...prev,
                      [field.key]: Number(e.target.value) || field.min,
                    }))
                  }
                  className="min-h-11 w-32 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] px-3 py-1 font-semibold"
                />
                <span className="text-sm text-[var(--color-text-muted)]">{field.unit}</span>
              </div>
            </label>
          );
        })}
      </div>

      <div className="grid gap-4 rounded-[var(--radius-card)] bg-[var(--color-surface-sand)] p-5 sm:grid-cols-2">
        <div>
          <p className="text-sm font-semibold text-[var(--color-text-muted)]">
            {t("calcRangeResult")}
          </p>
          <p className="mt-1 text-2xl font-bold text-[var(--color-primary)]">
            {estimate.minInr === estimate.maxInr
              ? formatInr(estimate.maxInr, locale)
              : `${formatInr(estimate.minInr, locale)} – ${formatInr(estimate.maxInr, locale)}`}
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-[var(--color-text-muted)]">
            {t("calcCeilingLabel")}
          </p>
          <p className="mt-1 text-xl font-bold text-[var(--color-text-ink)]">
            {formatInr(estimate.ceilingInr, locale)} (rate date: {estimate.rateDate})
          </p>
        </div>
      </div>

      <div className="space-y-2 text-sm">
        <p className="font-bold text-[var(--color-text-ink)]">{t("calcFormulaLabel")}</p>
        <p className="rounded bg-[var(--color-surface-sand)] p-3 font-medium text-[var(--color-text-ink)]">
          {pickLocalized(estimate.formulaText, locale).value}
        </p>
      </div>

      <div className="space-y-2 text-sm">
        <p className="font-bold text-[var(--color-text-ink)]">{t("calcAssumptionsLabel")}</p>
        <ul className="list-disc space-y-1 pl-5 text-[var(--color-text-muted)]">
          {estimate.assumptions.map((a, idx) => (
            <li key={idx}>{pickLocalized(a, locale).value}</li>
          ))}
        </ul>
      </div>

      <div className="space-y-2 text-sm">
        <p className="font-bold text-[var(--color-text-ink)]">{t("calcCashFlowLabel")}</p>
        <ol className="grid gap-3 sm:grid-cols-3">
          {estimate.cashFlowTimeline.map((item, idx) => (
            <li
              key={item.phase}
              className="rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-sand)] p-3"
            >
              <span className="text-xs font-bold text-[var(--color-primary)]">
                {idx + 1}. {pickLocalized(item.timing, locale).value}
              </span>
              <p className="mt-1 text-[var(--color-text-ink)]">
                {pickLocalized(item.description, locale).value}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
