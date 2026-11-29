import {
  FIXTURE_APPLICATIONS,
  FIXTURE_CONSENTS,
  FIXTURE_PROFILES,
  FIXTURE_REMINDERS,
  FIXTURE_SAVED_SCHEMES,
  FIXTURE_USER,
} from "@fixtures/user.fixture";
import { FIXTURE_SCHEMES } from "@fixtures/schemes.fixture";
import {
  FIXTURE_CONTACTS,
  FIXTURE_OFFICES,
  FIXTURE_STATE_COVERAGE,
} from "@fixtures/states.fixture";
import { INDIAN_STATES_AND_UTS } from "@/lib/data/indian-states";
import lgdDistrictsData from "@/lib/data/lgd-districts.generated.json";
import { evaluateEligibilityBatch, isEvaluableState } from "@/lib/rule-engine";
import { estimateBenefitFromFormula } from "@/lib/rule-engine/calculator";
import type {
  ApplicationEventCreate,
  AssistantQueryRequest,
  AssistantQueryResponse,
  AttachmentConfirmRequest,
  AttachmentConfirmResponse,
  AttachmentUploadRequest,
  AuthSessionResponse,
  BenefitEstimateRequest,
  CallbackRequestPayload,
  CallbackRequestResponse,
  ChecklistStateValue,
  CreateApplicationPayload,
  EligibilityEvaluateRequest,
  PatchApplicationPayload,
  ProblemDetails,
  ReminderCreatePayload,
  ReportRequest,
  RulesetSchemeEntry,
  SavedProfile,
  SavedProfileCreate,
  SavedSchemeEntry,
  SchemesQueryParams,
  SignedUploadResponse,
  StateDistrictsResponse,
  StateSummary,
  TrackedApplication,
  UserAccount,
  UserChecklistState,
  UserPatchPayload,
} from "@/lib/api/types";

interface MockMemoryState {
  user: UserAccount | null;
  accessToken: string | null;
  profiles: SavedProfile[];
  saved: SavedSchemeEntry[];
  applications: TrackedApplication[];
  checklists: Record<string, UserChecklistState>;
  reminders: typeof FIXTURE_REMINDERS;
  consents: typeof FIXTURE_CONSENTS;
  reports: Array<ReportRequest & { id: string; receivedAt: string }>;
  otpCooldown: Record<string, number[]>;
}

const state: MockMemoryState = {
  user: { ...FIXTURE_USER },
  accessToken: null,
  profiles: structuredClone(FIXTURE_PROFILES),
  saved: structuredClone(FIXTURE_SAVED_SCHEMES),
  applications: structuredClone(FIXTURE_APPLICATIONS),
  checklists: {},
  reminders: structuredClone(FIXTURE_REMINDERS),
  consents: structuredClone(FIXTURE_CONSENTS),
  reports: [],
  otpCooldown: {},
};

export function resetMockState(): void {
  state.user = { ...FIXTURE_USER };
  state.accessToken = null;
  state.profiles = structuredClone(FIXTURE_PROFILES);
  state.saved = structuredClone(FIXTURE_SAVED_SCHEMES);
  state.applications = structuredClone(FIXTURE_APPLICATIONS);
  state.checklists = {};
  state.reminders = structuredClone(FIXTURE_REMINDERS);
  state.consents = structuredClone(FIXTURE_CONSENTS);
  state.reports = [];
  state.otpCooldown = {};
}

function makeProblem(
  status: number,
  code: ProblemDetails["code"],
  title: string,
  detail: string,
): ProblemDetails {
  return {
    type: "https://kisansetu.local/problems/" + code.toLowerCase(),
    title,
    status,
    code,
    detail,
    traceId: "mock-" + Date.now().toString(36),
  };
}

function toRulesetEntries(stateCode?: string): RulesetSchemeEntry[] {
  return FIXTURE_SCHEMES.map((b) => b.detail)
    .filter((d) => !stateCode || d.level === "CENTRAL" || d.stateCode === stateCode)
    .map((d) => ({
      schemeId: d.id,
      slug: d.slug,
      title: d.title,
      level: d.level,
      stateCode: d.stateCode ?? null,
      verificationState: d.trust.verificationState,
      rules: d.rules,
      benefitFormula: d.benefitFormula,
      trust: d.trust,
    }));
}

export const mockStore = {
  querySchemes(params: SchemesQueryParams = {}) {
    const q = params.q?.trim().toLowerCase() ?? "";
    const stateFilter = params.state?.trim().toUpperCase();
    const includeUnverified = Boolean(params.includeUnverified);

    const inScope = FIXTURE_SCHEMES.map((b) => b.detail).filter((s) => {
      if (stateFilter && stateFilter !== "ALL") {
        if (s.level !== "CENTRAL" && s.stateCode !== stateFilter) return false;
      }
      if (params.level && s.level !== params.level) return false;
      if (params.sector && s.sector !== params.sector) return false;
      if (params.benefitType && s.benefitType !== params.benefitType) return false;
      if (params.farmerType && !s.farmerTypes.includes(params.farmerType)) return false;
      if (params.status && s.status !== params.status) return false;
      if (q) {
        const hay = [
          s.title.en,
          s.title.hi ?? "",
          s.title.mr ?? "",
          s.oneLineBenefit.en,
          s.sector,
          s.slug,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const unverifiedInScope = inScope.filter(
      (s) => !isEvaluableState(s.trust.verificationState),
    ).length;

    const visible = includeUnverified
      ? inScope
      : inScope.filter((s) => isEvaluableState(s.trust.verificationState));

    const limit = Math.min(50, Math.max(1, params.limit ?? 20));
    const startIdx = params.cursor ? Number.parseInt(params.cursor, 10) || 0 : 0;
    const slice = visible.slice(startIdx, startIdx + limit);
    const nextCursor = startIdx + limit < visible.length ? String(startIdx + limit) : null;

    return {
      items: slice,
      nextCursor,
      totalMatched: visible.length,
      unverifiedInScope,
    };
  },

  getScheme(slug: string) {
    const found = FIXTURE_SCHEMES.find((b) => b.detail.slug === slug || b.detail.id === slug);
    if (!found) {
      throw makeProblem(404, "NOT_FOUND", "Scheme not found", `No scheme with slug ${slug}`);
    }
    return found;
  },

  suggest(q: string, stateCode?: string) {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    return FIXTURE_SCHEMES.map((b) => b.detail)
      .filter((s) => isEvaluableState(s.trust.verificationState))
      .filter(
        (s) =>
          !stateCode || stateCode === "ALL" || s.level === "CENTRAL" || s.stateCode === stateCode,
      )
      .filter((s) =>
        [s.title.en, s.title.hi ?? "", s.title.mr ?? "", s.sector, s.slug]
          .join(" ")
          .toLowerCase()
          .includes(term),
      )
      .slice(0, 6)
      .map((s) => ({
        slug: s.slug,
        title: s.title,
        level: s.level,
        verificationState: s.trust.verificationState,
      }));
  },

  evaluateEligibility(payload: EligibilityEvaluateRequest) {
    const candidates = toRulesetEntries(payload.profile.stateCode).filter(
      (s) => !payload.schemeIds || payload.schemeIds.includes(s.schemeId),
    );
    return evaluateEligibilityBatch(candidates, payload.profile, "mock-ruleset-2026.11");
  },

  getRulesetBundle(stateCode: string) {
    const code = stateCode.toUpperCase();
    return {
      stateCode: code,
      rulesetVersion: "mock-ruleset-2026.11",
      generatedAt: "2026-11-10T00:00:00.000Z",
      schemes: toRulesetEntries(code).filter((s) => isEvaluableState(s.verificationState)),
    };
  },

  estimateBenefit(payload: BenefitEstimateRequest) {
    const found = this.getScheme(payload.schemeSlug);
    if (!found.detail.benefitFormula) {
      throw makeProblem(
        404,
        "NOT_FOUND",
        "Calculator unavailable",
        `No verified formula for ${payload.schemeSlug}`,
      );
    }
    return estimateBenefitFromFormula(found.detail.benefitFormula, payload.inputs);
  },

  getStates(): StateSummary[] {
    return INDIAN_STATES_AND_UTS.map((st) => {
      const cov = FIXTURE_STATE_COVERAGE[st.code];
      return {
        code: st.code,
        name: st.name,
        type: st.type,
        coverageStatus: cov?.coverageStatus ?? "NOT_STARTED",
        verifiedCount: cov?.verifiedCount ?? 0,
        staleCount: cov?.staleCount ?? 0,
        underReviewCount: cov?.underReviewCount ?? 0,
        totalInventoryCount: cov?.totalInventoryCount ?? 0,
        lastReviewedAt: cov?.lastReviewedAt ?? null,
      };
    });
  },

  getStateCoverage(code: string) {
    const ref = INDIAN_STATES_AND_UTS.find((s) => s.code.toUpperCase() === code.toUpperCase());
    if (!ref) {
      throw makeProblem(404, "NOT_FOUND", "State not found", `Unknown state code ${code}`);
    }
    const summary = this.getStates().find((s) => s.code === ref.code)!;
    return {
      ...summary,
      statePortalUrl: ref.code === "MH" ? "https://mahadbt.maharashtra.gov.in" : "https://agricoop.nic.in",
      districts: ref.districts,
      trust: {
        class: "VERIFIED" as const,
        verificationState: "VERIFIED" as const,
        verifiedAt: summary.lastReviewedAt ?? "2026-11-01",
        sources: [
          {
            id: "src-cov-" + ref.code,
            title: `[SAMPLE] Coverage Inventory for ${ref.name}`,
            publisher: "KisanSetu Stewardship Desk (Sample)",
            url: "https://agricoop.nic.in",
            retrievedAt: summary.lastReviewedAt ?? "2026-11-01",
          },
        ],
      },
    };
  },

  getStateDistricts(code: string): StateDistrictsResponse {
    const upper = code.toUpperCase();
    const ref = INDIAN_STATES_AND_UTS.find((s) => s.code === upper);
    if (!ref) {
      throw makeProblem(404, "NOT_FOUND", "State not found", `Unknown state code ${code}`);
    }
    const generatedStates = lgdDistrictsData.states as Record<
      string,
      Array<{ code: string; name: string; lgdCode?: string }>
    >;
    const importedList = generatedStates[upper];
    if (lgdDistrictsData.complete && Array.isArray(importedList) && importedList.length > 0) {
      return {
        stateCode: upper,
        version: lgdDistrictsData.version,
        complete: true,
        sourceLabel: lgdDistrictsData.sourceLabel,
        districts: importedList,
      };
    }
    return {
      stateCode: upper,
      version: lgdDistrictsData.version,
      complete: false,
      sourceLabel: "District list incomplete",
      districts: ref.districts.map((d) => ({ code: d.code, name: d.name })),
    };
  },

  queryAssistant(payload: AssistantQueryRequest): AssistantQueryResponse {
    const msg = payload.message.trim();
    if (!msg) {
      throw makeProblem(400, "VALIDATION_FAILED", "Empty message", "Please enter your question.");
    }
    if (/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/.test(msg) || /\b(pin|password|otp|account number)\b/i.test(msg)) {
      return {
        answer:
          "Please do not share your Aadhaar number, bank account number, PIN, or OTP here. KisanSetu never collects private bank or identity numbers.",
        sourceBasis: "GENERAL_GUIDANCE",
        citations: [],
        suggestedActions: [
          { label: "Check preliminary eligibility safely", href: "/check", type: "CHECK_ELIGIBILITY" },
          { label: "Get human help & helplines", href: "/help", type: "HUMAN_HELP" },
        ],
        refusalReason: "Sensitive identity or banking credentials must never be entered in chat.",
        isSample: true,
      };
    }

    const q = msg.toLowerCase();
    if (q.includes("drip") || q.includes("irrigation") || q.includes("sprinkler")) {
      return {
        answer:
          "[SAMPLE] For Maharashtra drip and sprinkler support, sample scheme rules generally require cultivation in Maharashtra, cotton/sugarcane/vegetable/orchard crops, land records (7/12), and portal pre-sanction before equipment purchase. The concerned department decides final sanction.",
        sourceBasis: "VERIFIED_SOURCES",
        citations: [
          {
            schemeSlug: "sample-mh-drip-irrigation",
            sourceId: "src-mh-drip",
            title: "[SAMPLE] Maharashtra Micro-Irrigation Guidelines",
            url: "https://mahadbt.maharashtra.gov.in",
          },
        ],
        suggestedActions: [
          {
            label: "View sample drip scheme details",
            href: "/schemes/sample-mh-drip-irrigation",
            type: "VIEW_SCHEME",
          },
          { label: "Check preliminary eligibility", href: "/check", type: "CHECK_ELIGIBILITY" },
        ],
        isSample: true,
      };
    }

    if (q.includes("tenant") || q.includes("lease") || q.includes("landless") || q.includes("dairy") || q.includes("shg")) {
      return {
        answer:
          "[SAMPLE] Cultivators without own land title can look into tenant crop input support (using a Gram Panchayat cultivation certificate) or allied dairy and poultry group grants where SHG/FPO membership helps.",
        sourceBasis: "VERIFIED_SOURCES",
        citations: [
          {
            schemeSlug: "sample-tenant-crop-support",
            sourceId: "src-ten-1",
            title: "[SAMPLE] Cultivator Support Notification",
            url: "https://mahadbt.maharashtra.gov.in",
          },
          {
            schemeSlug: "sample-women-shg-dairy",
            sourceId: "src-dairy-1",
            title: "[SAMPLE] Allied Dairy Scheme Circular",
            url: "https://agricoop.nic.in",
          },
        ],
        suggestedActions: [
          {
            label: "See sample tenant scheme",
            href: "/schemes/sample-tenant-crop-support",
            type: "VIEW_SCHEME",
          },
          { label: "Check preliminary eligibility", href: "/check", type: "CHECK_ELIGIBILITY" },
        ],
        isSample: true,
      };
    }

    if (q.includes("income") || q.includes("6000") || q.includes("pm") || q.includes("kisan") || q.includes("document")) {
      return {
        answer:
          "[SAMPLE] Seasonal income support sample records require land records (7/12 or Khatauni) and an active Aadhaar-seeded bank account so Direct Benefit Transfers succeed. Never pay any agent; check your answers safely in the eligibility checker.",
        sourceBasis: "VERIFIED_SOURCES",
        citations: [
          {
            schemeSlug: "sample-income-support",
            sourceId: "src-inc-1",
            title: "[SAMPLE] Operational Guidelines 2026",
            url: "https://pmkisan.gov.in",
          },
        ],
        suggestedActions: [
          {
            label: "Open income support checklist",
            href: "/schemes/sample-income-support?tab=documents",
            type: "VIEW_SCHEME",
          },
          { label: "Check preliminary eligibility", href: "/check", type: "CHECK_ELIGIBILITY" },
        ],
        isSample: true,
        audioUri: "/audio/sample-summary.wav",
      };
    }

    return {
      answer:
        "[SAMPLE] General guidance: Use the 5-step eligibility check to match schemes for your state, land size, and bank account status, or speak to the Kisan Call Centre (1800-180-1551) or local CSC for official application help. Remember, final eligibility is always decided by the government department.",
      sourceBasis: "GENERAL_GUIDANCE",
      citations: [],
      suggestedActions: [
        { label: "Start 5-step eligibility check", href: "/check", type: "CHECK_ELIGIBILITY" },
        { label: "Official helplines & offices", href: "/help", type: "HELPLINE" },
      ],
      refusalReason:
        q.includes("eligible") || q.includes("guarantee") || q.includes("approve")
          ? "KisanSetu cannot confirm final eligibility or guarantee sanction; the government department makes the final decision."
          : undefined,
      isSample: true,
    };
  },

  getOffices(stateCode?: string, districtCode?: string) {
    return FIXTURE_OFFICES.filter(
      (o) =>
        (!stateCode || o.stateCode === stateCode.toUpperCase()) &&
        (!districtCode || o.districtCode === districtCode),
    );
  },

  getContacts(stateCode?: string) {
    return FIXTURE_CONTACTS.filter(
      (c) => c.scope === "NATIONAL" || !stateCode || c.stateCode === stateCode.toUpperCase(),
    );
  },

  submitReport(payload: ReportRequest) {
    const item = {
      ...payload,
      id: "rep-" + (state.reports.length + 1),
      receivedAt: new Date().toISOString(),
    };
    state.reports.push(item);
    return { id: item.id, status: "QUEUED" as const, receivedAt: item.receivedAt };
  },

  requestCallback(payload: CallbackRequestPayload): CallbackRequestResponse {
    if (!payload.consentGiven) {
      throw makeProblem(
        400,
        "CONSENT_REQUIRED",
        "Consent required",
        "Farmer consent must be granted before requesting a callback.",
      );
    }
    if (!/^[6-9][0-9]{9}$/.test(payload.phone)) {
      throw makeProblem(
        400,
        "VALIDATION_FAILED",
        "Invalid phone",
        "Enter a valid 10-digit Indian mobile number.",
      );
    }
    const now = new Date();
    const expires = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    return {
      id: "cb-" + now.getTime().toString(36),
      status: "QUEUED",
      retentionNote:
        "Phone number is stored only for one free partner callback and automatically deleted within 14 days.",
      expiresAt: expires.toISOString(),
      receivedAt: now.toISOString(),
    };
  },

  requestOtp(phone: string) {
    if (!/^[6-9][0-9]{9}$/.test(phone)) {
      throw makeProblem(400, "VALIDATION_FAILED", "Invalid phone", "Enter a valid 10-digit mobile number.");
    }
    const now = Date.now();
    const recent = (state.otpCooldown[phone] ?? []).filter((ts) => now - ts < 60_000);
    if (phone === "9999999999" || recent.length >= 5) {
      throw makeProblem(
        429,
        "AUTH_RATE_LIMITED",
        "Too many code requests",
        "Too many OTP requests for this number. Please wait 30 seconds before trying again.",
      );
    }
    state.otpCooldown[phone] = [...recent, now];
    return {
      requestId: "otp-req-" + now.toString(36),
      expiresInSec: 300,
      resendAfterSec: 30,
      maskedPhone: "******" + phone.slice(-4),
    };
  },

  verifyOtp(phone: string, otp: string): AuthSessionResponse {
    if (otp !== "123456") {
      throw makeProblem(
        401,
        "AUTH_OTP_INVALID",
        "Incorrect code",
        "That verification code did not match. Please check and enter the 6-digit code again.",
      );
    }
    if (!state.user) {
      state.user = { ...FIXTURE_USER };
    }
    state.user.maskedPhone = "******" + phone.slice(-4);
    state.accessToken = "mock-jwt-" + Date.now().toString(36);
    return {
      accessToken: state.accessToken,
      expiresInSec: 3600,
      user: state.user,
    };
  },

  refreshSession(): AuthSessionResponse {
    if (!state.user) {
      state.user = { ...FIXTURE_USER };
    }
    state.accessToken = "mock-jwt-refreshed-" + Date.now().toString(36);
    return {
      accessToken: state.accessToken,
      expiresInSec: 3600,
      user: state.user,
    };
  },

  logout() {
    state.accessToken = null;
  },

  getMe() {
    if (!state.user) throw makeProblem(404, "NOT_FOUND", "Account deleted", "Account no longer exists.");
    return state.user;
  },

  patchMe(payload: UserPatchPayload) {
    const user = this.getMe();
    if (payload.language) user.language = payload.language;
    if (payload.notificationChannels) {
      user.notificationChannels = {
        ...user.notificationChannels,
        ...payload.notificationChannels,
      };
    }
    return { ...user };
  },

  deleteMe() {
    state.user = null;
    state.accessToken = null;
    state.profiles = [];
    state.saved = [];
    state.applications = [];
    state.reminders = [];
    state.checklists = {};
  },

  getProfiles() {
    return state.profiles;
  },

  createProfile(payload: SavedProfileCreate): SavedProfile {
    const profile: SavedProfile = {
      ...payload,
      id: "prof-" + Date.now().toString(36),
      isHelperManaged: Boolean(payload.isHelperManaged),
      consentRecorded: Boolean(payload.consentRecorded),
      updatedAt: new Date().toISOString(),
    };
    state.profiles.push(profile);
    return profile;
  },

  patchProfile(profileId: string, payload: SavedProfileCreate): SavedProfile {
    const idx = state.profiles.findIndex((p) => p.id === profileId);
    if (idx === -1) throw makeProblem(404, "NOT_FOUND", "Profile not found", profileId);
    const updated: SavedProfile = {
      ...state.profiles[idx]!,
      ...payload,
      id: profileId,
      updatedAt: new Date().toISOString(),
    };
    state.profiles[idx] = updated;
    return updated;
  },

  deleteProfile(profileId: string) {
    state.profiles = state.profiles.filter((p) => p.id !== profileId);
  },

  getSavedSchemes() {
    return state.saved;
  },

  saveScheme(schemeId: string) {
    const existing = state.saved.find((s) => s.schemeId === schemeId || s.slug === schemeId);
    if (existing) return existing;
    const bundle = this.getScheme(schemeId);
    const entry: SavedSchemeEntry = {
      schemeId: bundle.detail.id,
      slug: bundle.detail.slug,
      title: bundle.detail.title,
      savedAt: new Date().toISOString(),
      trust: bundle.detail.trust,
    };
    state.saved.push(entry);
    return entry;
  },

  removeSavedScheme(schemeId: string) {
    state.saved = state.saved.filter((s) => s.schemeId !== schemeId && s.slug !== schemeId);
  },

  getApplications() {
    return state.applications;
  },

  getApplicationById(applicationId: string) {
    const app = state.applications.find((a) => a.id === applicationId);
    if (!app) throw makeProblem(404, "NOT_FOUND", "Application not found", applicationId);
    return app;
  },

  createApplication(payload: CreateApplicationPayload): TrackedApplication {
    const bundle = this.getScheme(payload.schemeId);
    const now = new Date().toISOString();
    const created: TrackedApplication = {
      id: "app-" + Date.now().toString(36),
      profileId: payload.profileId,
      schemeId: bundle.detail.id,
      schemeSlug: bundle.detail.slug,
      schemeTitle: bundle.detail.title,
      stage: payload.stage,
      referenceNo: payload.referenceNo,
      appliedOn: payload.appliedOn,
      notes: payload.notes,
      proofPhotoNames: payload.proofPhotoNames ?? [],
      events: [
        {
          id: "ev-" + Date.now().toString(36),
          fromStage: "SAVED",
          toStage: payload.stage,
          note: payload.notes ?? "Added to tracked applications",
          createdAt: now,
        },
      ],
      updatedAt: now,
      trust: {
        class: "SELF_REPORTED",
        verificationState: bundle.detail.trust.verificationState,
        sources: [],
      },
    };
    state.applications.unshift(created);
    return created;
  },

  patchApplication(applicationId: string, payload: PatchApplicationPayload) {
    const app = this.getApplicationById(applicationId);
    const now = new Date().toISOString();
    if (payload.stage && payload.stage !== app.stage) {
      app.events.push({
        id: "ev-" + Date.now().toString(36),
        fromStage: app.stage,
        toStage: payload.stage,
        note: payload.notes ?? `Stage updated to ${payload.stage}`,
        createdAt: now,
      });
      app.stage = payload.stage;
    }
    if (payload.referenceNo !== undefined) app.referenceNo = payload.referenceNo;
    if (payload.appliedOn !== undefined) app.appliedOn = payload.appliedOn;
    if (payload.notes !== undefined) app.notes = payload.notes;
    if (payload.rejectionReason !== undefined) app.rejectionReason = payload.rejectionReason;
    if (payload.proofPhotoNames !== undefined) app.proofPhotoNames = payload.proofPhotoNames;
    app.updatedAt = now;
    return { ...app };
  },

  deleteApplication(applicationId: string) {
    state.applications = state.applications.filter((a) => a.id !== applicationId);
  },

  addApplicationEvent(applicationId: string, payload: ApplicationEventCreate) {
    const app = this.getApplicationById(applicationId);
    const now = new Date().toISOString();
    app.events.push({
      id: "ev-" + Date.now().toString(36),
      fromStage: app.stage,
      toStage: payload.toStage,
      note: payload.note ?? `Updated to ${payload.toStage}`,
      createdAt: now,
    });
    app.stage = payload.toStage;
    app.updatedAt = now;
    return { ...app };
  },

  requestAttachmentUpload(
    applicationId: string,
    payload: AttachmentUploadRequest,
  ): SignedUploadResponse {
    const allowedMimes = new Set([
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "application/pdf",
    ]);
    if (!applicationId.startsWith("app-local-")) {
      this.getApplicationById(applicationId);
    }
    if (!allowedMimes.has(payload.mimeType)) {
      throw makeProblem(
        400,
        "VALIDATION_FAILED",
        "Unsupported file type",
        "Only image (JPG, PNG, WebP, GIF) and PDF attachments are allowed.",
      );
    }
    if (payload.sizeBytes <= 0 || payload.sizeBytes >= 5_242_880) {
      throw makeProblem(
        400,
        "VALIDATION_FAILED",
        "Invalid attachment size",
        "File size must be under 5 MB.",
      );
    }
    const id = "att-" + Date.now().toString(36);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    return {
      attachmentId: id,
      uploadUrl: `https://mock-uploads.kisansetu.local/signed-upload/${encodeURIComponent(applicationId)}/${id}`,
      method: "PUT",
      expiresAt,
      maxBytes: 5_242_880,
      headers: {
        "x-amz-server-side-encryption": "AES256",
        "content-type": payload.mimeType,
      },
    };
  },

  confirmAttachmentUpload(
    applicationId: string,
    attachmentId: string,
    payload: AttachmentConfirmRequest,
  ): AttachmentConfirmResponse {
    if (payload.sizeBytes <= 0 || payload.sizeBytes >= 5_242_880) {
      throw makeProblem(
        400,
        "VALIDATION_FAILED",
        "Invalid attachment size",
        "File size must be under 5 MB.",
      );
    }
    const existing = state.applications.find((a) => a.id === applicationId);
    if (!existing && !applicationId.startsWith("app-local-")) {
      throw makeProblem(404, "NOT_FOUND", "Application not found", applicationId);
    }
    if (existing && !existing.proofPhotoNames?.includes(payload.fileName)) {
      existing.proofPhotoNames = [...(existing.proofPhotoNames ?? []), payload.fileName];
      existing.updatedAt = new Date().toISOString();
    }
    return {
      attachmentId,
      applicationId,
      fileName: payload.fileName,
      mimeType: payload.mimeType,
      sizeBytes: payload.sizeBytes,
      status: "CONFIRMED",
      mockUrl: `https://mock-uploads.kisansetu.local/files/${encodeURIComponent(applicationId)}/${encodeURIComponent(attachmentId)}/${encodeURIComponent(payload.fileName)}`,
      confirmedAt: new Date().toISOString(),
    };
  },

  getUserChecklist(schemeId: string): UserChecklistState {
    if (state.checklists[schemeId]) return state.checklists[schemeId];
    return {
      schemeId,
      items: {},
      updatedAt: new Date().toISOString(),
      trust: { class: "SELF_REPORTED", verificationState: "VERIFIED", sources: [] },
    };
  },

  putUserChecklist(schemeId: string, items: Record<string, ChecklistStateValue>) {
    const entry: UserChecklistState = {
      schemeId,
      items,
      updatedAt: new Date().toISOString(),
      trust: { class: "SELF_REPORTED", verificationState: "VERIFIED", sources: [] },
    };
    state.checklists[schemeId] = entry;
    return entry;
  },

  getReminders() {
    return state.reminders;
  },

  createReminder(payload: ReminderCreatePayload) {
    const item = {
      id: "rem-" + Date.now().toString(36),
      schemeSlug: payload.schemeSlug,
      title: payload.title,
      dueAt: payload.dueAt,
      channel: payload.channel,
      status: "PENDING" as const,
    };
    state.reminders.push(item);
    return item;
  },

  updateReminder(reminderId: string, status: "PENDING" | "DONE" | "DISMISSED") {
    const rem = state.reminders.find((r) => r.id === reminderId);
    if (!rem) throw makeProblem(404, "NOT_FOUND", "Reminder not found", reminderId);
    rem.status = status;
    return { ...rem };
  },

  deleteReminder(reminderId: string) {
    state.reminders = state.reminders.filter((r) => r.id !== reminderId);
  },

  getConsents() {
    return state.consents;
  },

  updateConsent(
    purpose: "PROFILE_SYNC" | "REMINDERS_SMS" | "HELPER_ASSISTANCE",
    granted: boolean,
  ) {
    const existing = state.consents.find((c) => c.purpose === purpose);
    const now = new Date().toISOString();
    if (existing) {
      existing.granted = granted;
      existing.updatedAt = now;
    } else {
      state.consents.push({ purpose, textVersion: "v1.0-dpdp", granted, updatedAt: now });
    }
    return [...state.consents];
  },

  exportMyData() {
    return {
      exportedAt: new Date().toISOString(),
      user: this.getMe(),
      profiles: state.profiles,
      savedSchemes: state.saved,
      applications: state.applications,
      reminders: state.reminders,
      consents: state.consents,
    };
  },
};
