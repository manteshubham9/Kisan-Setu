import { AUTH_SESSION_COOKIE } from "@/i18n/config";
import { getApiClient } from "@/lib/api";
import { useAppStore } from "@/lib/store/app-store";

export function setAuthedCookie(active: boolean): void {
  if (typeof document === "undefined") return;
  if (active) {
    document.cookie = `${AUTH_SESSION_COOKIE}=1; path=/; max-age=86400; samesite=lax`;
  } else {
    document.cookie = `${AUTH_SESSION_COOKIE}=; path=/; max-age=0; samesite=lax`;
  }
}

export async function migrateGuestSavedItemsToAccount(): Promise<number> {
  const state = useAppStore.getState();
  const api = await getApiClient();
  let migratedCount = 0;

  if (state.savedSchemes.length > 0) {
    for (const s of state.savedSchemes) {
      try {
        await api.saveScheme(s.schemeId);
        migratedCount += 1;
      } catch {
        // Skip duplicate or unavailable scheme
      }
    }
  }

  for (const [schemeId, items] of Object.entries(state.checklists)) {
    if (Object.keys(items).length > 0) {
      try {
        await api.putUserChecklist(schemeId, items);
      } catch {
        // Ignore offline/backend mismatch
      }
    }
  }

  for (const app of state.applications) {
    if (app.id.startsWith("app-local-")) {
      try {
        await api.createApplication({
          profileId: "prof-ramesh-sample",
          schemeId: app.schemeId,
          stage: app.stage,
          referenceNo: app.referenceNo,
          appliedOn: app.appliedOn,
          notes: app.notes,
        });
        migratedCount += 1;
      } catch {
        // Ignore duplicate
      }
    }
  }

  return migratedCount;
}

export async function performFullSignOut(): Promise<void> {
  try {
    const api = await getApiClient();
    await api.logout();
  } catch {
    // Wipe locally even if network fails
  }
  setAuthedCookie(false);
  try {
    const { wipeHelperVault } = await import("@/lib/offline/helper-vault");
    await wipeHelperVault();
  } catch {
    // Ignore vault teardown errors
  }
  await useAppStore.getState().clearPrivateDataOnLogout();
}
