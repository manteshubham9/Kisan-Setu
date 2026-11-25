"use client";

import { useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ExternalLink, ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { checkOfficialDomain } from "@/lib/allowlist";
import { Button } from "../ui/Button";

const Sheet = dynamic(() => import("../ui/Sheet").then((m) => m.Sheet), { ssr: false });

export interface ExternalOfficialLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  variant?: "button" | "inline";
}

export function ExternalOfficialLink({
  href,
  children,
  className,
  variant = "inline",
}: ExternalOfficialLinkProps) {
  const [open, setOpen] = useState(false);
  const t = useTranslations("externalLink");
  const tc = useTranslations("common");
  const check = checkOfficialDomain(href);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          variant === "button"
            ? `inline-flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-input)] bg-[var(--color-primary)] px-5 py-2.5 text-base font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)] ${className ?? ""}`
            : `inline-flex min-h-11 items-center gap-1.5 font-semibold text-[var(--color-primary)] underline underline-offset-2 hover:text-[var(--color-primary-hover)] ${className ?? ""}`
        }
      >
        <span>{children}</span>
        <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
      </button>

      {open ? (
        <Sheet
          open={open}
          onOpenChange={setOpen}
          title={check.allowed ? t("leavingTitle") : t("blockedDomainTitle")}
          closeLabel={tc("close")}
        >
          <div className="space-y-4">
            <p className="text-base text-[var(--color-text-ink)]">
              {check.allowed
                ? t("leavingBody", { domain: check.hostname })
                : t("blockedDomainBody", { domain: check.hostname })}
            </p>

            <div className="flex items-start gap-3 rounded-[var(--radius-input)] border border-[var(--color-warm)] bg-[var(--color-warm-bg)] p-3.5 text-sm font-medium text-[var(--color-warm)]">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{tc("antiFraudWarning")}</span>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              {check.protocolValid && check.allowed ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-input)] bg-[var(--color-primary)] px-5 py-2.5 text-base font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]"
                >
                  <span>{t("proceedOfficial")}</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <Link
                  href={`/help?report=suspicious&url=${encodeURIComponent(href)}`}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-input)] bg-[var(--color-warm)] px-5 py-2.5 text-base font-semibold text-[var(--color-on-warm)]"
                >
                  {t("reportLink")}
                </Link>
              )}
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {t("stayHere")}
              </Button>
            </div>
          </div>
        </Sheet>
      ) : null}
    </>
  );
}
