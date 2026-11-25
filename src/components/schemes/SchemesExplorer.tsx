"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import { INDIAN_STATES_AND_UTS } from "@/lib/data/indian-states";
import {
  getApiClient,
  type SchemeLevel,
  type SchemePageResponse,
  type SchemesQueryParams,
  type SchemeStatus,
  type SchemeSummary,
} from "@/lib/api";
import { Button } from "../ui/Button";
import { EmptyState, ErrorState, LoadingState } from "../ui/RouteStates";
import { Sheet } from "../ui/Sheet";
import { SchemeCard } from "./SchemeCard";
import { VoiceSearchBar } from "./VoiceSearchBar";

export interface SchemesExplorerProps {
  initialData: SchemePageResponse;
  initialParams: SchemesQueryParams;
  fallbackNational: SchemeSummary[];
}

export function SchemesExplorer({
  initialData,
  initialParams,
  fallbackNational,
}: SchemesExplorerProps) {
  const t = useTranslations("schemes");
  const tc = useTranslations("common");
  const router = useRouter();
  const searchParams = useSearchParams();

  const [items, setItems] = useState<SchemeSummary[]>(initialData.items);
  const [nextCursor, setNextCursor] = useState<string | null>(initialData.nextCursor ?? null);
  const [totalMatched, setTotalMatched] = useState(initialData.totalMatched);
  const [unverifiedInScope, setUnverifiedInScope] = useState(initialData.unverifiedInScope);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);

  const [stateFilter, setStateFilter] = useState(initialParams.state ?? "ALL");
  const [levelFilter, setLevelFilter] = useState<string>(initialParams.level ?? "");
  const [sectorFilter, setSectorFilter] = useState(initialParams.sector ?? "");
  const [benefitFilter, setBenefitFilter] = useState(initialParams.benefitType ?? "");
  const [farmerFilter, setFarmerFilter] = useState(initialParams.farmerType ?? "");
  const [statusFilter, setStatusFilter] = useState<string>(initialParams.status ?? "");
  const [includeUnverified, setIncludeUnverified] = useState(
    Boolean(initialParams.includeUnverified),
  );

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setItems(initialData.items);
    setNextCursor(initialData.nextCursor ?? null);
    setTotalMatched(initialData.totalMatched);
    setUnverifiedInScope(initialData.unverifiedInScope);
  }, [initialData]);

  const applyUrlFilters = (overrides?: Partial<Record<string, string | boolean>>) => {
    const next = new URLSearchParams(searchParams.toString());
    const entries: Record<string, string | boolean> = {
      state: stateFilter,
      level: levelFilter,
      sector: sectorFilter,
      benefitType: benefitFilter,
      farmerType: farmerFilter,
      status: statusFilter,
      includeUnverified,
      ...overrides,
    };

    for (const [k, v] of Object.entries(entries)) {
      if (v === "" || v === false || v === "ALL") {
        next.delete(k);
      } else {
        next.set(k, String(v));
      }
    }
    setFilterOpen(false);
    router.push(`/schemes${next.toString() ? `?${next.toString()}` : ""}`);
  };

  const clearFilters = () => {
    setStateFilter("ALL");
    setLevelFilter("");
    setSectorFilter("");
    setBenefitFilter("");
    setFarmerFilter("");
    setStatusFilter("");
    setIncludeUnverified(false);
    setFilterOpen(false);
    router.push("/schemes");
  };

  const loadMore = async () => {
    if (!nextCursor || loading) return;
    setLoading(true);
    setError(null);
    try {
      const api = await getApiClient();
      const res = await api.getSchemes({
        q: searchParams.get("q") ?? undefined,
        state: stateFilter !== "ALL" ? stateFilter : undefined,
        level: (levelFilter as SchemeLevel) || undefined,
        sector: sectorFilter || undefined,
        benefitType: benefitFilter || undefined,
        farmerType: farmerFilter || undefined,
        status: (statusFilter as SchemeStatus) || undefined,
        includeUnverified,
        cursor: nextCursor,
        limit: 12,
      });
      setItems((prev) => [...prev, ...res.items]);
      setNextCursor(res.nextCursor ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : tc("errorTitle"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !nextCursor) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadMore();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextCursor]);

  const queryText = searchParams.get("q") ?? "";

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-[var(--color-text-ink)]">{t("pageTitle")}</h1>
        <p className="text-base text-[var(--color-text-muted)]">{t("pageSubtitle")}</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex-1">
          <VoiceSearchBar
            initialQuery={queryText}
            stateCode={stateFilter !== "ALL" ? stateFilter : undefined}
          />
        </div>
        <Button variant="secondary" onClick={() => setFilterOpen(true)}>
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          <span>{t("filtersTitle")}</span>
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] px-4 py-3 text-sm">
        <p className="font-semibold text-[var(--color-text-ink)]">
          {t("resultsCount", { count: totalMatched })}
        </p>
        {unverifiedInScope > 0 ? (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[var(--color-text-muted)]">
              {t("unverifiedNote", { count: unverifiedInScope })}
            </span>
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 font-semibold text-[var(--color-primary)]">
              <input
                type="checkbox"
                checked={includeUnverified}
                onChange={(e) => {
                  const nextVal = e.target.checked;
                  setIncludeUnverified(nextVal);
                  applyUrlFilters({ includeUnverified: nextVal });
                }}
                className="h-5 w-5"
              />
              <span>{t("showUnverifiedToggle")}</span>
            </label>
          </div>
        ) : null}
      </div>

      {error ? <ErrorState message={error} onRetry={loadMore} /> : null}

      {items.length === 0 ? (
        <div className="space-y-6">
          <EmptyState
            title={t("honestEmptyTitle", { query: queryText || stateFilter })}
            body={t("honestEmptyBody")}
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Button variant="primary" onClick={clearFilters}>
                  {t("clearFilters")}
                </Button>
                <Link
                  href="/coverage"
                  className="inline-flex min-h-12 items-center rounded-[var(--radius-input)] border-2 border-[var(--color-primary)] px-4 py-2 font-semibold text-[var(--color-text-ink)]"
                >
                  Coverage dashboard
                </Link>
              </div>
            }
          />

          {fallbackNational.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {fallbackNational.map((scheme) => (
                <SchemeCard key={scheme.id} scheme={scheme} />
              ))}
            </div>
          ) : null}
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((scheme) => (
              <SchemeCard key={scheme.id} scheme={scheme} />
            ))}
          </div>

          {loading ? <LoadingState /> : null}

          {nextCursor ? (
            <div ref={sentinelRef} className="flex justify-center pt-2">
              <Button variant="secondary" onClick={loadMore} disabled={loading}>
                {t("loadMore")}
              </Button>
            </div>
          ) : null}
        </>
      )}

      <Sheet
        open={filterOpen}
        onOpenChange={setFilterOpen}
        title={t("filtersTitle")}
        closeLabel={tc("close")}
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm font-semibold">
              <span>State / UT</span>
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] px-3"
              >
                <option value="ALL">{tc("allStatesOption")}</option>
                {INDIAN_STATES_AND_UTS.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-sm font-semibold">
              <span>{t("levelLabel")}</span>
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] px-3"
              >
                <option value="">All levels</option>
                <option value="CENTRAL">CENTRAL</option>
                <option value="STATE">STATE</option>
                <option value="DISTRICT">DISTRICT</option>
              </select>
            </label>

            <label className="space-y-1 text-sm font-semibold">
              <span>{t("sectorLabel")}</span>
              <select
                value={sectorFilter}
                onChange={(e) => setSectorFilter(e.target.value)}
                className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] px-3"
              >
                <option value="">All sectors</option>
                <option value="income_support">Income support</option>
                <option value="irrigation">Irrigation</option>
                <option value="mechanization">Mechanization</option>
                <option value="crop_insurance">Crop insurance</option>
                <option value="dairy_allied">Dairy & allied</option>
                <option value="soil_inputs">Soil & inputs</option>
              </select>
            </label>

            <label className="space-y-1 text-sm font-semibold">
              <span>{t("benefitTypeLabel")}</span>
              <select
                value={benefitFilter}
                onChange={(e) => setBenefitFilter(e.target.value)}
                className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] px-3"
              >
                <option value="">All benefit types</option>
                <option value="CASH_TRANSFER">Cash transfer</option>
                <option value="SUBSIDY">Subsidy</option>
                <option value="INSURANCE">Insurance</option>
              </select>
            </label>

            <label className="space-y-1 text-sm font-semibold">
              <span>{t("farmerTypeLabel")}</span>
              <select
                value={farmerFilter}
                onChange={(e) => setFarmerFilter(e.target.value)}
                className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] px-3"
              >
                <option value="">All farmer types</option>
                <option value="CROP">Crop farming</option>
                <option value="HORTICULTURE">Horticulture</option>
                <option value="DAIRY">Dairy & livestock</option>
                <option value="ALLIED">Allied activities</option>
              </select>
            </label>

            <label className="space-y-1 text-sm font-semibold">
              <span>{t("statusLabel")}</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] px-3"
              >
                <option value="">All statuses</option>
                <option value="OPEN">OPEN</option>
                <option value="ONGOING">ONGOING</option>
                <option value="UPCOMING">UPCOMING</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button variant="primary" onClick={() => applyUrlFilters()}>
              Apply filters
            </Button>
            <Button variant="secondary" onClick={clearFilters}>
              {t("clearFilters")}
            </Button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
