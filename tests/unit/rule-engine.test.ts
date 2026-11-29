import { describe, expect, it } from "vitest";
import { FIXTURE_SCHEMES } from "@fixtures/schemes.fixture";
import {
  evaluateEligibilityBatch,
  evaluateScheme,
  UnverifiedSchemeError,
} from "@/lib/rule-engine";
import { estimateBenefitFromFormula } from "@/lib/rule-engine/calculator";
import type { RulesetSchemeEntry } from "@/lib/api/types";

function toRulesetEntry(slug: string): RulesetSchemeEntry {
  const found = FIXTURE_SCHEMES.find((s) => s.detail.slug === slug);
  if (!found) throw new Error(`Missing fixture ${slug}`);
  const d = found.detail;
  return {
    schemeId: d.id,
    slug: d.slug,
    title: d.title,
    level: d.level,
    stateCode: d.stateCode ?? null,
    verificationState: d.trust.verificationState,
    rules: d.rules,
    benefitFormula: d.benefitFormula,
    trust: d.trust,
  };
}

describe("Eligibility rule engine (pure TypeScript)", () => {
  it("produces UNKNOWN reasons and MAYBE/CANNOT_TELL instead of guessing when inputs are missing", () => {
    const incomeScheme = toRulesetEntry("sample-income-support");
    const result = evaluateScheme(incomeScheme, {
      stateCode: "MH",
      hasBankAccount: "UNSURE",
    });

    expect(result.outcome).toBe("CANNOT_TELL");
    expect(result.reasons.every((r) => r.status === "UNKNOWN")).toBe(true);
    expect(result.missing.length).toBeGreaterThan(0);
    expect("eligible" in result).toBe(false);
    expect(result.trust.class).toBe("PRELIMINARY");
  });

  it("marks VERIFIED matching owner profile as LIKELY and preserves trust envelope", () => {
    const incomeScheme = toRulesetEntry("sample-income-support");
    const result = evaluateScheme(incomeScheme, {
      stateCode: "MH",
      tenure: "OWNER",
      hasBankAccount: "YES",
      incomeBand: "BELOW_1L",
    });

    expect(result.outcome).toBe("LIKELY");
    expect(result.isStale).toBe(false);
    expect(result.reasons.every((r) => r.status === "PASSED")).toBe(true);
  });

  it("evaluates STALE schemes and flags isStale=true while rejecting UNVERIFIED/UNDER_REVIEW", () => {
    const staleDairy = toRulesetEntry("sample-women-shg-dairy");
    const staleRes = evaluateScheme(staleDairy, {
      stateCode: "MH",
      gender: "FEMALE",
      shgMember: "YES",
      activities: ["dairy"],
      hasBankAccount: "YES",
    });
    expect(staleRes.outcome).toBe("LIKELY");
    expect(staleRes.isStale).toBe(true);
    expect(staleRes.trust.verificationState).toBe("STALE");

    const withoutShg = evaluateScheme(staleDairy, {
      stateCode: "MH",
      gender: "FEMALE",
      activities: ["dairy"],
      hasBankAccount: "YES",
    });
    expect(withoutShg.outcome).toBe("MAYBE");

    const draftScheme = toRulesetEntry("sample-mh-orchard-draft");
    expect(() => evaluateScheme(draftScheme, { stateCode: "MH" })).toThrow(UnverifiedSchemeError);

    const reviewScheme = toRulesetEntry("sample-pb-storage-review");
    expect(() => evaluateScheme(reviewScheme, { stateCode: "PB" })).toThrow(UnverifiedSchemeError);
  });

  it("batch evaluator never includes UNVERIFIED or UNDER_REVIEW schemes and returns viable tenant options", () => {
    const entries = FIXTURE_SCHEMES.map((s) => toRulesetEntry(s.detail.slug));
    const batch = evaluateEligibilityBatch(entries, {
      stateCode: "MH",
      tenure: "TENANT",
      hasBankAccount: "YES",
    });

    const slugs = batch.results.map((r) => r.slug);
    expect(slugs).not.toContain("sample-mh-orchard-draft");
    expect(slugs).not.toContain("sample-pb-storage-review");

    const tenantScheme = batch.results.find((r) => r.slug === "sample-tenant-crop-support");
    expect(tenantScheme?.outcome).toBe("LIKELY");

    const incomeScheme = batch.results.find((r) => r.slug === "sample-income-support");
    expect(incomeScheme?.outcome).toBe("NOT_ELIGIBLE");
  });

  it("computes benefit estimate with ESTIMATE trust class and respects scheme ceiling", () => {
    const drip = FIXTURE_SCHEMES.find((s) => s.detail.slug === "sample-mh-drip-irrigation")!;
    const estimate = estimateBenefitFromFormula(drip.detail.benefitFormula!, {
      unitCostInr: 140000,
      areaUnits: 2,
    });
    expect(estimate.maxInr).toBeLessThanOrEqual(75000);
    expect(estimate.trust.class).toBe("ESTIMATE");
    expect(estimate.cashFlowTimeline.length).toBe(3);
  });
});
