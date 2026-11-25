import { useTranslations } from "next-intl";
import type { VerificationState } from "@/lib/api/types";
import { VerificationBannerView } from "./VerificationBannerView";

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

  return (
    <VerificationBannerView
      verificationState={verificationState}
      staleMessage={t("staleWarning", { date: verifiedAt ?? "—" })}
      notVerifiedMessage={tc("notVerifiedBanner")}
    />
  );
}
