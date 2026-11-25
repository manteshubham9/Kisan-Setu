import { describe, expect, it } from "vitest";
import type { EncryptedIndexedDbHelperRow } from "@/lib/offline/db";
import { mockApiClient } from "@/lib/api/mock-client";
import {
  addHelperFarmerToVault,
  DEFAULT_HELPER_TTL_HOURS,
  DEFAULT_HELPER_TTL_MS,
  HELPER_SESSION_KEY_STORAGE,
  HELPER_VAULT_STORAGE_KEY,
  listHelperFarmers,
  wipeHelperVault,
  type HelperIndexedDbTable,
  type HelperVaultStorageAdapter,
} from "@/lib/offline/helper-vault";

function createMemoryAdapter(): HelperVaultStorageAdapter {
  const store = new Map<string, string>();
  return {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => {
      store.set(k, v);
    },
    removeItem: (k) => {
      store.delete(k);
    },
  };
}

function createMemoryIndexedDbTable(): HelperIndexedDbTable & {
  rows: Map<string, EncryptedIndexedDbHelperRow>;
} {
  const rows = new Map<string, EncryptedIndexedDbHelperRow>();
  return {
    rows,
    async toArray() {
      return Array.from(rows.values());
    },
    async put(item) {
      rows.set(item.id, item);
      return item.id;
    },
    async delete(id) {
      rows.delete(id);
    },
    async clear() {
      rows.clear();
    },
  };
}

describe("Helper mode vault (consent, minimum fields, IndexedDB WebCrypto encryption, expiry, logout wipe)", () => {
  it("requires an explicit per-farmer consent record before storing", async () => {
    const indexedDbTable = createMemoryIndexedDbTable();
    const keyStorage = createMemoryAdapter();

    await expect(
      addHelperFarmerToVault(
        {
          label: "Sunita Devi",
          stateCode: "MH",
          consent: { granted: false },
        },
        { indexedDbTable, keyStorage },
      ),
    ).rejects.toThrow(/CONSENT_REQUIRED/);

    expect(indexedDbTable.rows.size).toBe(0);
  });

  it("stores only minimum fields (strips disallowed/sensitive extras) and persists consent metadata", async () => {
    const indexedDbTable = createMemoryIndexedDbTable();
    const keyStorage = createMemoryAdapter();

    const unsafeExtraInput = {
      label: "Kavita Shinde",
      stateCode: "mh",
      tenure: "OWNER" as const,
      landRange: "UP_TO_1_HA" as const,
      hasBankAccount: "YES" as const,
      consent: { granted: true, textVersion: "v1.0-dpdp" },
      aadhaarNumber: "1234-5678-9012",
      bankAccountNumber: "00011223344",
      phone: "9876543210",
    };

    const { record } = await addHelperFarmerToVault(unsafeExtraInput, {
      indexedDbTable,
      keyStorage,
    });

    expect(Object.keys(record).sort()).toEqual(
      [
        "consent",
        "createdAt",
        "expiresAt",
        "hasBankAccount",
        "id",
        "label",
        "landRange",
        "stateCode",
        "tenure",
      ].sort(),
    );
    expect("aadhaarNumber" in record).toBe(false);
    expect("bankAccountNumber" in record).toBe(false);
    expect("phone" in record).toBe(false);
    expect(record.consent.granted).toBe(true);
    expect(record.consent.purpose).toBe("ASSISTED_ELIGIBILITY");
  });

  it("encrypts IndexedDB records with WebCrypto AES-GCM when available", async () => {
    const indexedDbTable = createMemoryIndexedDbTable();
    const keyStorage = createMemoryAdapter();

    const { record, encrypted, backend } = await addHelperFarmerToVault(
      {
        label: "Ramesh Patil",
        stateCode: "mh",
        tenure: "OWNER",
        landRange: "UP_TO_1_HA",
        hasBankAccount: "YES",
        consent: { granted: true, textVersion: "v1.0-dpdp" },
      },
      { indexedDbTable, keyStorage },
    );

    expect(backend).toBe("indexeddb");
    expect(encrypted).toBe(true);

    const storedRow = indexedDbTable.rows.get(record.id);
    expect(storedRow).toBeDefined();
    expect(storedRow?.encrypted).toBe(true);
    expect(storedRow?.iv).toBeTruthy();
    expect(storedRow?.ciphertext).toBeTruthy();
    expect(storedRow?.plainRecord).toBeUndefined();
    expect(JSON.stringify(storedRow)).not.toContain("Ramesh Patil");

    const list = await listHelperFarmers({ indexedDbTable, keyStorage });
    expect(list).toHaveLength(1);
    expect(list[0]?.label).toBe("Ramesh Patil");
  });

  it("auto-expires records after default 24h or configured TTL", async () => {
    expect(DEFAULT_HELPER_TTL_HOURS).toBe(24);
    expect(DEFAULT_HELPER_TTL_MS).toBe(24 * 60 * 60 * 1000);

    const indexedDbTable = createMemoryIndexedDbTable();
    const keyStorage = createMemoryAdapter();
    const t0 = Date.UTC(2026, 10, 25, 10, 0, 0);

    await addHelperFarmerToVault(
      {
        label: "Imran Shaikh",
        stateCode: "MH",
        tenure: "TENANT",
        consent: { granted: true },
      },
      { nowMs: t0, ttlMs: 60_000, indexedDbTable, keyStorage },
    );

    expect(await listHelperFarmers({ nowMs: t0 + 30_000, indexedDbTable, keyStorage })).toHaveLength(1);
    expect(await listHelperFarmers({ nowMs: t0 + 61_000, indexedDbTable, keyStorage })).toHaveLength(0);
    expect(indexedDbTable.rows.size).toBe(0);
  });

  it("wipes helper IndexedDB records, fallback storage, and AES key on wipe & logout", async () => {
    const indexedDbTable = createMemoryIndexedDbTable();
    const storage = createMemoryAdapter();
    const keyStorage = createMemoryAdapter();

    await addHelperFarmerToVault(
      {
        label: "Harpreet Singh",
        stateCode: "PB",
        consent: { granted: true },
      },
      { indexedDbTable, storage, keyStorage },
    );
    await addHelperFarmerToVault(
      {
        label: "Fallback Farmer",
        stateCode: "RJ",
        consent: { granted: true },
      },
      { indexedDbTable: null, storage, keyStorage },
    );

    expect(indexedDbTable.rows.size).toBe(1);
    expect(storage.getItem(HELPER_VAULT_STORAGE_KEY)).toBeTruthy();
    expect(keyStorage.getItem(HELPER_SESSION_KEY_STORAGE)).toBeTruthy();

    await wipeHelperVault({ indexedDbTable, storage, keyStorage });
    expect(indexedDbTable.rows.size).toBe(0);
    expect(storage.getItem(HELPER_VAULT_STORAGE_KEY)).toBeNull();
    expect(keyStorage.getItem(HELPER_SESSION_KEY_STORAGE)).toBeNull();
    expect(await listHelperFarmers({ indexedDbTable, storage, keyStorage })).toHaveLength(0);

    // Also verify logout API clears without error
    await mockApiClient.logout();
  });
});
