import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "@/mocks/server";
import { resetMockState } from "@/mocks/mock-store";
import { getApiClient, ApiClientError } from "@/lib/api";
import {
  DISTRICT_LIST_STATUS,
  DISTRICTS_COMPLETE,
  INDIAN_STATES_AND_UTS,
  STATE_UT_COUNTS,
} from "@/lib/data/indian-states";

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => {
  server.resetHandlers();
  resetMockState();
});
afterAll(() => server.close());

describe("ApiClient (mock MSW + http contract)", () => {
  it("excludes unverified schemes by default and flags all sample records", async () => {
    const client = await getApiClient();
    const res = await client.getSchemes({ state: "MH" });

    expect(res.items.length).toBeGreaterThan(0);
    expect(res.unverifiedInScope).toBeGreaterThanOrEqual(1);
    for (const scheme of res.items) {
      expect(scheme.title.en.startsWith("[SAMPLE] ")).toBe(true);
      expect(scheme.fixtures).toBe(true);
      expect(["VERIFIED", "STALE"]).toContain(scheme.trust.verificationState);
    }
  });

  it("verifies exactly 28 states + 8 UTs with incomplete district list flag", async () => {
    const statesOnly = INDIAN_STATES_AND_UTS.filter((s) => s.type === "STATE");
    const utsOnly = INDIAN_STATES_AND_UTS.filter((s) => s.type === "UT");
    expect(statesOnly.length).toBe(STATE_UT_COUNTS.states);
    expect(utsOnly.length).toBe(STATE_UT_COUNTS.unionTerritories);
    expect(INDIAN_STATES_AND_UTS.length).toBe(36);
    expect(new Set(INDIAN_STATES_AND_UTS.map((s) => s.lgdCode)).size).toBe(36);
    expect(DISTRICTS_COMPLETE).toBe(false);
    expect(DISTRICT_LIST_STATUS).toContain("incomplete, not official");

    const client = await getApiClient();
    const states = await client.getStates();
    expect(states.length).toBe(36);
    const mh = states.find((s) => s.code === "MH");
    const ga = states.find((s) => s.code === "GA");
    expect(mh?.coverageStatus).toBe("PARTIALLY_VERIFIED");
    expect(ga?.coverageStatus).toBe("NOT_STARTED");
  });

  it("supports dedicated POST /callback-requests and two-step signed attachment upload + confirm", async () => {
    const client = await getApiClient();

    const cb = await client.requestCallback({
      phone: "9876543210",
      preferredLanguage: "mr",
      topic: "Help with drip documents",
      consentGiven: true,
    });
    expect(cb.status).toBe("QUEUED");
    expect(cb.retentionNote).toContain("14 days");

    const upload = await client.requestAttachmentUpload("app-sample-1", {
      fileName: "receipt.pdf",
      mimeType: "application/pdf",
      sizeBytes: 102400,
    });
    expect(upload.uploadUrl).toContain("signed-upload");
    expect(upload.attachmentId).toBeTruthy();

    const etag = await client.uploadToSignedUrl(upload, new Blob(["pdf-bytes"]));
    const confirmed = await client.confirmAttachmentUpload("app-sample-1", upload.attachmentId, {
      fileName: "receipt.pdf",
      mimeType: "application/pdf",
      sizeBytes: 102400,
      etag,
    });
    expect(confirmed.status).toBe("CONFIRMED");
    expect(confirmed.mockUrl).toContain("receipt.pdf");

    await expect(
      client.requestAttachmentUpload("app-sample-1", {
        fileName: "huge.pdf",
        mimeType: "application/pdf",
        sizeBytes: 5 * 1024 * 1024,
      }),
    ).rejects.toBeInstanceOf(ApiClientError);
  });

  it("handles OTP auth lifecycle, rate limiting, districts, Sahayak assistant, and DPDP export", async () => {
    const client = await getApiClient();

    const districts = await client.getStateDistricts("MH");
    expect(districts.stateCode).toBe("MH");
    expect(districts.complete).toBe(false);
    expect(districts.sourceLabel).toContain("incomplete");
    expect(districts.districts.length).toBeGreaterThan(0);

    const assistantRes = await client.queryAssistant({
      message: "How do I apply for drip irrigation?",
      language: "en",
      profileSummary: { stateCode: "MH" },
    });
    expect(assistantRes.sourceBasis).toBe("VERIFIED_SOURCES");
    expect(assistantRes.citations.length).toBeGreaterThan(0);
    expect(assistantRes.isSample).toBe(true);

    const refusalRes = await client.queryAssistant({
      message: "Here is my Aadhaar 1234 5678 9012, can you approve my money?",
      language: "en",
    });
    expect(refusalRes.refusalReason).toBeTruthy();

    await expect(client.requestOtp({ phone: "9999999999" })).rejects.toMatchObject({
      problem: { status: 429 },
    });

    const otpReq = await client.requestOtp({ phone: "9876543210" });
    expect(otpReq.maskedPhone).toBe("******3210");
    expect(otpReq.resendAfterSec).toBeGreaterThan(0);

    await expect(
      client.verifyOtp({ requestId: otpReq.requestId, phone: "9876543210", otp: "000000" }),
    ).rejects.toBeInstanceOf(ApiClientError);

    const session = await client.verifyOtp({
      requestId: otpReq.requestId,
      phone: "9876543210",
      otp: "123456",
    });
    expect(session.accessToken).toContain("mock-jwt-");

    const exported = await client.exportMyData();
    expect(exported.user.maskedPhone).toBe("******3210");
  });

  it("switches cleanly to httpApiClient when NEXT_PUBLIC_API_MODE=http", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_MODE", "http");
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://api.example.test/api/v1");
    server.use(
      http.get("https://api.example.test/api/v1/states", () =>
        HttpResponse.json([
          {
            code: "MH",
            name: "Maharashtra",
            type: "STATE",
            coverageStatus: "CORE_SCHEMES_VERIFIED",
            verifiedCount: 5,
            staleCount: 0,
            underReviewCount: 0,
            totalInventoryCount: 10,
            lastReviewedAt: "2026-11-10",
          },
        ]),
      ),
    );
    const client = await getApiClient();
    const states = await client.getStates();
    expect(states[0]?.coverageStatus).toBe("CORE_SCHEMES_VERIFIED");
    vi.unstubAllEnvs();
  });
});
