import type { VerificationState } from "@/lib/api/types";
import { AlertTriangleIcon, ShieldAlertIcon } from "../ui/Icons";

export function VerificationBannerView({
  verificationState,
  staleMessage,
  notVerifiedMessage,
}: {
  verificationState: VerificationState;
  staleMessage: string;
  notVerifiedMessage: string;
}) {
  if (verificationState === "STALE") {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-[var(--radius-card)] border-2 border-[var(--color-stale-border)] bg-[var(--color-stale-bg)] p-4 text-[var(--color-stale-text)]"
      >
        <AlertTriangleIcon className="mt-0.5 h-5 w-5 shrink-0" />
        <p className="text-sm font-medium sm:text-base">{staleMessage}</p>
      </div>
    );
  }

  if (
    verificationState === "UNVERIFIED" ||
    verificationState === "UNDER_REVIEW" ||
    verificationState === "WITHDRAWN"
  ) {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-[var(--radius-card)] border-2 border-[var(--color-warm)] bg-[var(--color-warm-bg)] p-4 text-[var(--color-warm)]"
      >
        <ShieldAlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
        <p className="text-sm font-semibold sm:text-base">{notVerifiedMessage}</p>
      </div>
    );
  }

  return null;
}
