"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Wifi,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { getApiClient, type FarmerProfileInput, type StateDistrictItem } from "@/lib/api";
import {
  DISTRICT_LIST_STATUS,
  findStateByCode,
  INDIAN_STATES_AND_UTS,
} from "@/lib/data/indian-states";
import {
  clearDraftWizard,
  getCachedRuleset,
  loadDraftWizard,
  saveDraftWizard,
} from "@/lib/offline/db";
import { cacheStateRuleset } from "@/lib/offline/db";
import { evaluateEligibilityBatch } from "@/lib/rule-engine";
import {
  classifyLandRangeFromHectares,
  convertLandArea,
  getLandRangeThresholds,
  type LandUnit,
} from "@/lib/rule-engine/land-units";
import { useAppStore } from "@/lib/store/app-store";
import { Button } from "../ui/Button";
import { WizardOptionArtwork } from "../ui/Illustrations";
import { OptionTile } from "../ui/OptionTile";
import EligibilityResultsView from "./EligibilityResultsView";

type CoreStepId = "stateCode" | "tenure" | "landRange" | "farmerType" | "hasBankAccount";
type OptionalStepId =
  | "districtCode"
  | "socialCategory"
  | "gender"
  | "shgMember"
  | "ageBand"
  | "incomeBand";
type StepId = CoreStepId | OptionalStepId;
type WizardPhase = "CORE" | "CHECKPOINT" | "OPTIONAL";

const CORE_STEPS: CoreStepId[] = [
  "stateCode",
  "tenure",
  "landRange",
  "farmerType",
  "hasBankAccount",
];

const OPTIONAL_STEPS: OptionalStepId[] = [
  "districtCode",
  "socialCategory",
  "gender",
  "shgMember",
  "ageBand",
  "incomeBand",
];

const LAND_UNITS: Array<{ unit: LandUnit; label: string }> = [
  { unit: "ACRE", label: "Acres" },
  { unit: "HECTARE", label: "Hectares" },
  { unit: "GUNTHA", label: "Gunthas" },
  { unit: "BIGHA", label: "Bighas" },
];

function hasSavedProgress(profile: Partial<FarmerProfileInput>, step: number): boolean {
  return (
    step > 0 ||
    Boolean(profile.tenure) ||
    Boolean(profile.landRange) ||
    Boolean(profile.farmerType) ||
    Boolean(profile.hasBankAccount) ||
    Boolean(profile.districtCode) ||
    Boolean(profile.socialCategory) ||
    Boolean(profile.gender) ||
    Boolean(profile.shgMember) ||
    Boolean(profile.incomeBand) ||
    (profile.crops?.length ?? 0) > 0 ||
    (profile.activities?.length ?? 0) > 0
  );
}

export default function EligibilityWizard() {
  const t = useTranslations("wizard");
  const tc = useTranslations("common");
  const router = useRouter();

  const wizardProfile = useAppStore((s) => s.wizardProfile);
  const wizardStep = useAppStore((s) => s.wizardStep);
  const preferredLandUnit = useAppStore((s) => s.preferredLandUnit);
  const setPreferredLandUnit = useAppStore((s) => s.setPreferredLandUnit);
  const updateWizardProfile = useAppStore((s) => s.updateWizardProfile);
  const setWizardStep = useAppStore((s) => s.setWizardStep);
  const resetWizard = useAppStore((s) => s.resetWizard);
  const setLastEvaluation = useAppStore((s) => s.setLastEvaluation);

  const [promptSavedChoice, setPromptSavedChoice] = useState(false);
  const [resumeDecided, setResumeDecided] = useState(false);
  const [phase, setPhase] = useState<WizardPhase>("CORE");
  const [stepIndex, setStepIndex] = useState(0);

  const [landAreaText, setLandAreaText] = useState("");
  const [under18Notice, setUnder18Notice] = useState(false);
  const [districtItems, setDistrictItems] = useState<StateDistrictItem[]>([]);
  const [districtComplete, setDistrictComplete] = useState(false);
  const [districtStatusNote, setDistrictStatusNote] = useState<string>(DISTRICT_LIST_STATUS);
  const [districtFilter, setDistrictFilter] = useState("");

  const [cachedVersion, setCachedVersion] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showOfflineResults, setShowOfflineResults] = useState(false);

  const activeStateCode = wizardProfile.stateCode ?? "MH";
  const activeStateRef = useMemo(() => findStateByCode(activeStateCode), [activeStateCode]);

  const currentStep: StepId =
    phase === "OPTIONAL"
      ? (OPTIONAL_STEPS[stepIndex] ?? "districtCode")
      : (CORE_STEPS[stepIndex] ?? "stateCode");

  // Detect previously stored draft answers once on mount; prompt user explicitly instead of silent restore
  useEffect(() => {
    let active = true;

    async function checkSavedDraft() {
      const stateSnap = useAppStore.getState();
      const draft = await loadDraftWizard().catch(() => undefined);
      if (!active) return;

      const storeHasProgress = hasSavedProgress(stateSnap.wizardProfile, stateSnap.wizardStep);
      const dexieHasProgress =
        draft !== undefined && hasSavedProgress(draft.profile, draft.currentStepIndex);

      if (storeHasProgress || dexieHasProgress) {
        setPromptSavedChoice(true);
      } else {
        setResumeDecided(true);
      }
    }

    void checkSavedDraft();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    router.prefetch("/check/results");
    void import("./EligibilityResultsView");
  }, [router]);

  useEffect(() => {
    if (!resumeDecided) return;
    const flatStep = phase === "CORE" ? stepIndex : CORE_STEPS.length + stepIndex;
    setWizardStep(flatStep);
    if (hasSavedProgress(wizardProfile, flatStep)) {
      const safeToPersist: Partial<FarmerProfileInput> = { ...wizardProfile };
      if (safeToPersist.ageBand === "UNDER_18") {
        delete safeToPersist.ageBand;
      }
      void saveDraftWizard(safeToPersist, flatStep);
    }
  }, [phase, stepIndex, wizardProfile, resumeDecided, setWizardStep]);

  // Sync offline ruleset bundle for chosen state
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

  // Load district list from dedicated API when user enters optional district step or changes state
  useEffect(() => {
    let active = true;
    async function fetchDistricts() {
      try {
        const api = await getApiClient();
        const res = await api.getStateDistricts(activeStateCode);
        if (!active) return;
        setDistrictItems(res.districts);
        setDistrictComplete(res.complete);
        setDistrictStatusNote(res.sourceLabel);
      } catch {
        if (!active) return;
        setDistrictItems(
          (activeStateRef?.districts ?? []).map((d) => ({ code: d.code, name: d.name })),
        );
        setDistrictComplete(false);
        setDistrictStatusNote(DISTRICT_LIST_STATUS);
      }
    }
    void fetchDistricts();
    return () => {
      active = false;
    };
  }, [activeStateCode, activeStateRef]);

  const handleContinueSaved = async () => {
    const draft = await loadDraftWizard().catch(() => undefined);
    if (draft && !hasSavedProgress(wizardProfile, wizardStep)) {
      updateWizardProfile(draft.profile);
    }
    const storedFlatStep = Math.max(wizardStep, draft?.currentStepIndex ?? 0);
    if (storedFlatStep >= CORE_STEPS.length) {
      setPhase("OPTIONAL");
      setStepIndex(Math.min(storedFlatStep - CORE_STEPS.length, OPTIONAL_STEPS.length - 1));
    } else {
      setPhase("CORE");
      setStepIndex(Math.min(storedFlatStep, CORE_STEPS.length - 1));
    }
    setPromptSavedChoice(false);
    setResumeDecided(true);
  };

  const handleStartFresh = async () => {
    resetWizard();
    await clearDraftWizard().catch(() => undefined);
    setLandAreaText("");
    setUnder18Notice(false);
    setPhase("CORE");
    setStepIndex(0);
    setPromptSavedChoice(false);
    setResumeDecided(true);
  };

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
      shgMember: wizardProfile.shgMember,
      // Never submit minor age choice if someone tapped Under 18
      ageBand: wizardProfile.ageBand === "UNDER_18" ? undefined : wizardProfile.ageBand,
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
    if (phase === "CORE") {
      if (stepIndex < CORE_STEPS.length - 1) {
        setStepIndex((i) => i + 1);
      } else {
        setPhase("CHECKPOINT");
      }
      return;
    }

    if (phase === "OPTIONAL") {
      if (stepIndex < OPTIONAL_STEPS.length - 1) {
        setStepIndex((i) => i + 1);
      } else {
        void finishWizard();
      }
    }
  };

  const goBack = () => {
    if (phase === "CHECKPOINT") {
      setPhase("CORE");
      setStepIndex(CORE_STEPS.length - 1);
      return;
    }
    if (phase === "OPTIONAL") {
      if (stepIndex > 0) {
        setStepIndex((i) => i - 1);
      } else {
        setPhase("CHECKPOINT");
      }
      return;
    }
    if (stepIndex > 0) {
      setStepIndex((i) => i - 1);
    }
  };

  const handleUnknown = () => {
    if (currentStep === "hasBankAccount") {
      updateWizardProfile({ hasBankAccount: "UNSURE" });
    } else if (currentStep === "shgMember") {
      updateWizardProfile({ shgMember: "UNSURE" });
    } else if (currentStep === "farmerType") {
      updateWizardProfile({ farmerType: undefined, crops: [], activities: [] });
    } else if (currentStep !== "stateCode") {
      updateWizardProfile({ [currentStep]: undefined });
      if (currentStep === "ageBand") setUnder18Notice(false);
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

  const handleLandInputChange = (raw: string) => {
    setLandAreaText(raw);
    const num = Number.parseFloat(raw);
    if (!raw.trim() || !Number.isFinite(num)) return;
    if (num <= 0) {
      updateWizardProfile({ landRange: "NONE" });
      return;
    }
    const conv = convertLandArea(num, preferredLandUnit);
    updateWizardProfile({
      landRange: classifyLandRangeFromHectares(conv.hectares),
    });
  };

  const convertedLandPreview = useMemo(() => {
    const num = Number.parseFloat(landAreaText);
    if (!Number.isFinite(num) || num <= 0) return null;
    return convertLandArea(num, preferredLandUnit);
  }, [landAreaText, preferredLandUnit]);

  const landRangeLabels = useMemo(
    () => getLandRangeThresholds(preferredLandUnit),
    [preferredLandUnit],
  );

  const visibleDistricts = useMemo(() => {
    const q = districtFilter.trim().toLowerCase();
    if (!q) return districtItems;
    return districtItems.filter((d) => d.name.toLowerCase().includes(q));
  }, [districtItems, districtFilter]);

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

  // Explicit prompt before restoring previously stored device draft
  if (promptSavedChoice) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <section className="space-y-4 rounded-[var(--radius-card)] border-2 border-[var(--color-primary)] bg-[var(--color-surface-white)] p-6 shadow-[var(--shadow-card)]">
          <div className="flex items-start gap-3">
            <RotateCcw className="mt-1 h-6 w-6 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
            <div className="space-y-1">
              <h1 className="text-2xl font-bold text-[var(--color-text-ink)]">
                {t("continuePromptTitle")}
              </h1>
              <p className="text-base text-[var(--color-text-muted)]">
                {t("continuePromptBody")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button variant="primary" size="lg" onClick={() => void handleContinueSaved()}>
              <span>{t("continueSavedCta")}</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Button>
            <Button variant="secondary" size="lg" onClick={() => void handleStartFresh()}>
              <span>{t("startFreshCta")}</span>
            </Button>
          </div>
        </section>
      </div>
    );
  }

  // Checkpoint between 5 core questions and 6 optional questions
  if (phase === "CHECKPOINT") {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--color-surface-subtle)]">
          <div className="h-full w-full bg-[var(--color-primary)] transition-all" />
        </div>

        <section className="space-y-5 rounded-[var(--radius-card)] border-2 border-[var(--color-primary)] bg-[var(--color-surface-white)] p-6 shadow-[var(--shadow-card)]">
          <span className="inline-flex items-center gap-2 rounded-[var(--radius-chip)] bg-[var(--color-trust-verified-bg)] px-3 py-1 text-sm font-bold text-[var(--color-trust-verified-text)]">
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>{t("coreDoneNote")}</span>
          </span>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-[var(--color-text-ink)]">
              {t("improveCheckpointTitle")}
            </h1>
            <p className="text-base text-[var(--color-text-muted)]">
              {t("improveCheckpointBody")}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              variant="primary"
              size="lg"
              onClick={() => void finishWizard()}
              disabled={submitting}
            >
              <Check className="h-5 w-5" aria-hidden="true" />
              <span>{t("seeResultsNow")}</span>
            </Button>

            <Button
              variant="secondary"
              size="lg"
              onClick={() => {
                setPhase("OPTIONAL");
                setStepIndex(0);
              }}
              disabled={submitting}
            >
              <Sparkles className="h-5 w-5" aria-hidden="true" />
              <span>{t("improveResultsCta")}</span>
            </Button>
          </div>

          <div className="border-t border-[var(--color-border)] pt-3">
            <Button variant="ghost" onClick={goBack}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{tc("back")}</span>
            </Button>
          </div>
        </section>
      </div>
    );
  }

  const totalInPhase = phase === "OPTIONAL" ? OPTIONAL_STEPS.length : CORE_STEPS.length;
  const pct = Math.round(((stepIndex + 1) / totalInPhase) * 100);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-[var(--color-text-ink)]">{t("title")}</h1>
            {phase === "OPTIONAL" ? (
              <span className="rounded-[var(--radius-chip)] bg-[var(--color-surface-subtle)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-primary)]">
                {t("optionalBadge")}
              </span>
            ) : null}
          </div>
          <span className="text-sm font-bold text-[var(--color-primary)]">
            {t("stepProgress", { current: stepIndex + 1, total: totalInPhase })}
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
          </p>
        </div>

        {/* Core Step 1: State / UT */}
        {currentStep === "stateCode" ? (
          <div className="space-y-3">
            <label className="block space-y-1 text-sm font-semibold">
              <span>{t("steps.stateCode.question")}</span>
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

        {/* Core Step 2: Land relationship */}
        {currentStep === "tenure" ? (
          <div className="space-y-3">
            {(
              [
                {
                  value: "OWNER",
                  title: "Landowner (title in my own name)",
                  sub: "7/12, Khatauni, or Patta in your own name",
                },
                {
                  value: "JOINT",
                  title: "Joint / family land",
                  sub: "Land in spouse, parent, or shared family name",
                },
                {
                  value: "TENANT",
                  title: "Tenant / leased land",
                  sub: "I cultivate land taken on lease",
                },
                {
                  value: "SHARECROPPER",
                  title: "Sharecropper / bataidar",
                  sub: "I cultivate on crop-share basis",
                },
                {
                  value: "LANDLESS_ALLIED",
                  title: "No farmland — dairy, poultry, fisheries, or farm labour",
                  sub: "Allied sector producer without agricultural land",
                },
              ] as const
            ).map((opt) => (
              <OptionTile
                key={opt.value}
                selected={wizardProfile.tenure === opt.value}
                onSelect={() => updateWizardProfile({ tenure: opt.value })}
                title={opt.title}
                subtitle={opt.sub}
                icon={<WizardOptionArtwork optionId={`tenure:${opt.value}`} />}
              />
            ))}
          </div>
        ) : null}

        {/* Core Step 3: Land size with unit converter */}
        {currentStep === "landRange" ? (
          <div className="space-y-4">
            <div className="space-y-3 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-sand)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[var(--color-text-ink)]">
                  {t("landUnitLabel")}
                </span>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("landUnitLabel")}>
                  {LAND_UNITS.map((u) => (
                    <button
                      key={u.unit}
                      type="button"
                      onClick={() => setPreferredLandUnit(u.unit)}
                      className={`min-h-9 rounded-[var(--radius-chip)] px-3 py-1 text-xs font-bold transition-colors ${
                        preferredLandUnit === u.unit
                          ? "bg-[var(--color-primary)] text-[var(--color-on-primary)]"
                          : "border border-[var(--color-border)] bg-[var(--color-surface-white)] text-[var(--color-text-ink)]"
                      }`}
                    >
                      {u.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block space-y-1 text-xs font-semibold text-[var(--color-text-muted)]">
                <span>{t("landUnitHelper")}</span>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  inputMode="decimal"
                  value={landAreaText}
                  onChange={(e) => handleLandInputChange(e.target.value)}
                  placeholder={`e.g. 2.5 (${preferredLandUnit.toLowerCase()})`}
                  className="min-h-11 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] px-3 text-base text-[var(--color-text-ink)]"
                />
              </label>

              {convertedLandPreview ? (
                <p className="text-xs font-semibold text-[var(--color-primary)]">
                  {convertedLandPreview.acres.toFixed(2)} acres ·{" "}
                  {convertedLandPreview.hectares.toFixed(2)} hectares ·{" "}
                  {Math.round(convertedLandPreview.gunthas)} gunthas ·{" "}
                  {convertedLandPreview.bighas.toFixed(1)} bighas
                </p>
              ) : null}
            </div>

            <div className="space-y-3">
              {(["NONE", "UP_TO_1_HA", "1_TO_2_HA", "2_TO_5_HA", "ABOVE_5_HA"] as const).map(
                (val) => (
                  <OptionTile
                    key={val}
                    selected={wizardProfile.landRange === val}
                    onSelect={() => updateWizardProfile({ landRange: val })}
                    title={landRangeLabels[val]}
                    icon={<WizardOptionArtwork optionId={`land:${val}`} />}
                  />
                ),
              )}
            </div>
          </div>
        ) : null}

        {/* Core Step 4: Main activity + optional crops / livestock */}
        {currentStep === "farmerType" ? (
          <div className="space-y-5">
            <div className="space-y-3">
              {(
                [
                  { value: "CROP", title: "Field crops (cotton, wheat, paddy, pulses)" },
                  { value: "HORTICULTURE", title: "Horticulture (fruits, vegetables, spices)" },
                  { value: "DAIRY", title: "Dairy & livestock" },
                  { value: "POULTRY", title: "Poultry, goat, fisheries, or beekeeping" },
                  { value: "MIXED", title: "Mixed crops & livestock" },
                ] as const
              ).map(({ value, title }) => (
                <OptionTile
                  key={value}
                  selected={wizardProfile.farmerType === value}
                  onSelect={() => updateWizardProfile({ farmerType: value })}
                  title={title}
                  icon={<WizardOptionArtwork optionId={`activity:${value}`} />}
                />
              ))}
            </div>

            <div className="space-y-2 border-t border-[var(--color-border)] pt-4">
              <p className="text-sm font-bold text-[var(--color-text-ink)]">
                Specific crops or allied work (tick any that apply)
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {[
                  { value: "paddy", label: "Paddy / Wheat / Pulses", allied: false },
                  { value: "cotton", label: "Cotton", allied: false },
                  { value: "sugarcane", label: "Sugarcane", allied: false },
                  { value: "horticulture", label: "Fruits / Orchard", allied: false },
                  { value: "vegetables", label: "Vegetables", allied: false },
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
                      icon={<WizardOptionArtwork optionId={`crop:${item.value}`} />}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}

        {/* Core Step 5: Aadhaar-seeded bank account */}
        {currentStep === "hasBankAccount" ? (
          <div className="space-y-3">
            {(
              [
                {
                  value: "YES",
                  title: "Yes, my bank account is linked to Aadhaar",
                },
                {
                  value: "NO",
                  title: "No bank account / not linked yet",
                },
                {
                  value: "UNSURE",
                  title: "Not sure if linked",
                },
              ] as const
            ).map((opt) => (
              <OptionTile
                key={opt.value}
                selected={wizardProfile.hasBankAccount === opt.value}
                onSelect={() => updateWizardProfile({ hasBankAccount: opt.value })}
                title={opt.title}
                icon={<WizardOptionArtwork optionId={`bank:${opt.value}`} />}
              />
            ))}
          </div>
        ) : null}

        {/* Optional Step 1: District */}
        {currentStep === "districtCode" ? (
          <div className="space-y-3">
            {!districtComplete ? (
              <p className="rounded bg-[var(--color-surface-sand)] px-3 py-2 text-xs font-medium text-[var(--color-text-muted)]">
                {districtStatusNote}
              </p>
            ) : null}

            {districtItems.length > 8 ? (
              <input
                type="search"
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                placeholder="Type district name to filter..."
                aria-label="Filter districts"
                className="min-h-11 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] px-3 text-sm"
              />
            ) : null}

            <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {visibleDistricts.map((d) => (
                <OptionTile
                  key={d.code}
                  selected={wizardProfile.districtCode === d.code}
                  onSelect={() => updateWizardProfile({ districtCode: d.code })}
                  title={d.name}
                  icon={<WizardOptionArtwork optionId={`district:${d.code}`} />}
                />
              ))}
            </div>
          </div>
        ) : null}

        {/* Optional Step 2: Social category */}
        {currentStep === "socialCategory" ? (
          <div className="space-y-3">
            {(
              [
                { value: "GENERAL", title: "General" },
                { value: "OBC", title: "Other Backward Class (OBC)" },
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
                icon={<WizardOptionArtwork optionId={`cat:${opt.value}`} />}
              />
            ))}
          </div>
        ) : null}

        {/* Optional Step 3: Gender */}
        {currentStep === "gender" ? (
          <div className="space-y-3">
            {(
              [
                { value: "FEMALE", title: "Woman farmer" },
                { value: "MALE", title: "Man" },
                { value: "OTHER", title: "Other" },
              ] as const
            ).map((opt) => (
              <OptionTile
                key={opt.value}
                selected={wizardProfile.gender === opt.value}
                onSelect={() => updateWizardProfile({ gender: opt.value })}
                title={opt.title}
                icon={<WizardOptionArtwork optionId={`gender:${opt.value}`} />}
              />
            ))}
          </div>
        ) : null}

        {/* Optional Step 4: Separate SHG / FPO membership */}
        {currentStep === "shgMember" ? (
          <div className="space-y-3">
            {(
              [
                { value: "YES", title: "Yes, I belong to an SHG or FPO" },
                { value: "NO", title: "No" },
                { value: "UNSURE", title: "Not sure" },
              ] as const
            ).map((opt) => (
              <OptionTile
                key={opt.value}
                selected={wizardProfile.shgMember === opt.value}
                onSelect={() => updateWizardProfile({ shgMember: opt.value })}
                title={opt.title}
                icon={<WizardOptionArtwork optionId={`shg:${opt.value}`} />}
              />
            ))}
          </div>
        ) : null}

        {/* Optional Step 5: Age group ordered youngest -> oldest; Under 18 never stored */}
        {currentStep === "ageBand" ? (
          <div className="space-y-3">
            {(
              [
                { value: "UNDER_18", title: "Under 18 years" },
                { value: "18_TO_40", title: "18 to 40 years" },
                { value: "41_TO_60", title: "41 to 60 years" },
                { value: "ABOVE_60", title: "Above 60 years" },
              ] as const
            ).map((opt) => {
              const isSelected =
                opt.value === "UNDER_18"
                  ? under18Notice
                  : !under18Notice && wizardProfile.ageBand === opt.value;
              return (
                <OptionTile
                  key={opt.value}
                  selected={isSelected}
                  onSelect={() => {
                    if (opt.value === "UNDER_18") {
                      setUnder18Notice(true);
                      updateWizardProfile({ ageBand: undefined });
                    } else {
                      setUnder18Notice(false);
                      updateWizardProfile({ ageBand: opt.value });
                    }
                  }}
                  title={opt.title}
                  icon={<WizardOptionArtwork optionId={`age:${opt.value}`} />}
                />
              );
            })}

            {under18Notice ? (
              <div
                role="status"
                className="rounded-[var(--radius-input)] border border-[var(--color-accent)] bg-[var(--color-trust-estimate-bg)] p-3 text-sm font-medium text-[var(--color-text-ink)]"
              >
                {t("under18Note")}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Optional Step 6: Income band */}
        {currentStep === "incomeBand" ? (
          <div className="space-y-3">
            {(
              [
                { value: "BELOW_1L", title: "Below ₹1 lakh per year" },
                { value: "1L_TO_3L", title: "₹1 lakh to ₹3 lakh per year" },
                { value: "3L_TO_8L", title: "₹3 lakh to ₹8 lakh per year" },
                { value: "ABOVE_8L", title: "Above ₹8 lakh or income tax payer" },
              ] as const
            ).map((opt) => (
              <OptionTile
                key={opt.value}
                selected={wizardProfile.incomeBand === opt.value}
                onSelect={() => updateWizardProfile({ incomeBand: opt.value })}
                title={opt.title}
                icon={<WizardOptionArtwork optionId={`income:${opt.value}`} />}
              />
            ))}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
          <div className="flex flex-wrap gap-2">
            {phase === "OPTIONAL" || stepIndex > 0 ? (
              <Button variant="secondary" onClick={goBack}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{tc("back")}</span>
              </Button>
            ) : null}
            {currentStep !== "stateCode" ? (
              <Button variant="ghost" onClick={handleUnknown}>
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
                <span>{phase === "OPTIONAL" ? tc("skip") : tc("iDontKnow")}</span>
              </Button>
            ) : null}
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={goNext}
            disabled={submitting}
          >
            {phase === "OPTIONAL" && stepIndex === OPTIONAL_STEPS.length - 1 ? (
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
        {phase === "OPTIONAL" && stepIndex < OPTIONAL_STEPS.length - 1 ? (
          <Button variant="secondary" onClick={() => void finishWizard()} disabled={submitting}>
            {t("seeResultsNow")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
