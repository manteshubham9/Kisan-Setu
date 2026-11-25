import type {
  BenefitFormula,
  BenefitEstimateResponse,
  CashFlowItem,
  EstimatedBenefitSummary,
} from "../api/types";

export function estimateBenefitSummary(formula: BenefitFormula): EstimatedBenefitSummary {
  const defaultInputs: Record<string, number> = {};
  for (const input of formula.inputs) {
    defaultInputs[input.key] = input.defaultValue;
  }
  const full = estimateBenefitFromFormula(formula, defaultInputs);
  return {
    min: full.minInr,
    max: full.maxInr,
    currency: "INR",
    assumptions: full.assumptions.map((a) => a.en),
  };
}

export function estimateBenefitFromFormula(
  formula: BenefitFormula,
  rawInputs: Record<string, number>,
): BenefitEstimateResponse {
  const inputs: Record<string, number> = {};
  for (const field of formula.inputs) {
    const val = rawInputs[field.key];
    const safeVal = typeof val === "number" && Number.isFinite(val) ? val : field.defaultValue;
    inputs[field.key] = Math.max(field.min, Math.min(field.max, safeVal));
  }

  let minInr = 0;
  let maxInr = 0;

  if (formula.kind === "FIXED_INSTALLMENT") {
    const count = inputs.installments ?? formula.installmentsCount ?? 3;
    const perInstallment = formula.installmentAmountInr ?? 2000;
    const computed = Math.min(formula.ceilingInr, count * perInstallment);
    minInr = computed;
    maxInr = computed;
  } else if (formula.kind === "SUBSIDY_PERCENT") {
    const unitCost = inputs.unitCostInr ?? 50000;
    const areaUnits = inputs.areaUnits ?? 1;
    const rate = (formula.ratePercent ?? 50) / 100;
    const gross = unitCost * areaUnits * rate;
    const cappedMax = Math.min(formula.ceilingInr, Math.round(gross));
    const conservativeMin = Math.min(cappedMax, Math.round(gross * 0.8));
    minInr = conservativeMin;
    maxInr = cappedMax;
  } else {
    // PREMIUM_COVERAGE
    const sumInsured = inputs.sumInsuredInr ?? 40000;
    const coverageMax = Math.min(formula.ceilingInr, Math.round(sumInsured));
    minInr = Math.round(coverageMax * 0.25);
    maxInr = coverageMax;
  }

  const cashFlowTimeline: CashFlowItem[] = [
    {
      phase: "FARMER_SPEND",
      timing: {
        en: formula.kind === "SUBSIDY_PERCENT" ? "Upfront purchase / work order" : "Before seasonal cutoff",
        hi: "प्रारंभिक खरीद / आवेदन के समय",
        mr: "सुरुवातीच्या खरेदी / अर्जाच्या वेळी",
      },
      description: formula.cashFlowNote,
    },
    {
      phase: "VERIFICATION",
      timing: {
        en: "15–45 days after submission (varies by department)",
        hi: "जमा करने के 15–45 दिन बाद",
        mr: "अर्ज केल्यानंतर १५–४५ दिवसांनी",
      },
      description: {
        en: "Field inspection or document verification by block/district officer.",
        hi: "ब्लॉक या जिला अधिकारी द्वारा दस्तावेज़ व खेत जांच।",
        mr: "तालुका किंवा जिल्हा अधिकाऱ्यांकडून कागदपत्र व शेत पडताळणी.",
      },
    },
    {
      phase: "REIMBURSEMENT_OR_CREDIT",
      timing: {
        en: "Direct Bank Transfer (DBT) post sanction",
        hi: "मंजूरी के बाद सीधे बैंक खाते में (DBT)",
        mr: "मंजुरीनंतर थेट बँक खात्यात (DBT)",
      },
      description: {
        en: "Estimate only — actual credit timing depends on state treasury release.",
        hi: "केवल अनुमान — वास्तविक भुगतान सरकारी कोष जारी होने पर निर्भर करता है।",
        mr: "फक्त अंदाज — प्रत्यक्ष जमा होणे शासकीय निधी वितरणावर अवलंबून असते.",
      },
    },
  ];

  return {
    schemeSlug: formula.schemeSlug,
    minInr,
    maxInr,
    ceilingInr: formula.ceilingInr,
    formulaText: formula.formulaDisplay,
    assumptions: formula.assumptions ?? [
      {
        en: "Assumes standard unit rates notified in the verified circular and no overlapping claim.",
        hi: "सत्यापित परिपत्रक की मानक दरों पर आधारित अनुमान।",
        mr: "पडताळलेल्या परिपत्रकातील मानक दरांवर आधारित अंदाज.",
      },
    ],
    cashFlowTimeline,
    rateDate: formula.rateDate,
    trust: {
      class: "ESTIMATE",
      verificationState: formula.trust.verificationState,
      verifiedAt: formula.trust.verifiedAt,
      expiresAt: formula.trust.expiresAt,
      sources: formula.trust.sources,
    },
  };
}
