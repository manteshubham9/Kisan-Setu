import { getPublicDomainAllowlist } from "./public-config";

export interface AllowlistCheckResult {
  allowed: boolean;
  hostname: string;
  protocolValid: boolean;
}

export function checkOfficialDomain(rawUrl: string): AllowlistCheckResult {
  try {
    const parsed = new URL(rawUrl);
    const protocolValid = parsed.protocol === "https:" || parsed.protocol === "http:";
    const hostname = parsed.hostname.toLowerCase();
    if (!protocolValid || !hostname) {
      return { allowed: false, hostname: hostname || rawUrl, protocolValid: false };
    }
    const allowlist = getPublicDomainAllowlist();
    const allowed = allowlist.some(
      (domain) => hostname === domain || hostname.endsWith(`.${domain}`),
    );
    return { allowed, hostname, protocolValid };
  } catch {
    return { allowed: false, hostname: rawUrl, protocolValid: false };
  }
}
