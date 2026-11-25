import Link from "next/link";
import { useTranslations } from "next-intl";
import { OfflineNoticeCard } from "@/components/ui/RouteStates";

export default function OfflinePage() {
  const nav = useTranslations("nav");
  return (
    <div className="mx-auto max-w-xl space-y-6 py-8">
      <OfflineNoticeCard />
      <div className="flex flex-wrap gap-3">
        <Link
          href="/check"
          className="inline-flex min-h-12 items-center rounded-[var(--radius-input)] bg-[var(--color-primary)] px-5 py-2.5 font-semibold text-[var(--color-on-primary)]"
        >
          {nav("check")}
        </Link>
        <Link
          href="/me"
          className="inline-flex min-h-12 items-center rounded-[var(--radius-input)] border-2 border-[var(--color-primary)] px-5 py-2.5 font-semibold text-[var(--color-text-ink)]"
        >
          {nav("myAccount")}
        </Link>
      </div>
    </div>
  );
}
