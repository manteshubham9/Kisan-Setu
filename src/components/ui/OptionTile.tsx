import type { ReactNode } from "react";
import { clsx } from "clsx";
import { CheckCircle2 } from "lucide-react";

export interface OptionTileProps {
  selected: boolean;
  onSelect: () => void;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  multi?: boolean;
}

export function OptionTile({
  selected,
  onSelect,
  title,
  subtitle,
  icon,
  multi = false,
}: OptionTileProps) {
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onSelect}
      className={clsx(
        "flex min-h-[60px] w-full items-center justify-between gap-3 rounded-[var(--radius-card)] border-2 p-4 text-left transition-colors",
        selected
          ? "border-[var(--color-primary)] bg-[var(--color-surface-subtle)] text-[var(--color-text-ink)]"
          : "border-[var(--color-border)] bg-[var(--color-surface-white)] text-[var(--color-text-ink)] hover:border-[var(--color-primary)]",
      )}
    >
      <span className="flex items-center gap-3">
        {icon ? (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-sand)] text-[var(--color-primary)]">
            {icon}
          </span>
        ) : null}
        <span>
          <span className="block text-base font-semibold leading-snug">{title}</span>
          {subtitle ? (
            <span className="mt-0.5 block text-sm text-[var(--color-text-muted)]">{subtitle}</span>
          ) : null}
        </span>
      </span>
      <CheckCircle2
        aria-hidden="true"
        className={clsx(
          "h-6 w-6 shrink-0",
          selected ? "text-[var(--color-primary)]" : "text-[var(--color-border)]",
        )}
      />
    </button>
  );
}
