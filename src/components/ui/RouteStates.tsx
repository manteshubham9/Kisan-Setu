"use client";

import type { ReactNode } from "react";
import { Button } from "../ui/Button";
import { AlertCircleIcon, RefreshCwIcon, WifiOffIcon } from "./Icons";

export function LoadingState({ message = "Loading..." }: { message?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-8 text-center"
    >
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--color-surface-subtle)] border-t-[var(--color-primary)]" />
      <p className="text-base text-[var(--color-text-muted)]">{message}</p>
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  retryLabel = "Try again",
  message,
  onRetry,
}: {
  title?: string;
  retryLabel?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="space-y-3 rounded-[var(--radius-card)] border-2 border-[var(--color-warm)] bg-[var(--color-warm-bg)] p-6 text-[var(--color-warm)]"
    >
      <div className="flex items-center gap-2 font-bold">
        <AlertCircleIcon className="h-5 w-5 shrink-0" />
        <span>{title}</span>
      </div>
      {message ? <p className="text-sm text-[var(--color-text-ink)]">{message}</p> : null}
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          <RefreshCwIcon className="h-4 w-4" />
          <span>{retryLabel}</span>
        </Button>
      ) : null}
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-6 text-center">
      <h2 className="text-lg font-bold text-[var(--color-text-ink)]">{title}</h2>
      {body ? <p className="text-base text-[var(--color-text-muted)]">{body}</p> : null}
      {action ? <div className="pt-2">{action}</div> : null}
    </div>
  );
}

export function OfflineNoticeCard({
  message = "You are offline. Cached schemes, saved progress, and the eligibility wizard remain available.",
}: {
  message?: string;
}) {
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4 text-[var(--color-text-ink)]"
    >
      <WifiOffIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-primary)]" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}
