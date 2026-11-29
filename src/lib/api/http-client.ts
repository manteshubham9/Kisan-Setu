import { getPublicApiBaseUrl, getPublicApiMode } from "../public-config";
import {
  ApiClientError,
  type ApiClient,
  type ApplicationEventCreate,
  type AssistantQueryRequest,
  type AssistantQueryResponse,
  type AttachmentConfirmRequest,
  type AttachmentConfirmResponse,
  type AttachmentUploadRequest,
  type AuthSessionResponse,
  type BenefitEstimateRequest,
  type BenefitEstimateResponse,
  type CallbackRequestPayload,
  type CallbackRequestResponse,
  type ChecklistStateValue,
  type ConsentRecord,
  type ContactHelpline,
  type CreateApplicationPayload,
  type DataExportResponse,
  type EligibilityEvaluateRequest,
  type EligibilityEvaluateResponse,
  type OfficeItem,
  type OtpRequestPayload,
  type OtpRequestResponse,
  type OtpVerifyPayload,
  type PatchApplicationPayload,
  type ProblemDetails,
  type ReminderCreatePayload,
  type ReminderItem,
  type ReportRequest,
  type ReportResponse,
  type RulesetBundleResponse,
  type SavedProfile,
  type SavedProfileCreate,
  type SavedSchemeEntry,
  type SchemeApplyStepsResponse,
  type SchemeChecklistResponse,
  type SchemeDetail,
  type SchemePageResponse,
  type SchemesQueryParams,
  type SearchSuggestion,
  type SignedUploadResponse,
  type StateCoverageDetail,
  type StateDistrictsResponse,
  type StateSummary,
  type TrackedApplication,
  type UserAccount,
  type UserChecklistState,
  type UserPatchPayload,
} from "./types";

let accessTokenMemory: string | null = null;

export function setAuthToken(token: string | null): void {
  accessTokenMemory = token;
}

export function getAuthToken(): string | null {
  return accessTokenMemory;
}

function getBaseUrl(): string {
  if (getPublicApiMode() === "mock") {
    return "/api/v1";
  }
  return getPublicApiBaseUrl();
}

function buildQueryString(params: Record<string, string | number | boolean | undefined>): string {
  const sp = new URLSearchParams();
  for (const [key, val] of Object.entries(params)) {
    if (val !== undefined && val !== "") {
      sp.set(key, String(val));
    }
  }
  const str = sp.toString();
  return str ? `?${str}` : "";
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (accessTokenMemory && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${accessTokenMemory}`);
  }

  const url = `${getBaseUrl()}${path}`;
  const isServerGet =
    typeof window === "undefined" && (!init?.method || init.method.toUpperCase() === "GET");
  const fetchOptions: RequestInit = {
    ...init,
    headers,
    credentials: getPublicApiMode() === "http" ? "include" : "same-origin",
  };
  if (isServerGet && getPublicApiMode() === "http") {
    (fetchOptions as RequestInit & { next?: { revalidate?: number } }).next = {
      revalidate: 3600,
    };
  }
  const response = await fetch(url, fetchOptions);

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  const parsed = text ? (JSON.parse(text) as unknown) : null;

  if (!response.ok) {
    const problem: ProblemDetails =
      parsed && typeof parsed === "object" && "code" in parsed && "traceId" in parsed
        ? (parsed as ProblemDetails)
        : {
            type: "about:blank",
            title: response.statusText || "Request failed",
            status: response.status,
            code: response.status === 401 ? "UNAUTHORIZED" : "UPSTREAM_UNAVAILABLE",
            traceId: "client-fallback",
            detail: text || `HTTP ${response.status}`,
          };
    throw new ApiClientError(problem);
  }

  return parsed as T;
}

export const httpApiClient: ApiClient = {
  getSchemes(params: SchemesQueryParams = {}) {
    const qs = buildQueryString({
      q: params.q,
      state: params.state,
      district: params.district,
      level: params.level,
      sector: params.sector,
      benefitType: params.benefitType,
      farmerType: params.farmerType,
      status: params.status,
      includeUnverified: params.includeUnverified,
      cursor: params.cursor,
      limit: params.limit,
    });
    return requestJson<SchemePageResponse>(`/schemes${qs}`);
  },
  getSchemeBySlug(slug: string) {
    return requestJson<SchemeDetail>(`/schemes/${encodeURIComponent(slug)}`);
  },
  getSchemeChecklist(slug: string) {
    return requestJson<SchemeChecklistResponse>(`/schemes/${encodeURIComponent(slug)}/checklist`);
  },
  getSchemeApplySteps(slug: string) {
    return requestJson<SchemeApplyStepsResponse>(
      `/schemes/${encodeURIComponent(slug)}/apply-steps`,
    );
  },
  suggestSearch(q: string, state?: string) {
    const qs = buildQueryString({ q, state });
    return requestJson<SearchSuggestion[]>(`/search/suggest${qs}`);
  },
  evaluateEligibility(payload: EligibilityEvaluateRequest) {
    return requestJson<EligibilityEvaluateResponse>("/eligibility/evaluate", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  getRulesetBundle(stateCode: string) {
    return requestJson<RulesetBundleResponse>(
      `/eligibility/rulesets/${encodeURIComponent(stateCode)}`,
    );
  },
  estimateBenefit(payload: BenefitEstimateRequest) {
    return requestJson<BenefitEstimateResponse>("/benefits/estimate", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  getStates() {
    return requestJson<StateSummary[]>("/states");
  },
  getStateCoverage(code: string) {
    return requestJson<StateCoverageDetail>(`/states/${encodeURIComponent(code)}/coverage`);
  },
  getStateDistricts(code: string) {
    return requestJson<StateDistrictsResponse>(`/states/${encodeURIComponent(code)}/districts`);
  },
  getOffices(state?: string, district?: string) {
    const qs = buildQueryString({ state, district });
    return requestJson<OfficeItem[]>(`/offices${qs}`);
  },
  getContacts(state?: string) {
    const qs = buildQueryString({ state });
    return requestJson<ContactHelpline[]>(`/contacts${qs}`);
  },
  queryAssistant(payload: AssistantQueryRequest) {
    return requestJson<AssistantQueryResponse>("/assistant/query", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  submitReport(payload: ReportRequest) {
    return requestJson<ReportResponse>("/reports", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  requestCallback(payload: CallbackRequestPayload) {
    return requestJson<CallbackRequestResponse>("/callback-requests", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  requestOtp(payload: OtpRequestPayload) {
    return requestJson<OtpRequestResponse>("/auth/otp/request", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async verifyOtp(payload: OtpVerifyPayload) {
    const session = await requestJson<AuthSessionResponse>("/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setAuthToken(session.accessToken);
    return session;
  },
  async refreshSession() {
    const session = await requestJson<AuthSessionResponse>("/auth/refresh", {
      method: "POST",
    });
    setAuthToken(session.accessToken);
    return session;
  },
  async logout() {
    try {
      await requestJson<void>("/auth/logout", { method: "POST" });
    } catch {
      // Clear local credentials and helper vault even if offline or token expired
    } finally {
      setAuthToken(null);
      if (typeof window !== "undefined") {
        const { wipeHelperVault } = await import("../offline/helper-vault");
        await wipeHelperVault();
      }
    }
  },
  getMe() {
    return requestJson<UserAccount>("/me");
  },
  patchMe(payload: UserPatchPayload) {
    return requestJson<UserAccount>("/me", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
  async deleteMe() {
    await requestJson<void>("/me", { method: "DELETE" });
    setAuthToken(null);
    if (typeof window !== "undefined") {
      const { wipeHelperVault } = await import("../offline/helper-vault");
      await wipeHelperVault();
    }
  },
  getProfiles() {
    return requestJson<SavedProfile[]>("/me/profiles");
  },
  createProfile(payload: SavedProfileCreate) {
    return requestJson<SavedProfile>("/me/profiles", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  patchProfile(profileId: string, payload: SavedProfileCreate) {
    return requestJson<SavedProfile>(`/me/profiles/${encodeURIComponent(profileId)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
  deleteProfile(profileId: string) {
    return requestJson<void>(`/me/profiles/${encodeURIComponent(profileId)}`, {
      method: "DELETE",
    });
  },
  getSavedSchemes() {
    return requestJson<SavedSchemeEntry[]>("/me/saved");
  },
  saveScheme(schemeId: string) {
    return requestJson<SavedSchemeEntry>("/me/saved", {
      method: "POST",
      body: JSON.stringify({ schemeId }),
    });
  },
  removeSavedScheme(schemeId: string) {
    return requestJson<void>(`/me/saved?schemeId=${encodeURIComponent(schemeId)}`, {
      method: "DELETE",
    });
  },
  getApplications() {
    return requestJson<TrackedApplication[]>("/me/applications");
  },
  getApplicationById(applicationId: string) {
    return requestJson<TrackedApplication>(
      `/me/applications/${encodeURIComponent(applicationId)}`,
    );
  },
  createApplication(payload: CreateApplicationPayload) {
    return requestJson<TrackedApplication>("/me/applications", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  patchApplication(applicationId: string, payload: PatchApplicationPayload) {
    return requestJson<TrackedApplication>(
      `/me/applications/${encodeURIComponent(applicationId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
    );
  },
  deleteApplication(applicationId: string) {
    return requestJson<void>(`/me/applications/${encodeURIComponent(applicationId)}`, {
      method: "DELETE",
    });
  },
  addApplicationEvent(applicationId: string, payload: ApplicationEventCreate) {
    return requestJson<TrackedApplication>(
      `/me/applications/${encodeURIComponent(applicationId)}/events`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
  },
  requestAttachmentUpload(applicationId: string, payload: AttachmentUploadRequest) {
    return requestJson<SignedUploadResponse>(
      `/me/applications/${encodeURIComponent(applicationId)}/attachments`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
  },
  async uploadToSignedUrl(signed: SignedUploadResponse, file: Blob) {
    const res = await fetch(signed.uploadUrl, {
      method: signed.method,
      headers: signed.headers,
      body: file,
    });
    if (!res.ok) {
      throw new ApiClientError({
        type: "about:blank",
        title: "Signed upload failed",
        status: res.status,
        code: "UPSTREAM_UNAVAILABLE",
        detail: `Storage returned HTTP ${res.status}`,
        traceId: "signed-upload",
      });
    }
    return res.headers.get("etag") ?? undefined;
  },
  confirmAttachmentUpload(
    applicationId: string,
    attachmentId: string,
    payload: AttachmentConfirmRequest,
  ) {
    return requestJson<AttachmentConfirmResponse>(
      `/me/applications/${encodeURIComponent(applicationId)}/attachments/${encodeURIComponent(attachmentId)}/confirm`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
  },
  getUserChecklist(schemeId: string) {
    return requestJson<UserChecklistState>(`/me/checklists/${encodeURIComponent(schemeId)}`);
  },
  putUserChecklist(schemeId: string, items: Record<string, ChecklistStateValue>) {
    return requestJson<UserChecklistState>(`/me/checklists/${encodeURIComponent(schemeId)}`, {
      method: "PUT",
      body: JSON.stringify({ items }),
    });
  },
  getReminders() {
    return requestJson<ReminderItem[]>("/me/reminders");
  },
  createReminder(payload: ReminderCreatePayload) {
    return requestJson<ReminderItem>("/me/reminders", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  updateReminder(reminderId: string, status: "PENDING" | "DONE" | "DISMISSED") {
    return requestJson<ReminderItem>(`/me/reminders/${encodeURIComponent(reminderId)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },
  deleteReminder(reminderId: string) {
    return requestJson<void>(`/me/reminders/${encodeURIComponent(reminderId)}`, {
      method: "DELETE",
    });
  },
  getConsents() {
    return requestJson<ConsentRecord[]>("/me/consents");
  },
  updateConsent(
    purpose: "PROFILE_SYNC" | "REMINDERS_SMS" | "HELPER_ASSISTANCE",
    granted: boolean,
  ) {
    return requestJson<ConsentRecord[]>("/me/consents", {
      method: "PUT",
      body: JSON.stringify({ purpose, granted }),
    });
  },
  exportMyData() {
    return requestJson<DataExportResponse>("/me/data-export", {
      method: "POST",
    });
  },
};
