import { useLocale, useTranslations } from "next-intl";
import { normalizeLocale } from "@/i18n/config";
import type { Trust } from "@/lib/api/types";
import { formatPlainDate } from "@/lib/format";
import { TrustBadgeView } from "./TrustBadgeView";

export interface TrustBadgeProps {
  trust: Trust;
  showDate?: boolean;
  className?: string;
}

export function TrustBadge({ trust, showDate = true, className }: TrustBadgeProps) {
  const t = useTranslations("trust");
  const locale = normalizeLocale(useLocale());
  const classLabel = t(`classes.${trust.class}`);

  let checkedMetaText: string | undefined;
  const firstPublisher = trust.sources[0]?.publisher;
  if (showDate) {
    if (trust.class === "VERIFIED" && trust.verifiedAt) {
      checkedMetaText = t("verifiedMeta", {
        date: formatPlainDate(trust.verifiedAt, locale),
      });
    } else if (trust.class === "LIVE_CONFIRMED" && trust.fetchedAt && firstPublisher) {
      checkedMetaText = t("liveMeta", {
        publisher: firstPublisher,
        time: formatPlainDate(trust.fetchedAt, locale),
      });
    } else if (trust.verifiedAt || trust.fetchedAt) {
      checkedMetaText = `${classLabel} · ${formatPlainDate(trust.verifiedAt ?? trust.fetchedAt, locale)}`;
    }
  }

  return (
    <TrustBadgeView
      trust={trust}
      classLabel={classLabel}
      stateLabel={t(`states.${trust.verificationState}`)}
      staleLabel={t("states.STALE")}
      checkedMetaText={checkedMetaText}
      showDate={showDate}
      className={className}
    />
  );
}
