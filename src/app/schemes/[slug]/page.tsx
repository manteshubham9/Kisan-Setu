import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiClientError, getApiClient } from "@/lib/api";
import { SchemeDetailClient } from "@/components/scheme-detail/SchemeDetailClient";
import { EmptyState, LoadingState } from "@/components/ui/RouteStates";

export default async function SchemeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const api = await getApiClient();

  try {
    const [scheme, checklist, applySteps] = await Promise.all([
      api.getSchemeBySlug(slug),
      api.getSchemeChecklist(slug),
      api.getSchemeApplySteps(slug),
    ]);

    return (
      <Suspense fallback={<LoadingState />}>
        <SchemeDetailClient
          scheme={scheme}
          checklist={checklist}
          applySteps={applySteps}
        />
      </Suspense>
    );
  } catch (err) {
    if (err instanceof ApiClientError && err.problem.status === 404) {
      notFound();
    }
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
}
