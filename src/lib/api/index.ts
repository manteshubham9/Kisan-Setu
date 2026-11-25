import { httpApiClient } from "./http-client";
import type { ApiClient } from "./types";

let cachedClient: ApiClient | null = null;

export async function getApiClient(): Promise<ApiClient> {
  if (process.env.NEXT_PUBLIC_API_MODE === "http") {
    return httpApiClient;
  }
  if (!cachedClient) {
    const mod = await import("./mock-client");
    cachedClient = mod.mockApiClient;
  }
  return cachedClient;
}

export * from "./types";
export { getAuthToken, setAuthToken } from "./http-client";
