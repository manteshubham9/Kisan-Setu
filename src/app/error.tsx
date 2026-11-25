"use client";

import { ErrorState } from "@/components/ui/RouteStates";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="py-8">
      <ErrorState message={error.message} onRetry={reset} />
    </div>
  );
}
