export function getPublicApiMode(): "mock" | "http" {
  return process.env.NEXT_PUBLIC_API_MODE === "http" ? "http" : "mock";
}

export function getPublicApiBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080/api/v1"
  ).replace(/\/+$/, "");
}

export function getPublicDomainAllowlist(): string[] {
  const base = ["gov.in", "nic.in"];
  const raw =
    process.env.NEXT_PUBLIC_OFFICIAL_DOMAIN_ALLOWLIST ??
    "gov.in,nic.in,pmkisan.gov.in,pmfby.gov.in,agricoop.nic.in,mahadbt.maharashtra.gov.in,csc.gov.in";
  const extra = raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return Array.from(new Set([...base, ...extra]));
}
