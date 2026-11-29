import Dexie, { type Table } from "dexie";
import type {
  ChecklistStateValue,
  FarmerProfileInput,
  RulesetBundleResponse,
  SavedSchemeEntry,
  TrackedApplication,
} from "../api/types";

export interface CachedRulesetRecord {
  stateCode: string;
  rulesetVersion: string;
  bundle: RulesetBundleResponse;
  cachedAt: string;
}

export interface DraftWizardRecord {
  id: string;
  profile: Partial<FarmerProfileInput>;
  currentStepIndex: number;
  updatedAt: string;
}

export interface LocalChecklistRecord {
  schemeId: string;
  items: Record<string, ChecklistStateValue>;
  updatedAt: string;
}

export interface EncryptedIndexedDbHelperRow {
  id: string;
  version: 2;
  encrypted: boolean;
  iv?: string;
  ciphertext?: string;
  plainRecord?: {
    id: string;
    label: string;
    stateCode: string;
    tenure?: FarmerProfileInput["tenure"];
    landRange?: FarmerProfileInput["landRange"];
    hasBankAccount?: FarmerProfileInput["hasBankAccount"];
    consent: {
      granted: true;
      purpose: "ASSISTED_ELIGIBILITY";
      textVersion: string;
      recordedAt: string;
    };
    createdAt: string;
    expiresAt: string;
  };
  expiresAt: string;
  updatedAt: string;
}

class KisanSetuOfflineDb extends Dexie {
  rulesets!: Table<CachedRulesetRecord, string>;
  draftWizard!: Table<DraftWizardRecord, string>;
  savedSchemes!: Table<SavedSchemeEntry, string>;
  checklists!: Table<LocalChecklistRecord, string>;
  applications!: Table<TrackedApplication, string>;
  helperFarmers!: Table<EncryptedIndexedDbHelperRow, string>;

  constructor() {
    super("kisansetu_offline_v1");
    this.version(1).stores({
      rulesets: "stateCode, rulesetVersion, cachedAt",
      draftWizard: "id, updatedAt",
      savedSchemes: "schemeId, slug, savedAt",
      checklists: "schemeId, updatedAt",
      applications: "id, schemeId, stage, updatedAt",
      helperFarmers: "id, createdAt",
    });
    this.version(2)
      .stores({
        rulesets: "stateCode, rulesetVersion, cachedAt",
        draftWizard: "id, updatedAt",
        savedSchemes: "schemeId, slug, savedAt",
        checklists: "schemeId, updatedAt",
        applications: "id, schemeId, stage, updatedAt",
        helperFarmers: "id, expiresAt, updatedAt",
      })
      .upgrade((tx) => tx.table("helperFarmers").clear());
  }
}

let dbInstance: KisanSetuOfflineDb | null = null;

export function getOfflineDb(): KisanSetuOfflineDb | null {
  if (typeof window === "undefined") {
    return null;
  }
  if (!dbInstance) {
    dbInstance = new KisanSetuOfflineDb();
  }
  return dbInstance;
}

export async function cacheStateRuleset(bundle: RulesetBundleResponse): Promise<void> {
  const db = getOfflineDb();
  if (!db) return;
  await db.rulesets.put({
    stateCode: bundle.stateCode,
    rulesetVersion: bundle.rulesetVersion,
    bundle,
    cachedAt: new Date().toISOString(),
  });
}

export async function getCachedRuleset(stateCode: string): Promise<CachedRulesetRecord | undefined> {
  const db = getOfflineDb();
  if (!db) return undefined;
  return db.rulesets.get(stateCode.toUpperCase());
}

export async function saveDraftWizard(
  profile: Partial<FarmerProfileInput>,
  currentStepIndex: number,
): Promise<void> {
  const db = getOfflineDb();
  if (!db) return;
  await db.draftWizard.put({
    id: "active-draft",
    profile,
    currentStepIndex,
    updatedAt: new Date().toISOString(),
  });
}

export async function loadDraftWizard(): Promise<DraftWizardRecord | undefined> {
  const db = getOfflineDb();
  if (!db) return undefined;
  return db.draftWizard.get("active-draft");
}

export async function clearDraftWizard(): Promise<void> {
  const db = getOfflineDb();
  if (!db) return;
  await db.draftWizard.delete("active-draft");
}
