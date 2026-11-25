import { clsx } from "clsx";
import type { Trust, TrustClass } from "@/lib/api/types";
import {
  ActivityIcon,
  CalculatorIcon,
  GaugeIcon,
  PencilLineIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
} from "../ui/Icons";

interface TrustStyleConfig {
  bg: string;
  text: string;
  border: string;
  Icon: typeof ShieldCheckIcon;
}

const TRUST_STYLE_MAP: Record<TrustClass, TrustStyleConfig> = {
  VERIFIED: {
    bg: "bg-[var(--color-trust-verified-bg)]",
    text: "text-[var(--color-trust-verified-text)]",
    border: "border-[var(--color-trust-verified-border)]",
    Icon: ShieldCheckIcon,
  },
  PRELIMINARY: {
    bg: "bg-[var(--color-trust-preliminary-bg)]",
    text: "text-[var(--color-trust-preliminary-text)]",
    border: "border-[var(--color-trust-preliminary-border)]",
    Icon: GaugeIcon,
  },
  ESTIMATE: {
    bg: "bg-[var(--color-trust-estimate-bg)]",
    text: "text-[var(--color-trust-estimate-text)]",
    border: "border-[var(--color-trust-estimate-border)]",
    Icon: CalculatorIcon,
  },
  SELF_REPORTED: {
    bg: "bg-[var(--color-trust-self-bg)]",
    text: "text-[var(--color-trust-self-text)]",
    border: "border-[var(--color-trust-self-border)]",
    Icon: PencilLineIcon,
  },
  LIVE_CONFIRMED: {
    bg: "bg-[var(--color-trust-live-bg)]",
    text: "text-[var(--color-trust-live-text)]",
    border: "border-[var(--color-trust-live-border)]",
    Icon: ActivityIcon,
  },
};

export interface TrustBadgeViewProps {
  trust: Trust;
  classLabel: string;
  stateLabel: string;
  staleLabel: string;
  showDate?: boolean;
  className?: string;
}

export function TrustBadgeView({
  trust,
  classLabel,
  stateLabel,
  staleLabel,
  showDate = true,
  className,
}: TrustBadgeViewProps) {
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
        <ShieldAlertIcon className="h-4 w-4 shrink-0" />
        <span>{stateLabel}</span>
      </span>
    );
  }

  const style = TRUST_STYLE_MAP[trust.class];
  const Icon = style.Icon;
  const publisher = trust.sources[0]?.publisher;
  const dateText = trust.class === "LIVE_CONFIRMED" ? trust.fetchedAt : trust.verifiedAt;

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
      <Icon className="h-4 w-4 shrink-0" />
      <span>{classLabel}</span>
      {showDate && publisher && dateText ? (
        <span className="font-normal">· {publisher} · {dateText}</span>
      ) : showDate && dateText ? (
        <span className="font-normal">· {dateText}</span>
      ) : null}
      {trust.verificationState === "STALE" ? (
        <span className="ml-1 rounded border border-[var(--color-stale-border)] bg-[var(--color-stale-bg)] px-1.5 py-0.5 text-xs text-[var(--color-stale-text)]">
          {staleLabel}
        </span>
      ) : null}
    </span>
  );
}
