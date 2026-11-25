import type { ReactNode } from "react";
import { clsx } from "clsx";

export interface ChipProps {
  children: ReactNode;
  variant?: "neutral" | "primary" | "accent" | "warm";
  className?: string;
}

const CHIP_STYLES: Record<NonNullable<ChipProps["variant"]>, string> = {
  neutral:
    "bg-[var(--color-surface-subtle)] text-[var(--color-text-ink)] border border-[var(--color-border)]",
  primary:
    "bg-[var(--color-primary)] text-[var(--color-on-primary)] border border-transparent",
  accent:
    "bg-[var(--color-accent)] text-[var(--color-on-accent)] border border-[var(--color-border)]",
  warm: "bg-[var(--color-warm-bg)] text-[var(--color-warm)] border border-[var(--color-warm)]",
};

export function Chip({ children, variant = "neutral", className }: ChipProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-[var(--radius-chip)] px-3 py-1 text-sm font-medium leading-tight",
        CHIP_STYLES[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
