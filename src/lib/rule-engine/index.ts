import type {
  EligibilityEvaluateResponse,
  EligibilityOutcome,
  EligibilityReason,
  EligibilityResultItem,
  EligibilityRuleItem,
  FarmerProfileInput,
  MissingFieldNote,
  RulesetSchemeEntry,
  VerificationState,
} from "../api/types";
import { estimateBenefitSummary } from "./calculator";

export class UnverifiedSchemeError extends Error {
  public readonly schemeId: string;
  public readonly verificationState: VerificationState;

  constructor(schemeId: string, verificationState: VerificationState) {
    super(
      `Scheme "${schemeId}" has verificationState "${verificationState}". Only VERIFIED or STALE schemes can be evaluated.`,
    );
    this.name = "UnverifiedSchemeError";
    this.schemeId = schemeId;
    this.verificationState = verificationState;
  }
}

const LAND_RANK: Record<string, number> = {
  NONE: 0,
  UP_TO_1_HA: 1,
  "1_TO_2_HA": 2,
  "2_TO_5_HA": 3,
  ABOVE_5_HA: 4,
};

const INCOME_RANK: Record<string, number> = {
  BELOW_1L: 1,
  "1L_TO_3L": 2,
  "3L_TO_8L": 3,
  ABOVE_8L: 4,
};

const AGE_RANK: Record<string, number> = {
  UNDER_18: 0,
  "18_TO_40": 1,
  "41_TO_60": 2,
  ABOVE_60: 3,
};

function getOrderedRank(field: EligibilityRuleItem["field"], raw: string): number | null {
  if (field === "landRange") return LAND_RANK[raw] ?? null;
  if (field === "incomeBand") return INCOME_RANK[raw] ?? null;
  if (field === "ageBand") return AGE_RANK[raw] ?? null;
  return null;
}

function getFieldValue(
  profile: FarmerProfileInput,
  field: EligibilityRuleItem["field"],
): string | string[] | undefined {
  const val = profile[field];
  if (val === undefined || val === null) return undefined;
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (trimmed === "" || trimmed === "UNSURE") return undefined;
    return trimmed;
  }
  if (Array.isArray(val)) {
    return val.length === 0 ? undefined : val;
  }
  return undefined;
}

function evaluateSingleRule(
  rule: EligibilityRuleItem,
  profile: FarmerProfileInput,
): "PASSED" | "FAILED" | "UNKNOWN" {
  const input = getFieldValue(profile, rule.field);
  if (input === undefined) {
    return "UNKNOWN";
  }

  if (rule.operator === "eq") {
    if (typeof input !== "string" || typeof rule.value !== "string") return "UNKNOWN";
    return input === rule.value ? "PASSED" : "FAILED";
  }

  if (rule.operator === "neq") {
    if (typeof input !== "string" || typeof rule.value !== "string") return "UNKNOWN";
    return input !== rule.value ? "PASSED" : "FAILED";
  }

  if (rule.operator === "in") {
    if (typeof input !== "string" || !Array.isArray(rule.value)) return "UNKNOWN";
    return rule.value.includes(input) ? "PASSED" : "FAILED";
  }

  if (rule.operator === "not_in") {
    if (typeof input !== "string" || !Array.isArray(rule.value)) return "UNKNOWN";
    return !rule.value.includes(input) ? "PASSED" : "FAILED";
  }

  if (rule.operator === "contains_any") {
    const list = Array.isArray(input) ? input : [input];
    if (!Array.isArray(rule.value)) return "UNKNOWN";
    return list.some((item) => (rule.value as string[]).includes(item)) ? "PASSED" : "FAILED";
  }

  if (rule.operator === "lte" || rule.operator === "gte") {
    if (typeof input !== "string" || typeof rule.value !== "string") return "UNKNOWN";
    const inputRank = getOrderedRank(rule.field, input);
    const targetRank = getOrderedRank(rule.field, rule.value);
    if (inputRank === null || targetRank === null) return "UNKNOWN";
    return rule.operator === "lte"
      ? inputRank <= targetRank
        ? "PASSED"
        : "FAILED"
      : inputRank >= targetRank
        ? "PASSED"
        : "FAILED";
  }

  return "UNKNOWN";
}

export function isEvaluableState(state: VerificationState): boolean {
  return state === "VERIFIED" || state === "STALE";
}

export function evaluateScheme(
  scheme: RulesetSchemeEntry,
  profile: FarmerProfileInput,
  rulesetVersion = "v1",
): EligibilityResultItem {
  if (!isEvaluableState(scheme.verificationState)) {
    throw new UnverifiedSchemeError(scheme.schemeId, scheme.verificationState);
  }

  const reasons: EligibilityReason[] = [];
  const missing: MissingFieldNote[] = [];
  let hardNonRecoverableFailed = false;
  let recoverableOrSoftFailedCount = 0;
  let hardPassedCount = 0;
  let hardUnknownCount = 0;
  let anyUnknown = false;

  for (const rule of scheme.rules) {
    const status = evaluateSingleRule(rule, profile);
    reasons.push({
      ruleId: rule.id,
      status,
      messageKey: rule.messageKey,
      params: {
        field: rule.field,
        expected: rule.value,
        description: rule.description.en,
      },
      severity: rule.severity,
    });

    if (status === "UNKNOWN") {
      anyUnknown = true;
      if (rule.severity === "HARD") hardUnknownCount += 1;
      if (!missing.some((m) => m.field === rule.field)) {
        missing.push({
          field: rule.field,
          whyItMatters:
            rule.whyItMattersKey ?? `Needed to confirm: ${rule.description.en}`,
        });
      }
    } else if (status === "FAILED") {
      if (rule.severity === "HARD" && !rule.recoverable) {
        hardNonRecoverableFailed = true;
      } else {
        recoverableOrSoftFailedCount += 1;
      }
    } else if (status === "PASSED" && rule.severity === "HARD") {
      hardPassedCount += 1;
    }
  }

  let outcome: EligibilityOutcome;
  if (hardNonRecoverableFailed) {
    outcome = "NOT_ELIGIBLE";
  } else if (recoverableOrSoftFailedCount > 0) {
    outcome = recoverableOrSoftFailedCount <= 2 ? "ALMOST" : "NOT_ELIGIBLE";
  } else if (scheme.rules.length > 0 && !anyUnknown) {
    outcome = "LIKELY";
  } else if (hardPassedCount > 0 && hardUnknownCount <= 1 && !anyUnknown) {
    outcome = "LIKELY";
  } else if (hardPassedCount > 0) {
    outcome = "MAYBE";
  } else {
    outcome = "CANNOT_TELL";
  }

  const nextStep =
    outcome === "NOT_ELIGIBLE"
      ? { type: "ALTERNATIVES" as const, ref: `/schemes/${scheme.slug}` }
      : outcome === "CANNOT_TELL" || outcome === "MAYBE"
        ? { type: "COMPLETE_PROFILE" as const, ref: `/schemes/${scheme.slug}` }
        : { type: "CHECKLIST" as const, ref: `/schemes/${scheme.slug}?tab=documents` };

  return {
    schemeId: scheme.schemeId,
    slug: scheme.slug,
    title: scheme.title,
    outcome,
    reasons,
    missing,
    nextStep,
    estimatedBenefit: scheme.benefitFormula
      ? estimateBenefitSummary(scheme.benefitFormula)
      : undefined,
    isStale: scheme.verificationState === "STALE",
    trust: {
      class: "PRELIMINARY",
      verificationState: scheme.verificationState,
      verifiedAt: scheme.trust.verifiedAt,
      expiresAt: scheme.trust.expiresAt,
      sources: scheme.trust.sources,
      rulesetVersion,
    },
  };
}

const OUTCOME_ORDER: Record<EligibilityOutcome, number> = {
  LIKELY: 0,
  ALMOST: 1,
  MAYBE: 2,
  CANNOT_TELL: 3,
  NOT_ELIGIBLE: 4,
};

export function evaluateEligibilityBatch(
  schemes: RulesetSchemeEntry[],
  profile: FarmerProfileInput,
  rulesetVersion = "v1",
  evaluatedAt = new Date().toISOString(),
): EligibilityEvaluateResponse {
  const evaluable = schemes.filter((s) => isEvaluableState(s.verificationState));
  const results = evaluable
    .map((scheme) => evaluateScheme(scheme, profile, rulesetVersion))
    .sort((a, b) => OUTCOME_ORDER[a.outcome] - OUTCOME_ORDER[b.outcome]);

  return {
    rulesetVersion,
    evaluatedAt,
    results,
    disclaimerKey: "common.preliminaryDisclaimer",
  };
}
