import { AlertTriangle, ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import type { VerificationState } from "@/lib/api/types";

export interface VerificationBannerProps {
  verificationState: VerificationState;
  verifiedAt?: string;
}

export function VerificationBanner({
  verificationState,
  verifiedAt,
}: VerificationBannerProps) {
  const t = useTranslations("trust");
  const tc = useTranslations("common");

  if (verificationState === "STALE") {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-[var(--radius-card)] border-2 border-[var(--color-stale-border)] bg-[var(--color-stale-bg)] p-4 text-[var(--color-stale-text)]"
      >
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p className="text-sm font-medium sm:text-base">
          {t("staleWarning", { date: verifiedAt ?? "—" })}
        </p>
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
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p className="text-sm font-semibold sm:text-base">{tc("notVerifiedBanner")}</p>
      </div>
    );
  }

  return null;
}
