import { getTranslations } from "next-intl/server";
import { SahayakChatPanel } from "@/components/assistant/SahayakChatPanel";

export default async function AssistantPage() {
  const t = await getTranslations("assistant");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-2 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)]">
        <h1 className="text-3xl font-bold text-[var(--color-text-ink)]">{t("title")}</h1>
        <p className="text-base text-[var(--color-text-muted)]">{t("subtitle")}</p>
      </div>
      <SahayakChatPanel />
    </div>
  );
}
