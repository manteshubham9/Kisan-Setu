import { useTranslations } from "next-intl";
import type { Trust } from "@/lib/api/types";
import { TrustBadgeView } from "./TrustBadgeView";

export interface TrustBadgeProps {
  trust: Trust;
  showDate?: boolean;
  className?: string;
}

export function TrustBadge({ trust, showDate = true, className }: TrustBadgeProps) {
  const t = useTranslations("trust");
  return (
    <TrustBadgeView
      trust={trust}
      classLabel={t(`classes.${trust.class}`)}
      stateLabel={t(`states.${trust.verificationState}`)}
      staleLabel={t("states.STALE")}
      showDate={showDate}
      className={className}
    />
  );
}
