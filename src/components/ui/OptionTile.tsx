import type { ReactNode } from "react";
import { clsx } from "clsx";
import { CheckIcon } from "./Icons";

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
        "flex min-h-[64px] w-full items-center justify-between gap-3 rounded-[var(--radius-card)] border px-4 py-3.5 text-left transition-all",
        selected
          ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-on-primary)] shadow-[var(--shadow-card)]"
          : "border-[var(--color-border)] bg-[var(--color-surface-white)] text-[var(--color-text-ink)] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-cream)]",
      )}
    >
      <span className="flex items-center gap-3.5">
        {icon ? (
          <span
            className={clsx(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
              selected
                ? "bg-[var(--color-surface-white)] text-[var(--color-primary)]"
                : "bg-[var(--color-surface-subtle)] text-[var(--color-primary)]",
            )}
          >
            {icon}
          </span>
        ) : null}
        <span>
          <span className="block text-base font-semibold leading-snug">{title}</span>
          {subtitle ? (
            <span
              className={clsx(
                "mt-0.5 block text-sm",
                selected ? "text-[var(--color-on-primary)] opacity-90" : "text-[var(--color-text-muted)]",
              )}
            >
              {subtitle}
            </span>
          ) : null}
        </span>
      </span>
      {selected ? (
        <span
          aria-hidden="true"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-white)] text-[var(--color-primary)]"
        >
          <CheckIcon className="h-4 w-4" />
        </span>
      ) : (
        <span
          aria-hidden="true"
          className="h-6 w-6 shrink-0 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-sand)]"
        />
      )}
    </button>
  );
}
