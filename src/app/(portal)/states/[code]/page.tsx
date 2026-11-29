import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { normalizeLocale } from "@/i18n/config";
import { getApiClient } from "@/lib/api";
import { findStateByCode } from "@/lib/data/indian-states";
import { formatPlainDate, pickLocalized } from "@/lib/format";
import { SchemeCard } from "@/components/schemes/SchemeCard";
import { ExternalOfficialLink } from "@/components/trust/ExternalOfficialLink";
import { SourceDrawer } from "@/components/trust/SourceDrawer";
import { TrustBadge } from "@/components/trust/TrustBadge";
import { Chip } from "@/components/ui/Chip";

export const revalidate = 3600;

const OFFICE_KIND_LABELS: Record<string, string> = {
  CSC: "Common Service Centre (CSC)",
  KVK: "Krishi Vigyan Kendra (KVK)",
  BLOCK_AGRI_OFFICE: "Block Agriculture Office",
  BANK_BRANCH: "Bank Branch",
};

export default async function StateDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const ref = findStateByCode(code);
  if (!ref) notFound();

  const t = await getTranslations("statesPage");
  const tc = await getTranslations("common");
  const locale = normalizeLocale(await getLocale());
  const api = await getApiClient();

  const [coverage, schemesPage, offices, contacts] = await Promise.all([
    api.getStateCoverage(ref.code),
    api.getSchemes({ state: ref.code, limit: 10 }),
    api.getOffices(ref.code),
    api.getContacts(ref.code),
  ]);

  return (
    <div className="space-y-8">
      <header className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-6 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center gap-2">
          <Chip variant="primary">
            {ref.type === "UT" ? "Union Territory" : "State"}
          </Chip>
          <Chip variant="accent">{t(`status.${coverage.coverageStatus}`)}</Chip>
          <TrustBadge trust={coverage.trust} />
          <SourceDrawer trust={coverage.trust} />
        </div>

        <h1 className="text-3xl font-bold text-[var(--color-text-ink)]">
          {ref.name}
        </h1>
        <p className="text-base text-[var(--color-text-muted)]">
          {t("verifiedOf", {
            verified: coverage.verifiedCount,
            total: coverage.totalInventoryCount,
          })}
          {coverage.lastReviewedAt
            ? ` · ${tc("lastCheckedLabel")}: ${formatPlainDate(coverage.lastReviewedAt, locale)}`
            : ""}
        </p>

        {coverage.statePortalUrl ? (
          <div>
            <ExternalOfficialLink href={coverage.statePortalUrl} variant="button">
              Open official state agriculture portal
            </ExternalOfficialLink>
          </div>
        ) : null}
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-[var(--color-text-ink)]">
          Verified schemes applicable in {ref.name}
        </h2>
        {schemesPage.items.length === 0 ? (
          <p className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 text-[var(--color-text-muted)]">
            {tc("emptyTitle")}
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {schemesPage.items.map((scheme) => (
              <SchemeCard key={scheme.id} scheme={scheme} />
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
          <h2 className="text-xl font-bold text-[var(--color-text-ink)]">
            {t("officesHeading")}
          </h2>
          {offices.length === 0 ? (
            <p className="text-sm text-[var(--color-text-muted)]">
              No verified local offices added for {ref.name} yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {offices.map((o) => (
                <li key={o.id} className="rounded bg-[var(--color-surface-sand)] p-3 text-sm">
                  <p className="text-xs font-semibold text-[var(--color-primary)]">
                    {OFFICE_KIND_LABELS[o.kind] ?? o.kind}
                  </p>
                  <p className="font-bold text-[var(--color-text-ink)]">{o.name}</p>
                  <p className="text-[var(--color-text-muted)]">{o.address}</p>
                  {o.phone ? <p className="font-semibold text-[var(--color-primary)]">{o.phone}</p> : null}
                  <div className="mt-2">
                    <SourceDrawer trust={o.trust} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
          <h2 className="text-xl font-bold text-[var(--color-text-ink)]">
            {t("helplinesHeading")}
          </h2>
          <ul className="space-y-3">
            {contacts.map((c) => (
              <li key={c.id} className="rounded bg-[var(--color-surface-sand)] p-3 text-sm">
                <p className="font-bold text-[var(--color-text-ink)]">
                  {pickLocalized(c.name, locale).value}
                </p>
                <p className="text-base font-bold text-[var(--color-primary)]">{c.phone}</p>
                <p className="text-[var(--color-text-muted)]">
                  {pickLocalized(c.hours, locale).value}
                </p>
                <div className="mt-2">
                  <SourceDrawer trust={c.trust} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Link
        href="/states"
        className="inline-flex min-h-11 items-center font-semibold text-[var(--color-primary)] hover:underline"
      >
        ← All 28 States & 8 UTs
      </Link>
    </div>
  );
}
