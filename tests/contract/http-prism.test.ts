import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { spawn, type ChildProcess } from "node:child_process";
import { resolve } from "node:path";
import { httpApiClient, setAuthToken } from "@/lib/api/http-client";

const PRISM_PORT = 4011;
const PRISM_BASE = `http://127.0.0.1:${PRISM_PORT}`;

async function waitForPrismReady(url: string, timeoutMs = 20_000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/states`);
      if (res.ok) return;
    } catch {
      // retry until Prism listens
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Prism mock server did not start within ${timeoutMs}ms`);
}

describe("HTTP ApiClient vs Prism OpenAPI 3.1 contract", () => {
  let prismProc: ChildProcess | null = null;

  beforeAll(async () => {
    vi.stubEnv("NEXT_PUBLIC_API_MODE", "http");
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", PRISM_BASE);

    const prismBin = resolve("node_modules/@stoplight/prism-cli/dist/index.js");
    prismProc = spawn(
      process.execPath,
      [prismBin, "mock", "openapi/openapi.yaml", "-h", "127.0.0.1", "-p", String(PRISM_PORT)],
      { stdio: ["ignore", "pipe", "pipe"] },
    );

    await waitForPrismReady(PRISM_BASE);
  });

  afterAll(() => {
    setAuthToken(null);
    vi.unstubAllEnvs();
    if (prismProc && !prismProc.killed) {
      prismProc.kill("SIGTERM");
    }
  });

  it("validates GET /states, GET /schemes, GET /schemes/{slug}, and POST /eligibility/evaluate", async () => {
    const states = await httpApiClient.getStates();
    expect(Array.isArray(states)).toBe(true);

    const page = await httpApiClient.getSchemes({ state: "MH", limit: 10 });
    expect(Array.isArray(page.items)).toBe(true);
    expect(typeof page.totalMatched).toBe("number");

    const detail = await httpApiClient.getSchemeBySlug("sample-income-support");
    expect(detail.trust).toBeDefined();

    const evalRes = await httpApiClient.evaluateEligibility({
      profile: { stateCode: "MH", hasBankAccount: "YES" },
    });
    expect(Array.isArray(evalRes.results)).toBe(true);
    expect(typeof evalRes.disclaimerKey).toBe("string");
  });

  it("validates POST /callback-requests and two-step application attachment upload + confirm", async () => {
    const cb = await httpApiClient.requestCallback({
      phone: "9876543210",
      preferredLanguage: "en",
      topic: "Need scheme assistance",
      consentGiven: true,
    });
    expect(cb.status).toBe("QUEUED");
    expect(cb.id).toBeTruthy();

    setAuthToken("prism-contract-bearer");
    const upload = await httpApiClient.requestAttachmentUpload("app-1", {
      fileName: "slip.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 12000,
    });
    expect(upload.attachmentId).toBeTruthy();
    expect(upload.uploadUrl).toBeTruthy();

    const confirmed = await httpApiClient.confirmAttachmentUpload("app-1", upload.attachmentId, {
      fileName: "slip.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 12000,
      etag: "etag-123",
    });
    expect(confirmed.status).toBe("CONFIRMED");
    expect(confirmed.attachmentId).toBeTruthy();

    const districts = await httpApiClient.getStateDistricts("MH");
    expect(districts.stateCode).toBeTruthy();
    expect(Array.isArray(districts.districts)).toBe(true);

    const assistant = await httpApiClient.queryAssistant({
      message: "Tell me about PM KISAN",
      language: "en",
      profileSummary: { stateCode: "MH" },
    });
    expect(typeof assistant.answer).toBe("string");
    expect(Array.isArray(assistant.citations)).toBe(true);
  });
});
