import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { Trust } from "@/lib/api/types";
import { TrustBadge } from "@/components/trust/TrustBadge";
import { VerificationBanner } from "@/components/trust/VerificationBanner";

const DEMO_TRUSTS: Array<{ title: string; meaning: string; trust: Trust }> = [
  {
    title: "1. Verified government information",
    meaning:
      "Scheme rules, amounts, and steps checked by a steward against an official circular or portal with date and URL.",
    trust: {
      class: "VERIFIED",
      verificationState: "VERIFIED",
      verifiedAt: "2026-11-05",
      sources: [
        {
          id: "demo-1",
          title: "Official Operational Circular",
          publisher: "Agriculture Dept",
          url: "https://agricoop.nic.in",
          retrievedAt: "2026-11-05",
        },
      ],
    },
  },
  {
    title: "2. Preliminary eligibility",
    meaning:
      "Computed by matching your answers against verified rules. Always labelled preliminary — final eligibility rests with the department.",
    trust: {
      class: "PRELIMINARY",
      verificationState: "VERIFIED",
      rulesetVersion: "v1",
      sources: [],
    },
  },
  {
    title: "3. Estimated benefit",
    meaning:
      "Calculated from verified rate formulas and your entered inputs. Shows assumptions and ceiling; never a guarantee.",
    trust: {
      class: "ESTIMATE",
      verificationState: "VERIFIED",
      sources: [],
    },
  },
  {
    title: "4. Farmer-entered status (Self-reported)",
    meaning:
      "Your own application progress, document ticks, reference numbers, and notes. Kept private to your account or device.",
    trust: {
      class: "SELF_REPORTED",
      verificationState: "VERIFIED",
      sources: [],
    },
  },
  {
    title: "5. Live government-confirmed",
    meaning:
      "Shown only when fetched live from an authorized official API, displaying exact portal name and fetch timestamp.",
    trust: {
      class: "LIVE_CONFIRMED",
      verificationState: "VERIFIED",
      fetchedAt: "2026-11-25T10:00:00Z",
      sources: [
        {
          id: "demo-5",
          title: "Authorized Portal API",
          publisher: "Official Portal",
          url: "https://pmkisan.gov.in",
          retrievedAt: "2026-11-25",
        },
      ],
    },
  },
];

export default async function TrustPage() {
  const t = await getTranslations("trustPage");

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-[var(--color-text-ink)]">{t("title")}</h1>
        <p className="text-base text-[var(--color-text-muted)]">{t("subtitle")}</p>
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-[var(--color-text-ink)]">Five Trust Classes</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {DEMO_TRUSTS.map((item) => (
            <article
              key={item.title}
              className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)]"
            >
              <h3 className="text-lg font-bold text-[var(--color-text-ink)]">{item.title}</h3>
              <TrustBadge trust={item.trust} />
              <p className="text-sm text-[var(--color-text-muted)]">{item.meaning}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-[var(--color-text-ink)]">
          Verification States & Warnings
        </h2>
        <VerificationBanner verificationState="STALE" verifiedAt="2026-07-01" />
        <VerificationBanner verificationState="UNVERIFIED" />
      </section>

      <Link
        href="/coverage"
        className="inline-flex min-h-12 items-center rounded-[var(--radius-input)] bg-[var(--color-primary)] px-5 py-2.5 font-semibold text-[var(--color-on-primary)]"
      >
        See public coverage across all 36 states & UTs →
      </Link>
    </div>
  );
}
