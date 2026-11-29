"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Printer, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import { z } from "zod";
import { normalizeLocale } from "@/i18n/config";
import { getStateDisplayName, INDIAN_STATES_AND_UTS } from "@/lib/data/indian-states";
import { formatPlainDate } from "@/lib/format";
import {
  addHelperFarmerToVault,
  listHelperFarmers,
  removeHelperFarmerFromVault,
  wipeHelperVault,
  type HelperFarmerMinRecord,
} from "@/lib/offline/helper-vault";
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

const TENURE_LABELS: Record<string, string> = {
  OWNER: "Landowner",
  JOINT: "Joint / family land",
  TENANT: "Tenant",
  SHARECROPPER: "Sharecropper",
  LANDLESS_ALLIED: "No farmland / Allied work",
};

const LAND_RANGE_LABELS: Record<string, string> = {
  NONE: "No agricultural land",
  UP_TO_1_HA: "Up to 1 hectare",
  "1_TO_2_HA": "1 to 2 hectares",
  "2_TO_5_HA": "2 to 5 hectares",
  ABOVE_5_HA: "Above 5 hectares",
};

export function HelperModeView() {
  const t = useTranslations("helper");
  const tc = useTranslations("common");
  const locale = normalizeLocale(useLocale());
  const router = useRouter();

  const updateWizardProfile = useAppStore((s) => s.updateWizardProfile);
  const setWizardStep = useAppStore((s) => s.setWizardStep);

  const [farmers, setFarmers] = useState<HelperFarmerMinRecord[]>([]);
  const [selectedSummary, setSelectedSummary] = useState<HelperFarmerMinRecord | null>(null);

  useEffect(() => {
    let active = true;
    void listHelperFarmers().then((list) => {
      if (active) setFarmers(list);
    });
    return () => {
      active = false;
    };
  }, []);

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

  const onSubmit = form.handleSubmit(async (data) => {
    const { record } = await addHelperFarmerToVault({
      label: data.label,
      stateCode: data.stateCode,
      tenure: data.tenure,
      landRange: data.landRange,
      hasBankAccount: data.hasBankAccount,
      consent: {
        granted: data.consentRecorded,
        textVersion: "consent-v1",
      },
    });
    setFarmers((prev) => [record, ...prev]);
    setSelectedSummary(record);
    form.reset({
      label: "",
      stateCode: data.stateCode,
      tenure: "OWNER",
      landRange: "UP_TO_1_HA",
      hasBankAccount: "YES",
    });
  });

  const runEligibilityForFarmer = (p: HelperFarmerMinRecord) => {
    updateWizardProfile({
      stateCode: p.stateCode,
      tenure: p.tenure,
      landRange: p.landRange,
      hasBankAccount: p.hasBankAccount,
      activities: [],
      crops: [],
    });
    setWizardStep(0);
    router.push("/check/results");
  };

  const handleDeleteOne = async (id: string) => {
    await removeHelperFarmerFromVault(id);
    setFarmers((prev) => prev.filter((x) => x.id !== id));
    if (selectedSummary?.id === id) setSelectedSummary(null);
  };

  const handleWipeAll = async () => {
    await wipeHelperVault();
    setFarmers([]);
    setSelectedSummary(null);
  };

  return (
    <div className="space-y-8">
      <div className="no-print space-y-2">
        <h1 className="text-3xl font-bold text-[var(--color-text-ink)]">{t("title")}</h1>
        <p className="text-base text-[var(--color-text-muted)]">{t("subtitle")}</p>
        <p className="inline-flex items-center gap-1.5 rounded bg-[var(--color-trust-verified-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--color-trust-verified-text)]">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>
            Only basic details are stored on this device with farmer permission, cleared
            automatically after one day, and wiped on sign-out.
          </span>
        </p>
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-[var(--color-text-ink)]">
            Assisted farmer list ({farmers.length})
          </h2>
          {farmers.length > 0 ? (
            <Button variant="danger" onClick={handleWipeAll}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Wipe all helper records now</span>
            </Button>
          ) : null}
        </div>
        {farmers.length === 0 ? (
          <p className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 text-[var(--color-text-muted)]">
            {tc("emptyTitle")}
          </p>
        ) : (
          <ul className="space-y-3">
            {farmers.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-4"
              >
                <div>
                  <p className="font-bold text-[var(--color-text-ink)]">{p.label}</p>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    {getStateDisplayName(p.stateCode)}
                    {p.tenure ? ` · ${TENURE_LABELS[p.tenure] ?? p.tenure}` : ""}
                    {p.landRange ? ` · ${LAND_RANGE_LABELS[p.landRange] ?? p.landRange}` : ""} ·
                    Consent recorded {formatPlainDate(p.consent.recordedAt, locale)} · Clears{" "}
                    {formatPlainDate(p.expiresAt, locale)}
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
                  <Button variant="ghost" onClick={() => handleDeleteOne(p.id)}>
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
              <dt className="font-bold">State or UT</dt>
              <dd>{getStateDisplayName(selectedSummary.stateCode)}</dd>
            </div>
            <div>
              <dt className="font-bold">Land Relationship</dt>
              <dd>
                {selectedSummary.tenure
                  ? (TENURE_LABELS[selectedSummary.tenure] ?? selectedSummary.tenure)
                  : "Not specified"}
              </dd>
            </div>
            <div>
              <dt className="font-bold">Land Range</dt>
              <dd>
                {selectedSummary.landRange
                  ? (LAND_RANGE_LABELS[selectedSummary.landRange] ?? selectedSummary.landRange)
                  : "Not specified"}
              </dd>
            </div>
            <div>
              <dt className="font-bold">Permission Recorded</dt>
              <dd>Yes ({formatPlainDate(selectedSummary.consent.recordedAt, locale)})</dd>
            </div>
          </dl>
        </section>
      ) : null}
    </div>
  );
}
