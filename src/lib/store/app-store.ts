import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  ChecklistStateValue,
  EligibilityEvaluateResponse,
  FarmerProfileInput,
  SavedProfile,
  TrackedApplication,
  UserAccount,
} from "../api/types";

export interface GuestSavedScheme {
  schemeId: string;
  slug: string;
  titleEn: string;
  titleHi?: string;
  titleMr?: string;
  savedAt: string;
}

interface AppState {
  selectedStateCode: string;
  outdoorTheme: boolean;
  wizardProfile: Partial<FarmerProfileInput>;
  wizardStep: number;
  lastEvaluation: EligibilityEvaluateResponse | null;
  savedSchemes: GuestSavedScheme[];
  checklists: Record<string, Record<string, ChecklistStateValue>>;
  applications: TrackedApplication[];
  helperFarmers: SavedProfile[];
  user: UserAccount | null;

  setSelectedStateCode: (code: string) => void;
  toggleOutdoorTheme: () => void;
  setOutdoorTheme: (val: boolean) => void;
  updateWizardProfile: (patch: Partial<FarmerProfileInput>) => void;
  setWizardStep: (step: number) => void;
  resetWizard: () => void;
  setLastEvaluation: (res: EligibilityEvaluateResponse | null) => void;
  toggleSaveScheme: (item: GuestSavedScheme) => void;
  setChecklistItem: (schemeId: string, docId: string, state: ChecklistStateValue) => void;
  upsertApplication: (app: TrackedApplication) => void;
  removeApplication: (id: string) => void;
  addHelperFarmer: (profile: SavedProfile) => void;
  removeHelperFarmer: (id: string) => void;
  setUser: (user: UserAccount | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      selectedStateCode: "ALL",
      outdoorTheme: false,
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
      helperFarmers: [],
      user: null,

      setSelectedStateCode: (code) => set({ selectedStateCode: code }),
      toggleOutdoorTheme: () => set((s) => ({ outdoorTheme: !s.outdoorTheme })),
      setOutdoorTheme: (val) => set({ outdoorTheme: val }),
      updateWizardProfile: (patch) =>
        set((s) => ({ wizardProfile: { ...s.wizardProfile, ...patch } })),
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
      addHelperFarmer: (profile) =>
        set((s) => ({ helperFarmers: [profile, ...s.helperFarmers] })),
      removeHelperFarmer: (id) =>
        set((s) => ({ helperFarmers: s.helperFarmers.filter((p) => p.id !== id) })),
      setUser: (user) => set({ user }),
    }),
    {
      name: "kisansetu_guest_v1",
      partialize: (s) => ({
        selectedStateCode: s.selectedStateCode,
        outdoorTheme: s.outdoorTheme,
        wizardProfile: s.wizardProfile,
        wizardStep: s.wizardStep,
        lastEvaluation: s.lastEvaluation,
        savedSchemes: s.savedSchemes,
        checklists: s.checklists,
        applications: s.applications,
        helperFarmers: s.helperFarmers,
      }),
    },
  ),
);
