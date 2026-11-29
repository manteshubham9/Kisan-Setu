import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  ChecklistStateValue,
  EligibilityEvaluateResponse,
  FarmerProfileInput,
  TrackedApplication,
  UserAccount,
} from "../api/types";
import type { LandUnit } from "../rule-engine/land-units";

export interface GuestSavedScheme {
  schemeId: string;
  slug: string;
  titleEn: string;
  titleHi?: string;
  titleMr?: string;
  savedAt: string;
}

export interface PersistedAuthSession {
  user: UserAccount;
  expiresAt: number;
}

export interface SeenSchemeVersion {
  versionId?: string;
  verifiedAt?: string;
  seenAt: string;
}

interface AppState {
  selectedStateCode: string;
  outdoorTheme: boolean;
  outdoorSuggestionDismissed: boolean;
  preferredLandUnit: LandUnit;
  wizardProfile: Partial<FarmerProfileInput>;
  wizardStep: number;
  lastEvaluation: EligibilityEvaluateResponse | null;
  savedSchemes: GuestSavedScheme[];
  checklists: Record<string, Record<string, ChecklistStateValue>>;
  applications: TrackedApplication[];
  seenSchemeVersions: Record<string, SeenSchemeVersion>;
  user: UserAccount | null;
  authSession: PersistedAuthSession | null;
  sessionNotice: string | null;

  setSelectedStateCode: (code: string) => void;
  toggleOutdoorTheme: () => void;
  setOutdoorTheme: (val: boolean) => void;
  dismissOutdoorSuggestion: () => void;
  setPreferredLandUnit: (unit: LandUnit) => void;
  updateWizardProfile: (patch: Partial<FarmerProfileInput>) => void;
  setWizardStep: (step: number) => void;
  resetWizard: () => void;
  setLastEvaluation: (res: EligibilityEvaluateResponse | null) => void;
  toggleSaveScheme: (item: GuestSavedScheme) => void;
  setChecklistItem: (schemeId: string, docId: string, state: ChecklistStateValue) => void;
  upsertApplication: (app: TrackedApplication) => void;
  removeApplication: (id: string) => void;
  markSchemeVisited: (schemeId: string, versionId?: string, verifiedAt?: string) => void;
  setUser: (user: UserAccount | null, expiresInSec?: number) => void;
  setSessionNotice: (msg: string | null) => void;
  clearPrivateDataOnLogout: () => Promise<void>;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      selectedStateCode: "ALL",
      outdoorTheme: false,
      outdoorSuggestionDismissed: false,
      preferredLandUnit: "ACRE",
      wizardProfile: {
        stateCode: "MH",
        activities: [],
        crops: [],
      },
      wizardStep: 0,
      lastEvaluation: null,
      savedSchemes: [],
      checklists: {},
      applications: [],
      seenSchemeVersions: {},
      user: null,
      authSession: null,
      sessionNotice: null,

      setSelectedStateCode: (code) => set({ selectedStateCode: code }),
      toggleOutdoorTheme: () => set((s) => ({ outdoorTheme: !s.outdoorTheme })),
      setOutdoorTheme: (val) => set({ outdoorTheme: val }),
      dismissOutdoorSuggestion: () => set({ outdoorSuggestionDismissed: true }),
      setPreferredLandUnit: (unit) => set({ preferredLandUnit: unit }),
      updateWizardProfile: (patch) =>
        set((s) => {
          const next = { ...s.wizardProfile, ...patch };
          // Never store under-18 minor age selection
          if (next.ageBand === "UNDER_18") {
            delete next.ageBand;
          }
          return { wizardProfile: next };
        }),
      setWizardStep: (step) => set({ wizardStep: Math.max(0, step) }),
      resetWizard: () =>
        set({
          wizardProfile: { stateCode: "MH", activities: [], crops: [] },
          wizardStep: 0,
          lastEvaluation: null,
        }),
      setLastEvaluation: (res) => set({ lastEvaluation: res }),
      toggleSaveScheme: (item) =>
        set((s) => {
          const exists = s.savedSchemes.some((x) => x.schemeId === item.schemeId);
          return {
            savedSchemes: exists
              ? s.savedSchemes.filter((x) => x.schemeId !== item.schemeId)
              : [item, ...s.savedSchemes],
          };
        }),
      setChecklistItem: (schemeId, docId, stateVal) =>
        set((s) => ({
          checklists: {
            ...s.checklists,
            [schemeId]: {
              ...(s.checklists[schemeId] ?? {}),
              [docId]: stateVal,
            },
          },
        })),
      upsertApplication: (app) =>
        set((s) => {
          const idx = s.applications.findIndex((a) => a.id === app.id);
          if (idx === -1) {
            return { applications: [app, ...s.applications] };
          }
          const copy = [...s.applications];
          copy[idx] = app;
          return { applications: copy };
        }),
      removeApplication: (id) =>
        set((s) => ({ applications: s.applications.filter((a) => a.id !== id) })),
      markSchemeVisited: (schemeId, versionId, verifiedAt) =>
        set((s) => ({
          seenSchemeVersions: {
            ...s.seenSchemeVersions,
            [schemeId]: { versionId, verifiedAt, seenAt: new Date().toISOString() },
          },
        })),
      setUser: (user, expiresInSec = 3600) =>
        set({
          user,
          authSession: user
            ? { user, expiresAt: Date.now() + expiresInSec * 1000 }
            : null,
        }),
      setSessionNotice: (msg) => set({ sessionNotice: msg }),
      clearPrivateDataOnLogout: async () => {
        set({
          user: null,
          authSession: null,
          savedSchemes: [],
          checklists: {},
          applications: [],
          lastEvaluation: null,
          wizardProfile: { stateCode: "MH", activities: [], crops: [] },
          wizardStep: 0,
        });
        if (typeof window !== "undefined") {
          try {
            const { getOfflineDb } = await import("../offline/db");
            const db = getOfflineDb();
            if (db) {
              await Promise.all([
                db.savedSchemes.clear(),
                db.checklists.clear(),
                db.applications.clear(),
                db.helperFarmers.clear(),
                db.draftWizard.clear(),
              ]);
            }
          } catch {
            // ignore IDB errors during teardown
          }
        }
      },
    }),
    {
      name: "kisansetu_guest_v1",
      partialize: (s) => ({
        selectedStateCode: s.selectedStateCode,
        outdoorTheme: s.outdoorTheme,
        outdoorSuggestionDismissed: s.outdoorSuggestionDismissed,
        preferredLandUnit: s.preferredLandUnit,
        wizardProfile: s.wizardProfile,
        wizardStep: s.wizardStep,
        lastEvaluation: s.lastEvaluation,
        savedSchemes: s.savedSchemes,
        checklists: s.checklists,
        applications: s.applications,
        seenSchemeVersions: s.seenSchemeVersions,
        authSession: s.authSession,
      }),
    },
  ),
);
