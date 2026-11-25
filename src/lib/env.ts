import { z } from "zod";

const EnvSchema = z
  .object({
    NEXT_PUBLIC_API_MODE: z.enum(["mock", "http"]).default("mock"),
    NEXT_PUBLIC_API_BASE_URL: z.string().url().optional(),
    NEXT_PUBLIC_OFFICIAL_DOMAIN_ALLOWLIST: z
      .string()
      .default("gov.in,nic.in,pmkisan.gov.in,pmfby.gov.in,agricoop.nic.in,mahadbt.maharashtra.gov.in,csc.gov.in"),
    NEXT_PUBLIC_HELPER_TTL_HOURS: z.coerce.number().positive().default(24),
  })
  .superRefine((data, ctx) => {
    if (data.NEXT_PUBLIC_API_MODE === "http" && !data.NEXT_PUBLIC_API_BASE_URL) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["NEXT_PUBLIC_API_BASE_URL"],
        message: "NEXT_PUBLIC_API_BASE_URL is required when NEXT_PUBLIC_API_MODE=http",
      });
    }
  });

export const env = EnvSchema.parse({
  NEXT_PUBLIC_API_MODE: process.env.NEXT_PUBLIC_API_MODE ?? "mock",
  NEXT_PUBLIC_API_BASE_URL:
    process.env.NEXT_PUBLIC_API_BASE_URL || undefined,
  NEXT_PUBLIC_OFFICIAL_DOMAIN_ALLOWLIST:
    process.env.NEXT_PUBLIC_OFFICIAL_DOMAIN_ALLOWLIST || undefined,
  NEXT_PUBLIC_HELPER_TTL_HOURS:
    process.env.NEXT_PUBLIC_HELPER_TTL_HOURS || undefined,
});

export function getOfficialDomainAllowlist(): string[] {
  const base = ["gov.in", "nic.in"];
  const extra = env.NEXT_PUBLIC_OFFICIAL_DOMAIN_ALLOWLIST.split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return Array.from(new Set([...base, ...extra]));
}

export function isMockMode(): boolean {
  return env.NEXT_PUBLIC_API_MODE === "mock";
}
