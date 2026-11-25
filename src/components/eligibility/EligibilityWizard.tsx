"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  Check,
  HelpCircle,
  Landmark,
  MapPin,
  Sprout,
  Tractor,
  User,
  Users,
  Wifi,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { getApiClient, type FarmerProfileInput } from "@/lib/api";
import {
  DISTRICT_LIST_STATUS,
  findStateByCode,
  INDIAN_STATES_AND_UTS,
} from "@/lib/data/indian-states";
import {
  cacheStateRuleset,
  getCachedRuleset,
  saveDraftWizard,
} from "@/lib/offline/db";
import { evaluateEligibilityBatch } from "@/lib/rule-engine";
import { useAppStore } from "@/lib/store/app-store";
import { Button } from "../ui/Button";
import { OptionTile } from "../ui/OptionTile";
import EligibilityResultsView from "./EligibilityResultsView";

type StepId =
  | "stateCode"
  | "districtCode"
  | "farmerType"
  | "tenure"
  | "landRange"
  | "crops"
  | "socialCategory"
  | "gender"
  | "ageBand"
  | "hasBankAccount"
  | "incomeBand";

const STEPS: StepId[] = [
  "stateCode",
  "districtCode",
  "farmerType",
  "tenure",
  "landRange",
  "crops",
  "socialCategory",
  "gender",
  "ageBand",
  "hasBankAccount",
  "incomeBand",
];

export default function EligibilityWizard() {
  const t = useTranslations("wizard");
  const tc = useTranslations("common");
  const router = useRouter();

  const wizardProfile = useAppStore((s) => s.wizardProfile);
  const wizardStep = useAppStore((s) => s.wizardStep);
  const updateWizardProfile = useAppStore((s) => s.updateWizardProfile);
  const setWizardStep = useAppStore((s) => s.setWizardStep);
  const setLastEvaluation = useAppStore((s) => s.setLastEvaluation);

  const [stepIndex, setStepIndex] = useState(Math.min(wizardStep, STEPS.length - 1));
  const [cachedVersion, setCachedVersion] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showOfflineResults, setShowOfflineResults] = useState(false);

  const activeStateCode = wizardProfile.stateCode ?? "MH";
  const currentStep = STEPS[stepIndex] ?? "stateCode";
  const activeStateRef = useMemo(() => findStateByCode(activeStateCode), [activeStateCode]);

  useEffect(() => {
    router.prefetch("/check/results");
    void import("./EligibilityResultsView");
  }, [router]);

  useEffect(() => {
    setWizardStep(stepIndex);
    void saveDraftWizard(wizardProfile, stepIndex);
  }, [stepIndex, wizardProfile, setWizardStep]);

  useEffect(() => {
    let active = true;
    async function syncRuleset() {
      try {
        const existing = await getCachedRuleset(activeStateCode);
        if (existing && active) {
          setCachedVersion(existing.rulesetVersion);
        }
        if (navigator.onLine) {
          const api = await getApiClient();
          const bundle = await api.getRulesetBundle(activeStateCode);
          await cacheStateRuleset(bundle);
          if (active) setCachedVersion(bundle.rulesetVersion);
        }
      } catch {
        // Offline cache already checked above
      }
    }
    void syncRuleset();
    return () => {
      active = false;
    };
  }, [activeStateCode]);

  const finishWizard = async () => {
    setSubmitting(true);
    const profilePayload: FarmerProfileInput = {
      stateCode: wizardProfile.stateCode ?? "MH",
      districtCode: wizardProfile.districtCode,
      farmerType: wizardProfile.farmerType,
      tenure: wizardProfile.tenure,
      landRange: wizardProfile.landRange,
      activities: wizardProfile.activities ?? [],
      crops: wizardProfile.crops ?? [],
      socialCategory: wizardProfile.socialCategory,
      gender: wizardProfile.gender,
      ageBand: wizardProfile.ageBand,
      hasBankAccount: wizardProfile.hasBankAccount,
      incomeBand: wizardProfile.incomeBand,
    };

    try {
      const cached = await getCachedRuleset(profilePayload.stateCode);
      if (!navigator.onLine && cached) {
        const offlineRes = evaluateEligibilityBatch(
          cached.bundle.schemes,
          profilePayload,
          `${cached.rulesetVersion} (offline)`,
        );
        setLastEvaluation(offlineRes);
        window.history.pushState(null, "", "/check/results");
        setShowOfflineResults(true);
        return;
      }

      try {
        const api = await getApiClient();
        const res = await api.evaluateEligibility({ profile: profilePayload });
        setLastEvaluation(res);
        router.push("/check/results");
      } catch {
        if (cached) {
          const offlineRes = evaluateEligibilityBatch(
            cached.bundle.schemes,
            profilePayload,
            `${cached.rulesetVersion} (offline)`,
          );
          setLastEvaluation(offlineRes);
          window.history.pushState(null, "", "/check/results");
          setShowOfflineResults(true);
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const goNext = () => {
    if (stepIndex < STEPS.length - 1) {
      setStepIndex((i) => i + 1);
    } else {
      void finishWizard();
    }
  };

  const handleUnknown = () => {
    if (currentStep === "hasBankAccount") {
      updateWizardProfile({ hasBankAccount: "UNSURE" });
    } else if (currentStep === "crops") {
      updateWizardProfile({ crops: [], activities: [] });
    } else if (currentStep !== "stateCode") {
      updateWizardProfile({ [currentStep]: undefined });
    }
    goNext();
  };

  const toggleCropOrActivity = (value: string, isAllied: boolean) => {
    if (isAllied) {
      const current = wizardProfile.activities ?? [];
      const next = current.includes(value)
        ? current.filter((x) => x !== value)
        : [...current, value];
      updateWizardProfile({ activities: next });
    } else {
      const current = wizardProfile.crops ?? [];
      const next = current.includes(value)
        ? current.filter((x) => x !== value)
        : [...current, value];
      updateWizardProfile({ crops: next });
    }
  };

  const pct = Math.round(((stepIndex + 1) / STEPS.length) * 100);

  if (showOfflineResults) {
    return (
      <EligibilityResultsView
        onEditAnswers={() => {
          window.history.pushState(null, "", "/check");
          setShowOfflineResults(false);
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold text-[var(--color-text-ink)]">{t("title")}</h1>
          <span className="text-sm font-bold text-[var(--color-primary)]">
            {t("stepProgress", { current: stepIndex + 1, total: STEPS.length })}
          </span>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--color-surface-subtle)]">
          <div
            className="h-full bg-[var(--color-primary)] transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>

        {cachedVersion ? (
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-trust-verified-text)]">
            <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("offlineReady", { state: activeStateRef?.name ?? activeStateCode })}</span>
          </p>
        ) : null}
      </div>

      <section className="space-y-5 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div>
          <h2 className="text-xl font-bold text-[var(--color-text-ink)]">
            {t(`steps.${currentStep}.question`)}
          </h2>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {t(`steps.${currentStep}.hint`)}
            {currentStep === "districtCode" ? ` (${DISTRICT_LIST_STATUS})` : null}
          </p>
        </div>

        {currentStep === "stateCode" ? (
          <div className="space-y-3">
            <label className="block space-y-1 text-sm font-semibold">
              <span>State / UT</span>
              <select
                value={activeStateCode}
                onChange={(e) =>
                  updateWizardProfile({ stateCode: e.target.value, districtCode: undefined })
                }
                className="min-h-12 w-full rounded-[var(--radius-input)] border-2 border-[var(--color-border)] bg-[var(--color-surface-white)] px-3 text-base font-medium"
              >
                {INDIAN_STATES_AND_UTS.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ) : null}

        {currentStep === "districtCode" ? (
          <div className="space-y-3">
            <p className="rounded bg-[var(--color-surface-sand)] px-3 py-2 text-xs text-[var(--color-text-muted)]">
              Note ({DISTRICT_LIST_STATUS}): this district list is optional and currently shows a
              representative subset. Choose Skip / I don&apos;t know if your district is unlisted.
            </p>
            {(activeStateRef?.districts ?? []).map((d) => (
              <OptionTile
                key={d.code}
                selected={wizardProfile.districtCode === d.code}
                onSelect={() => updateWizardProfile({ districtCode: d.code })}
                title={d.name}
                icon={<MapPin className="h-5 w-5" aria-hidden="true" />}
              />
            ))}
          </div>
        ) : null}

        {currentStep === "farmerType" ? (
          <div className="space-y-3">
            {(
              [
                { value: "CROP", title: "Field crops (cotton, wheat, paddy, pulses)", Icon: Sprout },
                { value: "HORTICULTURE", title: "Horticulture (fruits, vegetables, spices)", Icon: Sprout },
                { value: "DAIRY", title: "Dairy & livestock", Icon: Users },
                { value: "POULTRY", title: "Poultry / fisheries / beekeeping", Icon: Users },
                { value: "MIXED", title: "Mixed crops & livestock", Icon: Tractor },
              ] as const
            ).map(({ value, title, Icon }) => (
              <OptionTile
                key={value}
                selected={wizardProfile.farmerType === value}
                onSelect={() => updateWizardProfile({ farmerType: value })}
                title={title}
                icon={<Icon className="h-5 w-5" aria-hidden="true" />}
              />
            ))}
          </div>
        ) : null}

        {currentStep === "tenure" ? (
          <div className="space-y-3">
            {(
              [
                { value: "OWNER", title: "Landowner (land title in my own name)", sub: "7/12 or Khatauni in your name" },
                { value: "JOINT", title: "Joint / family land", sub: "Land in spouse, parent, or shared family name" },
                { value: "TENANT", title: "Tenant / leased land", sub: "I cultivate land I do not own" },
                { value: "SHARECROPPER", title: "Sharecropper / bataidar", sub: "I cultivate on crop-share basis" },
                { value: "LANDLESS_ALLIED", title: "No farmland — dairy, poultry, fisheries, or labour", sub: "Allied sector producer" },
              ] as const
            ).map((opt) => (
              <OptionTile
                key={opt.value}
                selected={wizardProfile.tenure === opt.value}
                onSelect={() => updateWizardProfile({ tenure: opt.value })}
                title={opt.title}
                subtitle={opt.sub}
                icon={<Landmark className="h-5 w-5" aria-hidden="true" />}
              />
            ))}
          </div>
        ) : null}

        {currentStep === "landRange" ? (
          <div className="space-y-3">
            {(
              [
                { value: "NONE", title: "No agricultural land" },
                { value: "UP_TO_1_HA", title: "Up to 1 hectare (up to 2.5 acres) — Marginal" },
                { value: "1_TO_2_HA", title: "1 to 2 hectares (2.5 to 5 acres) — Small" },
                { value: "2_TO_5_HA", title: "2 to 5 hectares (5 to 12.5 acres) — Medium" },
                { value: "ABOVE_5_HA", title: "Above 5 hectares (12.5+ acres)" },
              ] as const
            ).map((opt) => (
              <OptionTile
                key={opt.value}
                selected={wizardProfile.landRange === opt.value}
                onSelect={() => updateWizardProfile({ landRange: opt.value })}
                title={opt.title}
                icon={<MapPin className="h-5 w-5" aria-hidden="true" />}
              />
            ))}
          </div>
        ) : null}

        {currentStep === "crops" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { value: "cotton", label: "Cotton", allied: false },
              { value: "horticulture", label: "Fruits / Orchard", allied: false },
              { value: "sugarcane", label: "Sugarcane", allied: false },
              { value: "vegetables", label: "Vegetables", allied: false },
              { value: "paddy", label: "Paddy / Wheat / Pulses", allied: false },
              { value: "dairy", label: "Dairy / Milch animals", allied: true },
              { value: "poultry", label: "Poultry / Goat / Fisheries", allied: true },
              { value: "beekeeping", label: "Beekeeping / Sericulture", allied: true },
            ].map((item) => {
              const selected = item.allied
                ? (wizardProfile.activities ?? []).includes(item.value)
                : (wizardProfile.crops ?? []).includes(item.value);
              return (
                <OptionTile
                  key={item.value}
                  multi
                  selected={selected}
                  onSelect={() => toggleCropOrActivity(item.value, item.allied)}
                  title={item.label}
                  icon={<Sprout className="h-5 w-5" aria-hidden="true" />}
                />
              );
            })}
          </div>
        ) : null}

        {currentStep === "socialCategory" ? (
          <div className="space-y-3">
            {(
              [
                { value: "GENERAL", title: "General" },
                { value: "OBC", title: "OBC" },
                { value: "SC", title: "Scheduled Caste (SC)" },
                { value: "ST", title: "Scheduled Tribe (ST)" },
                { value: "OTHER", title: "Other" },
              ] as const
            ).map((opt) => (
              <OptionTile
                key={opt.value}
                selected={wizardProfile.socialCategory === opt.value}
                onSelect={() => updateWizardProfile({ socialCategory: opt.value })}
                title={opt.title}
                icon={<Users className="h-5 w-5" aria-hidden="true" />}
              />
            ))}
          </div>
        ) : null}

        {currentStep === "gender" ? (
          <div className="space-y-3">
            {(
              [
                { value: "FEMALE", title: "Woman farmer / SHG member" },
                { value: "MALE", title: "Male farmer" },
                { value: "OTHER", title: "Other" },
              ] as const
            ).map((opt) => (
              <OptionTile
                key={opt.value}
                selected={wizardProfile.gender === opt.value}
                onSelect={() => updateWizardProfile({ gender: opt.value })}
                title={opt.title}
                icon={<User className="h-5 w-5" aria-hidden="true" />}
              />
            ))}
          </div>
        ) : null}

        {currentStep === "ageBand" ? (
          <div className="space-y-3">
            {(
              [
                { value: "18_TO_40", title: "18 to 40 years" },
                { value: "41_TO_60", title: "41 to 60 years" },
                { value: "ABOVE_60", title: "Above 60 years" },
                { value: "UNDER_18", title: "Under 18 years" },
              ] as const
            ).map((opt) => (
              <OptionTile
                key={opt.value}
                selected={wizardProfile.ageBand === opt.value}
                onSelect={() => updateWizardProfile({ ageBand: opt.value })}
                title={opt.title}
                icon={<User className="h-5 w-5" aria-hidden="true" />}
              />
            ))}
          </div>
        ) : null}

        {currentStep === "hasBankAccount" ? (
          <div className="space-y-3">
            {(
              [
                { value: "YES", title: "Yes, I have an active Aadhaar-seeded bank account" },
                { value: "NO", title: "No active bank account yet" },
                { value: "UNSURE", title: "Unsure if Aadhaar-seeded" },
              ] as const
            ).map((opt) => (
              <OptionTile
                key={opt.value}
                selected={wizardProfile.hasBankAccount === opt.value}
                onSelect={() => updateWizardProfile({ hasBankAccount: opt.value })}
                title={opt.title}
                icon={<Building2 className="h-5 w-5" aria-hidden="true" />}
              />
            ))}
          </div>
        ) : null}

        {currentStep === "incomeBand" ? (
          <div className="space-y-3">
            {(
              [
                { value: "BELOW_1L", title: "Below ₹1 lakh per year" },
                { value: "1L_TO_3L", title: "₹1 lakh to ₹3 lakh per year" },
                { value: "3L_TO_8L", title: "₹3 lakh to ₹8 lakh per year" },
                { value: "ABOVE_8L", title: "Above ₹8 lakh / income tax payer" },
              ] as const
            ).map((opt) => (
              <OptionTile
                key={opt.value}
                selected={wizardProfile.incomeBand === opt.value}
                onSelect={() => updateWizardProfile({ incomeBand: opt.value })}
                title={opt.title}
                icon={<Banknote className="h-5 w-5" aria-hidden="true" />}
              />
            ))}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
          <div className="flex flex-wrap gap-2">
            {stepIndex > 0 ? (
              <Button variant="secondary" onClick={() => setStepIndex((i) => Math.max(0, i - 1))}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{tc("back")}</span>
              </Button>
            ) : null}
            {currentStep !== "stateCode" ? (
              <Button variant="ghost" onClick={handleUnknown}>
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
                <span>{tc("iDontKnow")}</span>
              </Button>
            ) : null}
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={goNext}
            disabled={submitting}
          >
            {stepIndex === STEPS.length - 1 ? (
              <>
                <Check className="h-5 w-5" aria-hidden="true" />
                <span>{t("seeResultsNow")}</span>
              </>
            ) : (
              <>
                <span>{tc("next")}</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </>
            )}
          </Button>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-input)] bg-[var(--color-surface-white)] p-4 text-sm">
        <p className="text-[var(--color-text-muted)]">{t("saveProgressNote")}</p>
        {stepIndex < STEPS.length - 1 ? (
          <Button variant="secondary" onClick={finishWizard} disabled={submitting}>
            {t("seeResultsNow")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
