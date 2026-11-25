import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "@/mocks/server";
import { resetMockState } from "@/mocks/mock-store";
import { getApiClient, ApiClientError } from "@/lib/api";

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

  it("returns all 36 Indian states and UTs with coverage statuses", async () => {
    const client = await getApiClient();
    const states = await client.getStates();
    expect(states.length).toBe(36);
    const mh = states.find((s) => s.code === "MH");
    const ga = states.find((s) => s.code === "GA");
    expect(mh?.coverageStatus).toBe("PARTIALLY_VERIFIED");
    expect(ga?.coverageStatus).toBe("NOT_STARTED");
  });

  it("handles OTP auth lifecycle and DPDP data export", async () => {
    const client = await getApiClient();
    const otpReq = await client.requestOtp({ phone: "9876543210" });
    expect(otpReq.maskedPhone).toBe("******3210");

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
