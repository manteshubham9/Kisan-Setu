"use client";

import type { ReactNode } from "react";
import { Dialog } from "radix-ui";
import { X } from "lucide-react";

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  closeLabel?: string;
}

export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  closeLabel = "Close",
}: SheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-t-[var(--radius-sheet)] border-t border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-sheet)] sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:rounded-[var(--radius-sheet)] sm:border sm:p-6">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <Dialog.Title className="text-xl font-bold text-[var(--color-text-ink)]">
                {title}
              </Dialog.Title>
              {description ? (
                <Dialog.Description className="mt-1 text-sm text-[var(--color-text-muted)]">
                  {description}
                </Dialog.Description>
              ) : null}
            </div>
            <Dialog.Close
              aria-label={closeLabel}
              className="inline-flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-sand)] text-[var(--color-text-ink)] hover:bg-[var(--color-surface-subtle)]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
