import { http, HttpResponse } from "msw";
import { mockStore } from "./mock-store";
import type {
  ApplicationEventCreate,
  AssistantQueryRequest,
  AttachmentConfirmRequest,
  AttachmentUploadRequest,
  BenefitEstimateRequest,
  CallbackRequestPayload,
  ChecklistStateValue,
  CreateApplicationPayload,
  EligibilityEvaluateRequest,
  OtpRequestPayload,
  OtpVerifyPayload,
  PatchApplicationPayload,
  ProblemDetails,
  ReminderCreatePayload,
  ReportRequest,
  SavedProfileCreate,
  SchemeLevel,
  SchemeStatus,
  UserPatchPayload,
} from "@/lib/api/types";

function isProblemDetails(err: unknown): err is ProblemDetails {
  return Boolean(err && typeof err === "object" && "status" in err && "code" in err);
}

function handleJson<T>(fn: () => T, status = 200) {
  try {
    const data = fn();
    if (status === 204) {
      return new HttpResponse(null, { status: 204 });
    }
    return HttpResponse.json(data as Record<string, unknown>, { status });
  } catch (err) {
    if (isProblemDetails(err)) {
      return HttpResponse.json(err, {
        status: err.status,
        headers: { "Content-Type": "application/problem+json" },
      });
    }
    return HttpResponse.json(
      {
        type: "about:blank",
        title: "Mock handler error",
        status: 500,
        code: "UPSTREAM_UNAVAILABLE",
        detail: err instanceof Error ? err.message : "Unknown error",
        traceId: "msw-err",
      },
      { status: 500, headers: { "Content-Type": "application/problem+json" } },
    );
  }
}

export const handlers = [
  http.get("*/api/v1/schemes", ({ request }) => {
    const url = new URL(request.url);
    return handleJson(() =>
      mockStore.querySchemes({
        q: url.searchParams.get("q") ?? undefined,
        state: url.searchParams.get("state") ?? undefined,
        district: url.searchParams.get("district") ?? undefined,
        level: (url.searchParams.get("level") as SchemeLevel | null) ?? undefined,
        sector: url.searchParams.get("sector") ?? undefined,
        benefitType: url.searchParams.get("benefitType") ?? undefined,
        farmerType: url.searchParams.get("farmerType") ?? undefined,
        status: (url.searchParams.get("status") as SchemeStatus | null) ?? undefined,
        includeUnverified: url.searchParams.get("includeUnverified") === "true",
        cursor: url.searchParams.get("cursor") ?? undefined,
        limit: url.searchParams.get("limit")
          ? Number(url.searchParams.get("limit"))
          : undefined,
      }),
    );
  }),

  http.get("*/api/v1/schemes/:slug", ({ params }) =>
    handleJson(() => mockStore.getScheme(String(params.slug)).detail),
  ),

  http.get("*/api/v1/schemes/:slug/checklist", ({ params }) =>
    handleJson(() => mockStore.getScheme(String(params.slug)).checklist),
  ),

  http.get("*/api/v1/schemes/:slug/apply-steps", ({ params }) =>
    handleJson(() => mockStore.getScheme(String(params.slug)).applySteps),
  ),

  http.get("*/api/v1/search/suggest", ({ request }) => {
    const url = new URL(request.url);
    return handleJson(() =>
      mockStore.suggest(
        url.searchParams.get("q") ?? "",
        url.searchParams.get("state") ?? undefined,
      ),
    );
  }),

  http.post("*/api/v1/eligibility/evaluate", async ({ request }) => {
    const body = (await request.json()) as EligibilityEvaluateRequest;
    return handleJson(() => mockStore.evaluateEligibility(body));
  }),

  http.get("*/api/v1/eligibility/rulesets/:stateCode", ({ params }) =>
    handleJson(() => mockStore.getRulesetBundle(String(params.stateCode))),
  ),

  http.post("*/api/v1/benefits/estimate", async ({ request }) => {
    const body = (await request.json()) as BenefitEstimateRequest;
    return handleJson(() => mockStore.estimateBenefit(body));
  }),

  http.get("*/api/v1/states", () => handleJson(() => mockStore.getStates())),

  http.get("*/api/v1/states/:code/coverage", ({ params }) =>
    handleJson(() => mockStore.getStateCoverage(String(params.code))),
  ),

  http.get("*/api/v1/states/:code/districts", ({ params }) =>
    handleJson(() => mockStore.getStateDistricts(String(params.code))),
  ),

  http.post("*/api/v1/assistant/query", async ({ request }) => {
    const body = (await request.json()) as AssistantQueryRequest;
    return handleJson(() => mockStore.queryAssistant(body));
  }),

  http.get("*/api/v1/offices", ({ request }) => {
    const url = new URL(request.url);
    return handleJson(() =>
      mockStore.getOffices(
        url.searchParams.get("state") ?? undefined,
        url.searchParams.get("district") ?? undefined,
      ),
    );
  }),

  http.get("*/api/v1/contacts", ({ request }) => {
    const url = new URL(request.url);
    return handleJson(() =>
      mockStore.getContacts(url.searchParams.get("state") ?? undefined),
    );
  }),

  http.post("*/api/v1/reports", async ({ request }) => {
    const body = (await request.json()) as ReportRequest;
    return handleJson(() => mockStore.submitReport(body), 201);
  }),

  http.post("*/api/v1/callback-requests", async ({ request }) => {
    const body = (await request.json()) as CallbackRequestPayload;
    return handleJson(() => mockStore.requestCallback(body), 201);
  }),

  http.post("*/api/v1/auth/otp/request", async ({ request }) => {
    const body = (await request.json()) as OtpRequestPayload;
    return handleJson(() => mockStore.requestOtp(body.phone));
  }),

  http.post("*/api/v1/auth/otp/verify", async ({ request }) => {
    const body = (await request.json()) as OtpVerifyPayload;
    return handleJson(() => mockStore.verifyOtp(body.phone, body.otp));
  }),

  http.post("*/api/v1/auth/refresh", () =>
    handleJson(() => mockStore.refreshSession()),
  ),

  http.post("*/api/v1/auth/logout", () => handleJson(() => mockStore.logout(), 204)),

  http.get("*/api/v1/me", () => handleJson(() => mockStore.getMe())),

  http.patch("*/api/v1/me", async ({ request }) => {
    const body = (await request.json()) as UserPatchPayload;
    return handleJson(() => mockStore.patchMe(body));
  }),

  http.delete("*/api/v1/me", () => handleJson(() => mockStore.deleteMe(), 204)),

  http.get("*/api/v1/me/profiles", () => handleJson(() => mockStore.getProfiles())),

  http.post("*/api/v1/me/profiles", async ({ request }) => {
    const body = (await request.json()) as SavedProfileCreate;
    return handleJson(() => mockStore.createProfile(body), 201);
  }),

  http.patch("*/api/v1/me/profiles/:profileId", async ({ params, request }) => {
    const body = (await request.json()) as SavedProfileCreate;
    return handleJson(() => mockStore.patchProfile(String(params.profileId), body));
  }),

  http.delete("*/api/v1/me/profiles/:profileId", ({ params }) =>
    handleJson(() => mockStore.deleteProfile(String(params.profileId)), 204),
  ),

  http.get("*/api/v1/me/saved", () => handleJson(() => mockStore.getSavedSchemes())),

  http.post("*/api/v1/me/saved", async ({ request }) => {
    const body = (await request.json()) as { schemeId: string };
    return handleJson(() => mockStore.saveScheme(body.schemeId), 201);
  }),

  http.delete("*/api/v1/me/saved", ({ request }) => {
    const url = new URL(request.url);
    return handleJson(
      () => mockStore.removeSavedScheme(url.searchParams.get("schemeId") ?? ""),
      204,
    );
  }),

  http.get("*/api/v1/me/applications", () =>
    handleJson(() => mockStore.getApplications()),
  ),

  http.post("*/api/v1/me/applications", async ({ request }) => {
    const body = (await request.json()) as CreateApplicationPayload;
    return handleJson(() => mockStore.createApplication(body), 201);
  }),

  http.get("*/api/v1/me/applications/:applicationId", ({ params }) =>
    handleJson(() => mockStore.getApplicationById(String(params.applicationId))),
  ),

  http.patch("*/api/v1/me/applications/:applicationId", async ({ params, request }) => {
    const body = (await request.json()) as PatchApplicationPayload;
    return handleJson(() => mockStore.patchApplication(String(params.applicationId), body));
  }),

  http.delete("*/api/v1/me/applications/:applicationId", ({ params }) =>
    handleJson(() => mockStore.deleteApplication(String(params.applicationId)), 204),
  ),

  http.post("*/api/v1/me/applications/:applicationId/events", async ({ params, request }) => {
    const body = (await request.json()) as ApplicationEventCreate;
    return handleJson(
      () => mockStore.addApplicationEvent(String(params.applicationId), body),
      201,
    );
  }),

  http.post("*/api/v1/me/applications/:applicationId/attachments", async ({ params, request }) => {
    const body = (await request.json()) as AttachmentUploadRequest;
    return handleJson(
      () => mockStore.requestAttachmentUpload(String(params.applicationId), body),
      201,
    );
  }),

  http.post(
    "*/api/v1/me/applications/:applicationId/attachments/:attachmentId/confirm",
    async ({ params, request }) => {
      const body = (await request.json()) as AttachmentConfirmRequest;
      return handleJson(() =>
        mockStore.confirmAttachmentUpload(
          String(params.applicationId),
          String(params.attachmentId),
          body,
        ),
      );
    },
  ),

  http.get("*/api/v1/me/checklists/:schemeId", ({ params }) =>
    handleJson(() => mockStore.getUserChecklist(String(params.schemeId))),
  ),

  http.put("*/api/v1/me/checklists/:schemeId", async ({ params, request }) => {
    const body = (await request.json()) as { items: Record<string, ChecklistStateValue> };
    return handleJson(() =>
      mockStore.putUserChecklist(String(params.schemeId), body.items),
    );
  }),

  http.get("*/api/v1/me/reminders", () => handleJson(() => mockStore.getReminders())),

  http.post("*/api/v1/me/reminders", async ({ request }) => {
    const body = (await request.json()) as ReminderCreatePayload;
    return handleJson(() => mockStore.createReminder(body), 201);
  }),

  http.patch("*/api/v1/me/reminders/:reminderId", async ({ params, request }) => {
    const body = (await request.json()) as { status: "PENDING" | "DONE" | "DISMISSED" };
    return handleJson(() =>
      mockStore.updateReminder(String(params.reminderId), body.status),
    );
  }),

  http.delete("*/api/v1/me/reminders/:reminderId", ({ params }) =>
    handleJson(() => mockStore.deleteReminder(String(params.reminderId)), 204),
  ),

  http.get("*/api/v1/me/consents", () => handleJson(() => mockStore.getConsents())),

  http.put("*/api/v1/me/consents", async ({ request }) => {
    const body = (await request.json()) as {
      purpose: "PROFILE_SYNC" | "REMINDERS_SMS" | "HELPER_ASSISTANCE";
      granted: boolean;
    };
    return handleJson(() => mockStore.updateConsent(body.purpose, body.granted));
  }),

  http.post("*/api/v1/me/data-export", () =>
    handleJson(() => mockStore.exportMyData()),
  ),
];
