import {
  Activity,
  Calculator,
  Gauge,
  PencilLine,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { clsx } from "clsx";
import { useTranslations } from "next-intl";
import type { Trust, TrustClass } from "@/lib/api/types";

interface TrustStyleConfig {
  bg: string;
  text: string;
  border: string;
  Icon: typeof ShieldCheck;
}

const TRUST_STYLE_MAP: Record<TrustClass, TrustStyleConfig> = {
  VERIFIED: {
    bg: "bg-[var(--color-trust-verified-bg)]",
    text: "text-[var(--color-trust-verified-text)]",
    border: "border-[var(--color-trust-verified-border)]",
    Icon: ShieldCheck,
  },
  PRELIMINARY: {
    bg: "bg-[var(--color-trust-preliminary-bg)]",
    text: "text-[var(--color-trust-preliminary-text)]",
    border: "border-[var(--color-trust-preliminary-border)]",
    Icon: Gauge,
  },
  ESTIMATE: {
    bg: "bg-[var(--color-trust-estimate-bg)]",
    text: "text-[var(--color-trust-estimate-text)]",
    border: "border-[var(--color-trust-estimate-border)]",
    Icon: Calculator,
  },
  SELF_REPORTED: {
    bg: "bg-[var(--color-trust-self-bg)]",
    text: "text-[var(--color-trust-self-text)]",
    border: "border-[var(--color-trust-self-border)]",
    Icon: PencilLine,
  },
  LIVE_CONFIRMED: {
    bg: "bg-[var(--color-trust-live-bg)]",
    text: "text-[var(--color-trust-live-text)]",
    border: "border-[var(--color-trust-live-border)]",
    Icon: Activity,
  },
};

export interface TrustBadgeProps {
  trust: Trust;
  showDate?: boolean;
  className?: string;
}

export function TrustBadge({ trust, showDate = true, className }: TrustBadgeProps) {
  const t = useTranslations("trust");
  const isUnverified =
    trust.verificationState === "UNVERIFIED" ||
    trust.verificationState === "UNDER_REVIEW" ||
    trust.verificationState === "WITHDRAWN";

  if (isUnverified) {
    return (
      <span
        className={clsx(
          "inline-flex items-center gap-1.5 rounded-[var(--radius-chip)] border px-3 py-1 text-sm font-semibold",
          "border-[var(--color-warm)] bg-[var(--color-warm-bg)] text-[var(--color-warm)]",
          className,
        )}
      >
        <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{t(`states.${trust.verificationState}`)}</span>
      </span>
    );
  }

  const style = TRUST_STYLE_MAP[trust.class];
  const Icon = style.Icon;
  const publisher = trust.sources[0]?.publisher;
  const dateText =
    trust.class === "LIVE_CONFIRMED"
      ? trust.fetchedAt
      : trust.verifiedAt;

  return (
    <span
      className={clsx(
        "inline-flex flex-wrap items-center gap-1.5 rounded-[var(--radius-chip)] border px-3 py-1 text-sm font-semibold",
        style.bg,
        style.text,
        style.border,
        className,
      )}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{t(`classes.${trust.class}`)}</span>
      {showDate && publisher && dateText ? (
        <span className="font-normal">· {publisher} · {dateText}</span>
      ) : showDate && dateText ? (
        <span className="font-normal">· {dateText}</span>
      ) : null}
      {trust.verificationState === "STALE" ? (
        <span className="ml-1 rounded px-1.5 py-0.5 text-xs bg-[var(--color-stale-bg)] text-[var(--color-stale-text)] border border-[var(--color-stale-border)]">
          {t("states.STALE")}
        </span>
      ) : null}
    </span>
  );
}
