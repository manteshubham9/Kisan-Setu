import type { ButtonHTMLAttributes, ReactNode } from "react";
import { clsx } from "clsx";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "accent" | "secondary" | "danger" | "ghost";
  size?: "md" | "lg";
  children: ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)] border border-transparent",
  accent:
    "bg-[var(--color-accent)] text-[var(--color-on-accent)] hover:brightness-95 border border-[var(--color-border)] font-semibold",
  secondary:
    "bg-[var(--color-surface-white)] text-[var(--color-text-ink)] border-2 border-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]",
  danger:
    "bg-[var(--color-warm)] text-[var(--color-on-warm)] hover:brightness-95 border border-transparent",
  ghost:
    "bg-transparent text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)] border border-transparent",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={clsx(
        "inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-[var(--radius-input)] px-5 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        size === "lg" ? "py-3.5 text-lg" : "py-2.5 text-base",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
