"use client";

import Link from "next/link";
import {
  NextIntlClientProvider,
  useTranslations,
  type AbstractIntlMessages,
} from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { Sheet } from "../ui/Sheet";
import { SahayakChatPanel } from "./SahayakChatPanel";

function SahayakDrawerInner({
  open,
  onOpenChange,
  title,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
}) {
  const tc = useTranslations("common");
  const ta = useTranslations("assistant");

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={title} closeLabel={tc("close")}>
      <div className="space-y-4">
        <div className="flex justify-end">
          <Link
            href="/assistant"
            onClick={() => onOpenChange(false)}
            className="text-sm font-bold text-[var(--color-primary)] underline"
          >
            Open full {ta("title")} page →
          </Link>
        </div>
        <SahayakChatPanel compact />
      </div>
    </Sheet>
  );
}

export function SahayakWidgetDrawer({
  open,
  onOpenChange,
  title,
  locale,
  messages,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  locale: AppLocale;
  messages: AbstractIntlMessages;
}) {
  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <SahayakDrawerInner open={open} onOpenChange={onOpenChange} title={title} />
    </NextIntlClientProvider>
  );
}
