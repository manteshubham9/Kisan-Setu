import { mockStore } from "@/mocks/mock-store";
import { httpApiClient, setAuthToken } from "./http-client";
import {
  ApiClientError,
  type ApiClient,
  type ProblemDetails,
} from "./types";

let mswStartPromise: Promise<void> | null = null;
let mswActive = false;

export async function ensureMswReady(): Promise<void> {
  if (typeof window === "undefined" || mswActive) return;
  if (!mswStartPromise) {
    mswStartPromise = (async () => {
      try {
        if ("serviceWorker" in navigator) {
          const { worker } = await import("@/mocks/browser");
          await worker.start({
            onUnhandledFrame: "bypass",
            quiet: true,
            serviceWorker: { url: "/mockServiceWorker.js" },
          });
          mswActive = true;
        }
      } catch {
        // Offline or SW blocked — mockApiClient falls back seamlessly to mockStore
        mswActive = false;
      }
    })();
  }
  await mswStartPromise;
}

function wrapDirect<T>(fn: () => T): Promise<T> {
  try {
    return Promise.resolve(fn());
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && "status" in err) {
      return Promise.reject(new ApiClientError(err as ProblemDetails));
    }
    return Promise.reject(err);
  }
}

async function runMock<T>(
  viaHttp: () => Promise<T>,
  viaDirect: () => T,
): Promise<T> {
  if (typeof window === "undefined") {
    return wrapDirect(viaDirect);
  }
  await ensureMswReady();
  if (mswActive && navigator.onLine) {
    try {
      return await viaHttp();
    } catch (err) {
      if (err instanceof ApiClientError) {
        throw err;
      }
      return wrapDirect(viaDirect);
    }
  }
  return wrapDirect(viaDirect);
}

export const mockApiClient: ApiClient = {
  getSchemes: (params) =>
    runMock(() => httpApiClient.getSchemes(params), () => mockStore.querySchemes(params)),
  getSchemeBySlug: (slug) =>
    runMock(
      () => httpApiClient.getSchemeBySlug(slug),
      () => mockStore.getScheme(slug).detail,
    ),
  getSchemeChecklist: (slug) =>
    runMock(
      () => httpApiClient.getSchemeChecklist(slug),
      () => mockStore.getScheme(slug).checklist,
    ),
  getSchemeApplySteps: (slug) =>
    runMock(
      () => httpApiClient.getSchemeApplySteps(slug),
      () => mockStore.getScheme(slug).applySteps,
    ),
  suggestSearch: (q, state) =>
    runMock(() => httpApiClient.suggestSearch(q, state), () => mockStore.suggest(q, state)),
  evaluateEligibility: (payload) =>
    runMock(
      () => httpApiClient.evaluateEligibility(payload),
      () => mockStore.evaluateEligibility(payload),
    ),
  getRulesetBundle: (stateCode) =>
    runMock(
      () => httpApiClient.getRulesetBundle(stateCode),
      () => mockStore.getRulesetBundle(stateCode),
    ),
  estimateBenefit: (payload) =>
    runMock(
      () => httpApiClient.estimateBenefit(payload),
      () => mockStore.estimateBenefit(payload),
    ),
  getStates: () => runMock(() => httpApiClient.getStates(), () => mockStore.getStates()),
  getStateCoverage: (code) =>
    runMock(
      () => httpApiClient.getStateCoverage(code),
      () => mockStore.getStateCoverage(code),
    ),
  getStateDistricts: (code) =>
    runMock(
      () => httpApiClient.getStateDistricts(code),
      () => mockStore.getStateDistricts(code),
    ),
  getOffices: (state, district) =>
    runMock(
      () => httpApiClient.getOffices(state, district),
      () => mockStore.getOffices(state, district),
    ),
  getContacts: (state) =>
    runMock(() => httpApiClient.getContacts(state), () => mockStore.getContacts(state)),
  queryAssistant: (payload) =>
    runMock(
      () => httpApiClient.queryAssistant(payload),
      () => mockStore.queryAssistant(payload),
    ),
  submitReport: (payload) =>
    runMock(() => httpApiClient.submitReport(payload), () => mockStore.submitReport(payload)),
  requestCallback: (payload) =>
    runMock(
      () => httpApiClient.requestCallback(payload),
      () => mockStore.requestCallback(payload),
    ),
  requestOtp: (payload) =>
    runMock(
      () => httpApiClient.requestOtp(payload),
      () => mockStore.requestOtp(payload.phone),
    ),
  verifyOtp: async (payload) => {
    const res = await runMock(
      () => httpApiClient.verifyOtp(payload),
      () => mockStore.verifyOtp(payload.phone, payload.otp),
    );
    setAuthToken(res.accessToken);
    return res;
  },
  refreshSession: async () => {
    const res = await runMock(
      () => httpApiClient.refreshSession(),
      () => mockStore.refreshSession(),
    );
    setAuthToken(res.accessToken);
    return res;
  },
  logout: async () => {
    try {
      await runMock(() => httpApiClient.logout(), () => mockStore.logout());
    } catch {
      // Proceed with local wipe even if offline or expired
    } finally {
      setAuthToken(null);
      if (typeof window !== "undefined") {
        const { wipeHelperVault } = await import("../offline/helper-vault");
        await wipeHelperVault();
      }
    }
  },
  getMe: () => runMock(() => httpApiClient.getMe(), () => mockStore.getMe()),
  patchMe: (payload) =>
    runMock(() => httpApiClient.patchMe(payload), () => mockStore.patchMe(payload)),
  deleteMe: async () => {
    await runMock(() => httpApiClient.deleteMe(), () => mockStore.deleteMe());
    setAuthToken(null);
    if (typeof window !== "undefined") {
      const { wipeHelperVault } = await import("../offline/helper-vault");
      await wipeHelperVault();
    }
  },
  getProfiles: () =>
    runMock(() => httpApiClient.getProfiles(), () => mockStore.getProfiles()),
  createProfile: (payload) =>
    runMock(() => httpApiClient.createProfile(payload), () => mockStore.createProfile(payload)),
  patchProfile: (id, payload) =>
    runMock(
      () => httpApiClient.patchProfile(id, payload),
      () => mockStore.patchProfile(id, payload),
    ),
  deleteProfile: (id) =>
    runMock(() => httpApiClient.deleteProfile(id), () => mockStore.deleteProfile(id)),
  getSavedSchemes: () =>
    runMock(() => httpApiClient.getSavedSchemes(), () => mockStore.getSavedSchemes()),
  saveScheme: (schemeId) =>
    runMock(() => httpApiClient.saveScheme(schemeId), () => mockStore.saveScheme(schemeId)),
  removeSavedScheme: (schemeId) =>
    runMock(
      () => httpApiClient.removeSavedScheme(schemeId),
      () => mockStore.removeSavedScheme(schemeId),
    ),
  getApplications: () =>
    runMock(() => httpApiClient.getApplications(), () => mockStore.getApplications()),
  getApplicationById: (id) =>
    runMock(
      () => httpApiClient.getApplicationById(id),
      () => mockStore.getApplicationById(id),
    ),
  createApplication: (payload) =>
    runMock(
      () => httpApiClient.createApplication(payload),
      () => mockStore.createApplication(payload),
    ),
  patchApplication: (id, payload) =>
    runMock(
      () => httpApiClient.patchApplication(id, payload),
      () => mockStore.patchApplication(id, payload),
    ),
  deleteApplication: (id) =>
    runMock(() => httpApiClient.deleteApplication(id), () => mockStore.deleteApplication(id)),
  addApplicationEvent: (id, payload) =>
    runMock(
      () => httpApiClient.addApplicationEvent(id, payload),
      () => mockStore.addApplicationEvent(id, payload),
    ),
  requestAttachmentUpload: (id, payload) =>
    runMock(
      () => httpApiClient.requestAttachmentUpload(id, payload),
      () => mockStore.requestAttachmentUpload(id, payload),
    ),
  uploadToSignedUrl: async (signed, file) => {
    const mode = process.env.NEXT_PUBLIC_API_MODE ?? "mock";
    if (mode === "http") {
      return httpApiClient.uploadToSignedUrl(signed, file);
    }
    await ensureMswReady();
    return `"mock-etag-${signed.attachmentId}"`;
  },
  confirmAttachmentUpload: (id, attachmentId, payload) =>
    runMock(
      () => httpApiClient.confirmAttachmentUpload(id, attachmentId, payload),
      () => mockStore.confirmAttachmentUpload(id, attachmentId, payload),
    ),
  getUserChecklist: (schemeId) =>
    runMock(
      () => httpApiClient.getUserChecklist(schemeId),
      () => mockStore.getUserChecklist(schemeId),
    ),
  putUserChecklist: (schemeId, items) =>
    runMock(
      () => httpApiClient.putUserChecklist(schemeId, items),
      () => mockStore.putUserChecklist(schemeId, items),
    ),
  getReminders: () =>
    runMock(() => httpApiClient.getReminders(), () => mockStore.getReminders()),
  createReminder: (payload) =>
    runMock(
      () => httpApiClient.createReminder(payload),
      () => mockStore.createReminder(payload),
    ),
  updateReminder: (id, status) =>
    runMock(
      () => httpApiClient.updateReminder(id, status),
      () => mockStore.updateReminder(id, status),
    ),
  deleteReminder: (id) =>
    runMock(() => httpApiClient.deleteReminder(id), () => mockStore.deleteReminder(id)),
  getConsents: () =>
    runMock(() => httpApiClient.getConsents(), () => mockStore.getConsents()),
  updateConsent: (purpose, granted) =>
    runMock(
      () => httpApiClient.updateConsent(purpose, granted),
      () => mockStore.updateConsent(purpose, granted),
    ),
  exportMyData: () =>
    runMock(() => httpApiClient.exportMyData(), () => mockStore.exportMyData()),
};
