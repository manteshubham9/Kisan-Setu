import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiClientError, getApiClient } from "@/lib/api";
import { SchemeDetailClient } from "@/components/scheme-detail/SchemeDetailClient";
import { EmptyState, LoadingState } from "@/components/ui/RouteStates";

export const revalidate = 3600;

export default async function SchemeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const api = await getApiClient();

  let data: [
    Awaited<ReturnType<typeof api.getSchemeBySlug>>,
    Awaited<ReturnType<typeof api.getSchemeChecklist>>,
    Awaited<ReturnType<typeof api.getSchemeApplySteps>>,
  ] | null = null;
  let isNotFound = false;

  try {
    data = await Promise.all([
      api.getSchemeBySlug(slug),
      api.getSchemeChecklist(slug),
      api.getSchemeApplySteps(slug),
    ]);
  } catch (err) {
    if (err instanceof ApiClientError && err.problem.status === 404) {
      isNotFound = true;
    }
  }

  if (isNotFound) {
    notFound();
  }

  if (!data) {
    return (
      <EmptyState
        title="Could not load scheme details"
        body="Check your connection or return to scheme discovery."
        action={
          <Link
            href="/schemes"
            className="inline-flex min-h-12 items-center rounded-[var(--radius-input)] bg-[var(--color-primary)] px-5 py-2.5 font-semibold text-[var(--color-on-primary)]"
          >
            Back to schemes
          </Link>
        }
      />
    );
  }

  const [scheme, checklist, applySteps] = data;

  return (
    <Suspense fallback={<LoadingState />}>
      <SchemeDetailClient
        scheme={scheme}
        checklist={checklist}
        applySteps={applySteps}
      />
    </Suspense>
  );
}
