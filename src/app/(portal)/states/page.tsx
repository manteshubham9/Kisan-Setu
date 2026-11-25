import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getApiClient } from "@/lib/api";
import { INDIAN_STATES_AND_UTS } from "@/lib/data/indian-states";
import { Chip } from "@/components/ui/Chip";

export default async function StatesPage() {
  const t = await getTranslations("statesPage");
  const api = await getApiClient();
  const statesData = await api.getStates();
  const byCode = new Map(statesData.map((s) => [s.code, s]));

  const allRows = INDIAN_STATES_AND_UTS.map((ref) => ({
    ref,
    cov: byCode.get(ref.code),
  }));

  const statesList = allRows.filter((r) => r.ref.type === "STATE");
  const utsList = allRows.filter((r) => r.ref.type === "UT");

  const renderGrid = (list: typeof allRows) => (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {list.map(({ ref, cov }) => {
        const status = cov?.coverageStatus ?? "NOT_STARTED";
        const verified = cov?.verifiedCount ?? 0;
        const total = cov?.totalInventoryCount ?? 0;

        return (
          <Link
            key={ref.code}
            href={`/states/${ref.code}`}
            className="flex flex-col justify-between gap-2 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-4 shadow-[var(--shadow-card)] hover:border-[var(--color-primary)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-[var(--color-text-ink)]">{ref.name}</h3>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {ref.nameHi} · {ref.code}
                </p>
              </div>
              <Chip variant={verified > 0 ? "primary" : "neutral"}>
                {t(`status.${status}`)}
              </Chip>
            </div>
            <p className="text-sm text-[var(--color-text-muted)]">
              {t("verifiedOf", { verified, total })}
            </p>
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-[var(--color-text-ink)]">{t("title")}</h1>
        <p className="text-base text-[var(--color-text-muted)]">{t("subtitle")}</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-[var(--color-text-ink)]">28 States</h2>
        {renderGrid(statesList)}
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-[var(--color-text-ink)]">8 Union Territories</h2>
        {renderGrid(utsList)}
      </section>
    </div>
  );
}
