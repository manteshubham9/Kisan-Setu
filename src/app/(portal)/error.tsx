"use client";

import { ErrorState } from "@/components/ui/RouteStates";

export default function PortalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl py-8">
      <ErrorState
        message={error.message || "Something went wrong loading this page."}
        onRetry={reset}
      />
    </div>
  );
}
