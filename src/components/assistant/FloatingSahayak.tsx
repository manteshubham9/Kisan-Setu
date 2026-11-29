"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import type { AbstractIntlMessages } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { MessageCircleIcon } from "../ui/Icons";

const SahayakWidgetDrawer = dynamic(
  () => import("./SahayakWidgetDrawer").then((m) => m.SahayakWidgetDrawer),
  { ssr: false },
);

export function FloatingSahayak({
  ctaLabel,
  locale,
  messages,
}: {
  ctaLabel: string;
  locale: AppLocale;
  messages: AbstractIntlMessages;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  if (pathname === "/assistant") return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-testid="floating-sahayak-btn"
        className="no-print fixed bottom-20 right-4 z-40 inline-flex min-h-12 items-center gap-2 rounded-[var(--radius-chip)] border border-[var(--color-primary)] bg-[var(--color-accent)] px-4 py-2.5 text-sm font-bold text-[var(--color-on-accent)] shadow-[var(--shadow-sheet)] hover:brightness-95 md:bottom-6"
      >
        <MessageCircleIcon className="h-5 w-5 shrink-0" />
        <span>{ctaLabel}</span>
      </button>

      {open ? (
        <SahayakWidgetDrawer
          open={open}
          onOpenChange={setOpen}
          title={ctaLabel}
          locale={locale}
          messages={messages}
        />
      ) : null}
    </>
  );
}
