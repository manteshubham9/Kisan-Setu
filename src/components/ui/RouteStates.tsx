"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { AlertCircle, RefreshCw, WifiOff } from "lucide-react";
import { Button } from "../ui/Button";

export function LoadingState({ message }: { message?: string }) {
  const tc = useTranslations("common");
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-8 text-center"
    >
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--color-surface-subtle)] border-t-[var(--color-primary)]" />
      <p className="text-base text-[var(--color-text-muted)]">{message ?? tc("loading")}</p>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  const tc = useTranslations("common");
  return (
    <div
      role="alert"
      className="space-y-3 rounded-[var(--radius-card)] border-2 border-[var(--color-warm)] bg-[var(--color-warm-bg)] p-6 text-[var(--color-warm)]"
    >
      <div className="flex items-center gap-2 font-bold">
        <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span>{tc("errorTitle")}</span>
      </div>
      {message ? <p className="text-sm text-[var(--color-text-ink)]">{message}</p> : null}
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>{tc("errorRetry")}</span>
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

export function OfflineNoticeCard() {
  const tc = useTranslations("common");
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4 text-[var(--color-text-ink)]"
    >
      <WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
      <p className="text-sm font-medium">{tc("offlineBanner")}</p>
    </div>
  );
}
