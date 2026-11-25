import { describe, expect, it } from "vitest";
import {
  addHelperFarmerToVault,
  HELPER_VAULT_STORAGE_KEY,
  listHelperFarmers,
  wipeHelperVault,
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

describe("Helper vault (WebCrypto + consent + expiry + logout wipe)", () => {
  it("requires explicit farmer consent before storing a record", async () => {
    const storage = createMemoryAdapter();
    const keyStorage = createMemoryAdapter();

    await expect(
      addHelperFarmerToVault(
        {
          label: "Sunita Devi",
          stateCode: "MH",
          consent: { granted: false },
        },
        { storage, keyStorage },
      ),
    ).rejects.toThrow(/CONSENT_REQUIRED/);
  });

  it("encrypts at rest with WebCrypto AES-GCM and keeps only minimum fields", async () => {
    const storage = createMemoryAdapter();
    const keyStorage = createMemoryAdapter();

    const { record, encrypted } = await addHelperFarmerToVault(
      {
        label: "Ramesh Patil",
        stateCode: "mh",
        tenure: "OWNER",
        landRange: "UP_TO_1_HA",
        hasBankAccount: "YES",
        consent: { granted: true, textVersion: "v1.0-dpdp" },
      },
      { storage, keyStorage },
    );

    expect(encrypted).toBe(true);
    expect(record.stateCode).toBe("MH");
    expect(record.consent.granted).toBe(true);
    expect(record.consent.purpose).toBe("ASSISTED_ELIGIBILITY");

    const rawStored = storage.getItem(HELPER_VAULT_STORAGE_KEY) ?? "";
    expect(rawStored).toContain('"encrypted":true');
    // Plaintext farmer name must not appear in encrypted storage payload
    expect(rawStored).not.toContain("Ramesh Patil");

    const list = await listHelperFarmers({ storage, keyStorage });
    expect(list).toHaveLength(1);
    expect(list[0]?.label).toBe("Ramesh Patil");
  });

  it("auto-expires records once TTL elapses", async () => {
    const storage = createMemoryAdapter();
    const keyStorage = createMemoryAdapter();
    const t0 = Date.UTC(2026, 10, 25, 10, 0, 0);

    await addHelperFarmerToVault(
      {
        label: "Imran Shaikh",
        stateCode: "MH",
        tenure: "TENANT",
        consent: { granted: true },
      },
      { nowMs: t0, ttlMs: 60_000, storage, keyStorage },
    );

    expect(await listHelperFarmers({ nowMs: t0 + 30_000, storage, keyStorage })).toHaveLength(1);
    expect(await listHelperFarmers({ nowMs: t0 + 61_000, storage, keyStorage })).toHaveLength(0);
    expect(storage.getItem(HELPER_VAULT_STORAGE_KEY)).toBeNull();
  });

  it("wipes encrypted records and AES key on logout", async () => {
    const storage = createMemoryAdapter();
    const keyStorage = createMemoryAdapter();

    await addHelperFarmerToVault(
      {
        label: "Harpreet Singh",
        stateCode: "PB",
        consent: { granted: true },
      },
      { storage, keyStorage },
    );

    expect(await listHelperFarmers({ storage, keyStorage })).toHaveLength(1);
    await wipeHelperVault({ storage, keyStorage });
    expect(storage.getItem(HELPER_VAULT_STORAGE_KEY)).toBeNull();
    expect(await listHelperFarmers({ storage, keyStorage })).toHaveLength(0);
  });
});
