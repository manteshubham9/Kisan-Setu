import { Suspense } from "react";
import { getApiClient, type SchemeLevel, type SchemeStatus } from "@/lib/api";
import { SchemesExplorer } from "@/components/schemes/SchemesExplorer";
import { LoadingState } from "@/components/ui/RouteStates";

export const revalidate = 3600;

interface SchemesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function readParam(val: string | string[] | undefined): string | undefined {
  return typeof val === "string" ? val : Array.isArray(val) ? val[0] : undefined;
}

export default async function SchemesPage({ searchParams }: SchemesPageProps) {
  const raw = await searchParams;
  const queryParams = {
    q: readParam(raw.q),
    state: readParam(raw.state),
    district: readParam(raw.district),
    level: readParam(raw.level) as SchemeLevel | undefined,
    sector: readParam(raw.sector),
    benefitType: readParam(raw.benefitType),
    farmerType: readParam(raw.farmerType),
    status: readParam(raw.status) as SchemeStatus | undefined,
    includeUnverified: readParam(raw.includeUnverified) === "true",
    limit: 12,
  };

  const api = await getApiClient();
  const [initialData, nationalFallback] = await Promise.all([
    api.getSchemes(queryParams),
    api.getSchemes({ level: "CENTRAL", limit: 3 }),
  ]);

  return (
    <Suspense fallback={<LoadingState />}>
      <SchemesExplorer
        key={JSON.stringify(queryParams)}
        initialData={initialData}
        initialParams={queryParams}
        fallbackNational={nationalFallback.items}
      />
    </Suspense>
  );
}
