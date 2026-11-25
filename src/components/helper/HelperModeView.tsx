"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Printer, UserPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { z } from "zod";
import type { SavedProfile } from "@/lib/api/types";
import { INDIAN_STATES_AND_UTS } from "@/lib/data/indian-states";
import { useAppStore } from "@/lib/store/app-store";
import { Button } from "../ui/Button";

const HelperFarmerSchema = z.object({
  label: z.string().min(2, "Enter farmer name"),
  stateCode: z.string().min(2),
  tenure: z.enum(["OWNER", "JOINT", "TENANT", "SHARECROPPER", "LANDLESS_ALLIED"]),
  landRange: z.enum(["NONE", "UP_TO_1_HA", "1_TO_2_HA", "2_TO_5_HA", "ABOVE_5_HA"]),
  hasBankAccount: z.enum(["YES", "NO", "UNSURE"]),
  consentRecorded: z.literal(true, {
    message: "Farmer informed consent is required before storing details.",
  }),
});

function createHelperProfile(data: z.infer<typeof HelperFarmerSchema>): SavedProfile {
  return {
    id: "hf-" + Math.random().toString(36).slice(2, 10),
    label: data.label.trim(),
    stateCode: data.stateCode,
    tenure: data.tenure,
    landRange: data.landRange,
    hasBankAccount: data.hasBankAccount,
    activities: [],
    crops: [],
    isHelperManaged: true,
    consentRecorded: true,
    updatedAt: new Date().toISOString(),
  };
}

export function HelperModeView() {
  const t = useTranslations("helper");
  const tc = useTranslations("common");
  const router = useRouter();

  const helperFarmers = useAppStore((s) => s.helperFarmers);
  const addHelperFarmer = useAppStore((s) => s.addHelperFarmer);
  const removeHelperFarmer = useAppStore((s) => s.removeHelperFarmer);
  const updateWizardProfile = useAppStore((s) => s.updateWizardProfile);
  const setWizardStep = useAppStore((s) => s.setWizardStep);

  const [selectedSummary, setSelectedSummary] = useState<SavedProfile | null>(null);

  const form = useForm<z.infer<typeof HelperFarmerSchema>>({
    resolver: zodResolver(HelperFarmerSchema),
    defaultValues: {
      label: "",
      stateCode: "MH",
      tenure: "OWNER",
      landRange: "UP_TO_1_HA",
      hasBankAccount: "YES",
    },
  });

  const onSubmit = form.handleSubmit((data) => {
    const profile = createHelperProfile(data);
    addHelperFarmer(profile);
    setSelectedSummary(profile);
    form.reset({
      label: "",
      stateCode: data.stateCode,
      tenure: "OWNER",
      landRange: "UP_TO_1_HA",
      hasBankAccount: "YES",
    });
  });

  const runEligibilityForFarmer = (p: SavedProfile) => {
    updateWizardProfile({
      stateCode: p.stateCode,
      tenure: p.tenure,
      landRange: p.landRange,
      hasBankAccount: p.hasBankAccount,
      activities: p.activities ?? [],
      crops: p.crops ?? [],
    });
    setWizardStep(0);
    router.push("/check/results");
  };

  return (
    <div className="space-y-8">
      <div className="no-print space-y-2">
        <h1 className="text-3xl font-bold text-[var(--color-text-ink)]">{t("title")}</h1>
        <p className="text-base text-[var(--color-text-muted)]">{t("subtitle")}</p>
      </div>

      <form
        onSubmit={onSubmit}
        className="no-print space-y-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)]"
      >
        <h2 className="text-xl font-bold text-[var(--color-text-ink)]">
          {t("addFarmerTitle")}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-sm font-semibold">
            <span>Farmer name / label</span>
            <input
              type="text"
              placeholder="e.g. Sunita Devi (Block A)"
              {...form.register("label")}
              className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
            />
            {form.formState.errors.label ? (
              <span className="block text-xs text-[var(--color-warm)]">
                {form.formState.errors.label.message}
              </span>
            ) : null}
          </label>

          <label className="space-y-1 text-sm font-semibold">
            <span>State / UT</span>
            <select
              {...form.register("stateCode")}
              className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
            >
              {INDIAN_STATES_AND_UTS.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-sm font-semibold">
            <span>Land relationship</span>
            <select
              {...form.register("tenure")}
              className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
            >
              <option value="OWNER">Owner</option>
              <option value="JOINT">Joint / family land</option>
              <option value="TENANT">Tenant</option>
              <option value="SHARECROPPER">Sharecropper</option>
              <option value="LANDLESS_ALLIED">Landless / Allied</option>
            </select>
          </label>

          <label className="space-y-1 text-sm font-semibold">
            <span>Land holding range</span>
            <select
              {...form.register("landRange")}
              className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
            >
              <option value="NONE">None</option>
              <option value="UP_TO_1_HA">Up to 1 ha</option>
              <option value="1_TO_2_HA">1–2 ha</option>
              <option value="2_TO_5_HA">2–5 ha</option>
              <option value="ABOVE_5_HA">Above 5 ha</option>
            </select>
          </label>

          <label className="space-y-1 text-sm font-semibold">
            <span>Bank account seeded? (Yes/No/Unsure only)</span>
            <select
              {...form.register("hasBankAccount")}
              className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
            >
              <option value="YES">Yes</option>
              <option value="NO">No</option>
              <option value="UNSURE">Unsure</option>
            </select>
          </label>
        </div>

        <label className="flex min-h-11 items-start gap-2.5 text-sm font-medium">
          <input
            type="checkbox"
            {...form.register("consentRecorded")}
            className="mt-1 h-5 w-5 shrink-0"
          />
          <span>{t("consentCheckbox")}</span>
        </label>
        {form.formState.errors.consentRecorded ? (
          <p role="alert" className="text-sm font-semibold text-[var(--color-warm)]">
            {form.formState.errors.consentRecorded.message}
          </p>
        ) : null}

        <Button type="submit" variant="primary">
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span>Save farmer profile</span>
        </Button>
      </form>

      <section className="no-print space-y-3">
        <h2 className="text-xl font-bold text-[var(--color-text-ink)]">
          Assisted farmer list ({helperFarmers.length})
        </h2>
        {helperFarmers.length === 0 ? (
          <p className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 text-[var(--color-text-muted)]">
            {tc("emptyTitle")}
          </p>
        ) : (
          <ul className="space-y-3">
            {helperFarmers.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-4"
              >
                <div>
                  <p className="font-bold text-[var(--color-text-ink)]">{p.label}</p>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    State: {p.stateCode} · Tenure: {p.tenure} · Land: {p.landRange} · Consent recorded
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="primary" onClick={() => runEligibilityForFarmer(p)}>
                    Run check
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setSelectedSummary(p);
                      setTimeout(() => window.print(), 50);
                    }}
                  >
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    <span>{t("printSummary")}</span>
                  </Button>
                  <Button variant="ghost" onClick={() => removeHelperFarmer(p.id)}>
                    {tc("remove")}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {selectedSummary ? (
        <section className="rounded-[var(--radius-card)] border-2 border-[var(--color-primary)] bg-[var(--color-surface-white)] p-6">
          <h2 className="text-xl font-bold">
            KisanSetu 1-Page Farmer Summary — {selectedSummary.label}
          </h2>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {tc("preliminaryDisclaimer")} · {tc("antiFraudWarning")}
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="font-bold">State</dt>
              <dd>{selectedSummary.stateCode}</dd>
            </div>
            <div>
              <dt className="font-bold">Land Relationship</dt>
              <dd>{selectedSummary.tenure}</dd>
            </div>
            <div>
              <dt className="font-bold">Land Range</dt>
              <dd>{selectedSummary.landRange}</dd>
            </div>
            <div>
              <dt className="font-bold">Consent Recorded</dt>
              <dd>{selectedSummary.consentRecorded ? "Yes" : "No"}</dd>
            </div>
          </dl>
        </section>
      ) : null}
    </div>
  );
}
