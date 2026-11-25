import type { ApiClient } from "./types";

export const mockApiClient: ApiClient = new Proxy({} as ApiClient, {
  get() {
    throw new Error("Mock API client is disabled in HTTP production mode.");
  },
});

export async function ensureMswReady(): Promise<void> {
  // No-op in HTTP production build
}

export function getMockOtpHint(): string | null {
  return null;
}
