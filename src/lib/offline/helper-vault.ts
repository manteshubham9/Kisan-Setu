import type { FarmerProfileInput } from "../api/types";

export const HELPER_VAULT_STORAGE_KEY = "kisansetu_helper_vault_v1";
export const HELPER_SESSION_KEY_STORAGE = "kisansetu_helper_aes_jwk";
export const DEFAULT_HELPER_TTL_MS =
  (Number(process.env.NEXT_PUBLIC_HELPER_TTL_HOURS) || 24) * 60 * 60 * 1000;

export interface HelperConsentRecord {
  granted: true;
  purpose: "ASSISTED_ELIGIBILITY";
  textVersion: string;
  recordedAt: string;
}

export interface HelperFarmerMinRecord {
  id: string;
  label: string;
  stateCode: string;
  tenure?: FarmerProfileInput["tenure"];
  landRange?: FarmerProfileInput["landRange"];
  hasBankAccount?: FarmerProfileInput["hasBankAccount"];
  consent: HelperConsentRecord;
  createdAt: string;
  expiresAt: string;
}

interface EncryptedVaultEnvelope {
  version: 1;
  encrypted: true;
  iv: string;
  ciphertext: string;
  updatedAt: string;
}

interface PlainVaultEnvelope {
  version: 1;
  encrypted: false;
  records: HelperFarmerMinRecord[];
  updatedAt: string;
}

type StoredVaultEnvelope = EncryptedVaultEnvelope | PlainVaultEnvelope;

export interface HelperVaultStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const memoryFallbackMap = new Map<string, string>();
const memoryAdapter: HelperVaultStorageAdapter = {
  getItem: (k) => memoryFallbackMap.get(k) ?? null,
  setItem: (k, v) => {
    memoryFallbackMap.set(k, v);
  },
  removeItem: (k) => {
    memoryFallbackMap.delete(k);
  },
};

function getVaultStorage(): HelperVaultStorageAdapter {
  if (typeof window !== "undefined" && window.localStorage) {
    return window.localStorage;
  }
  return memoryAdapter;
}

function getKeyStorage(): HelperVaultStorageAdapter {
  if (typeof window !== "undefined" && window.sessionStorage) {
    return window.sessionStorage;
  }
  return memoryAdapter;
}

let volatileAesKey: CryptoKey | null = null;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function getSubtle(): SubtleCrypto | null {
  return typeof globalThis !== "undefined" && globalThis.crypto?.subtle
    ? globalThis.crypto.subtle
    : null;
}

async function getOrCreateAesKey(keyStore: HelperVaultStorageAdapter): Promise<CryptoKey | null> {
  const subtle = getSubtle();
  if (!subtle) return null;
  if (volatileAesKey) return volatileAesKey;

  const existingRaw = keyStore.getItem(HELPER_SESSION_KEY_STORAGE);
  if (existingRaw) {
    try {
      const jwk = JSON.parse(existingRaw) as JsonWebKey;
      volatileAesKey = await subtle.importKey(
        "jwk",
        jwk,
        { name: "AES-GCM" },
        true,
        ["encrypt", "decrypt"],
      );
      return volatileAesKey;
    } catch {
      keyStore.removeItem(HELPER_SESSION_KEY_STORAGE);
    }
  }

  const key = await subtle.generateKey({ name: "AES-GCM", length: 256 }, true, [
    "encrypt",
    "decrypt",
  ]);
  const jwk = await subtle.exportKey("jwk", key);
  keyStore.setItem(HELPER_SESSION_KEY_STORAGE, JSON.stringify(jwk));
  volatileAesKey = key;
  return key;
}

async function persistRecords(
  records: HelperFarmerMinRecord[],
  storage: HelperVaultStorageAdapter,
  keyStore: HelperVaultStorageAdapter,
): Promise<{ encrypted: boolean }> {
  const subtle = getSubtle();
  const key = await getOrCreateAesKey(keyStore);
  const updatedAt = new Date().toISOString();

  if (subtle && key) {
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(JSON.stringify(records));
    const cipherBuffer = await subtle.encrypt({ name: "AES-GCM", iv }, key, encoded);
    const envelope: EncryptedVaultEnvelope = {
      version: 1,
      encrypted: true,
      iv: bytesToBase64(iv),
      ciphertext: bytesToBase64(new Uint8Array(cipherBuffer)),
      updatedAt,
    };
    storage.setItem(HELPER_VAULT_STORAGE_KEY, JSON.stringify(envelope));
    return { encrypted: true };
  }

  const plainEnvelope: PlainVaultEnvelope = {
    version: 1,
    encrypted: false,
    records,
    updatedAt,
  };
  storage.setItem(HELPER_VAULT_STORAGE_KEY, JSON.stringify(plainEnvelope));
  return { encrypted: false };
}

async function readAllRawRecords(
  storage: HelperVaultStorageAdapter,
  keyStore: HelperVaultStorageAdapter,
): Promise<HelperFarmerMinRecord[]> {
  const raw = storage.getItem(HELPER_VAULT_STORAGE_KEY);
  if (!raw) return [];

  let envelope: StoredVaultEnvelope;
  try {
    envelope = JSON.parse(raw) as StoredVaultEnvelope;
  } catch {
    storage.removeItem(HELPER_VAULT_STORAGE_KEY);
    return [];
  }

  if (!envelope.encrypted) {
    return Array.isArray(envelope.records) ? envelope.records : [];
  }

  const subtle = getSubtle();
  const key = await getOrCreateAesKey(keyStore);
  if (!subtle || !key) {
    return [];
  }

  try {
    const iv = base64ToBytes(envelope.iv);
    const cipherBytes = base64ToBytes(envelope.ciphertext);
    const plainBuffer = await subtle.decrypt(
      { name: "AES-GCM", iv: iv as Uint8Array<ArrayBuffer> },
      key,
      cipherBytes as Uint8Array<ArrayBuffer>,
    );
    const parsed = JSON.parse(new TextDecoder().decode(plainBuffer)) as HelperFarmerMinRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    // Key rotated/wiped after logout -> cannot decrypt stale vault -> purge
    storage.removeItem(HELPER_VAULT_STORAGE_KEY);
    return [];
  }
}

export interface AddHelperFarmerInput {
  label: string;
  stateCode: string;
  tenure?: FarmerProfileInput["tenure"];
  landRange?: FarmerProfileInput["landRange"];
  hasBankAccount?: FarmerProfileInput["hasBankAccount"];
  consent: {
    granted: boolean;
    textVersion?: string;
    recordedAt?: string;
  };
}

export async function listHelperFarmers(options?: {
  nowMs?: number;
  storage?: HelperVaultStorageAdapter;
  keyStorage?: HelperVaultStorageAdapter;
}): Promise<HelperFarmerMinRecord[]> {
  const storage = options?.storage ?? getVaultStorage();
  const keyStore = options?.keyStorage ?? getKeyStorage();
  const nowMs = options?.nowMs ?? Date.now();

  const all = await readAllRawRecords(storage, keyStore);
  const active = all.filter((rec) => Date.parse(rec.expiresAt) > nowMs);

  if (active.length !== all.length) {
    if (active.length === 0) {
      storage.removeItem(HELPER_VAULT_STORAGE_KEY);
    } else {
      await persistRecords(active, storage, keyStore);
    }
  }
  return active;
}

export async function addHelperFarmerToVault(
  input: AddHelperFarmerInput,
  options?: {
    ttlMs?: number;
    nowMs?: number;
    storage?: HelperVaultStorageAdapter;
    keyStorage?: HelperVaultStorageAdapter;
  },
): Promise<{ record: HelperFarmerMinRecord; encrypted: boolean }> {
  if (!input.consent?.granted) {
    throw new Error("CONSENT_REQUIRED: Farmer informed consent is mandatory before storing details.");
  }

  const storage = options?.storage ?? getVaultStorage();
  const keyStore = options?.keyStorage ?? getKeyStorage();
  const nowMs = options?.nowMs ?? Date.now();
  const ttlMs = options?.ttlMs ?? DEFAULT_HELPER_TTL_MS;

  const existing = await listHelperFarmers({ nowMs, storage, keyStorage: keyStore });
  const nowIso = new Date(nowMs).toISOString();
  const expiresIso = new Date(nowMs + ttlMs).toISOString();

  // Strictly minimize fields stored in helper vault
  const record: HelperFarmerMinRecord = {
    id: "hf-" + Math.random().toString(36).slice(2, 10),
    label: input.label.trim(),
    stateCode: input.stateCode.toUpperCase(),
    tenure: input.tenure,
    landRange: input.landRange,
    hasBankAccount: input.hasBankAccount,
    consent: {
      granted: true,
      purpose: "ASSISTED_ELIGIBILITY",
      textVersion: input.consent.textVersion ?? "v1.0-dpdp",
      recordedAt: input.consent.recordedAt ?? nowIso,
    },
    createdAt: nowIso,
    expiresAt: expiresIso,
  };

  const { encrypted } = await persistRecords([record, ...existing], storage, keyStore);
  return { record, encrypted };
}

export async function removeHelperFarmerFromVault(
  id: string,
  options?: {
    storage?: HelperVaultStorageAdapter;
    keyStorage?: HelperVaultStorageAdapter;
  },
): Promise<void> {
  const storage = options?.storage ?? getVaultStorage();
  const keyStore = options?.keyStorage ?? getKeyStorage();
  const existing = await listHelperFarmers({ storage, keyStorage: keyStore });
  const next = existing.filter((r) => r.id !== id);
  if (next.length === 0) {
    storage.removeItem(HELPER_VAULT_STORAGE_KEY);
  } else {
    await persistRecords(next, storage, keyStore);
  }
}

export async function wipeHelperVault(options?: {
  storage?: HelperVaultStorageAdapter;
  keyStorage?: HelperVaultStorageAdapter;
}): Promise<void> {
  const storage = options?.storage ?? getVaultStorage();
  const keyStore = options?.keyStorage ?? getKeyStorage();

  volatileAesKey = null;
  storage.removeItem(HELPER_VAULT_STORAGE_KEY);
  keyStore.removeItem(HELPER_SESSION_KEY_STORAGE);
  memoryFallbackMap.clear();

  if (typeof window !== "undefined") {
    try {
      const { getOfflineDb } = await import("./db");
      const db = getOfflineDb();
      if (db) {
        await db.helperFarmers.clear();
      }
    } catch {
      // ignore if Dexie unavailable
    }
  }
}
