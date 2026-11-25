"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { PhoneCall } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { getApiClient, type ContactHelpline } from "@/lib/api";
import { pickLocalized } from "@/lib/format";
import { ExternalOfficialLink } from "../trust/ExternalOfficialLink";
import { SourceDrawer } from "../trust/SourceDrawer";
import { TrustBadge } from "../trust/TrustBadge";
import { Button } from "../ui/Button";

export function HelpClientView({ contacts }: { contacts: ContactHelpline[] }) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("help");
  const tc = useTranslations("common");
  const searchParams = useSearchParams();

  const initialSuspicious = searchParams.get("url") ?? "";
  const [kind, setKind] = useState<"SCHEME_ERROR" | "SUSPICIOUS_SITE" | "BROKEN_LINK">(
    searchParams.get("report") === "suspicious" ? "SUSPICIOUS_SITE" : "SCHEME_ERROR",
  );
  const [url, setUrl] = useState(initialSuspicious);
  const [desc, setDesc] = useState("");
  const [reportSubmitted, setReportSubmitted] = useState(false);

  const [cbPhone, setCbPhone] = useState("");
  const [cbNote, setCbNote] = useState("");
  const [cbConsent, setCbConsent] = useState(false);
  const [cbError, setCbError] = useState<string | null>(null);
  const [cbDone, setCbDone] = useState(false);

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    const api = await getApiClient();
    await api.submitReport({
      kind,
      suspiciousUrl: url.trim() || undefined,
      description: desc.trim(),
    });
    setReportSubmitted(true);
    setDesc("");
  };

  const submitCallback = async (e: React.FormEvent) => {
    e.preventDefault();
    setCbError(null);
    if (!cbConsent) {
      setCbError("Consent is required before requesting a partner callback.");
      return;
    }
    if (!/^[6-9][0-9]{9}$/.test(cbPhone.trim())) {
      setCbError("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    const api = await getApiClient();
    await api.requestCallback({
      contactPhone: cbPhone.trim(),
      preferredLanguage: locale,
      note: cbNote.trim() || "Callback requested for scheme guidance",
      consentGiven: true,
      retentionNote: "Phone number used once for vetted partner callback and deleted within 14 days.",
    });
    setCbDone(true);
    setCbPhone("");
    setCbNote("");
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-[var(--color-text-ink)]">{t("title")}</h1>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-[var(--color-text-ink)]">
          {t("contactsTitle")}
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {contacts.map((c) => (
            <article
              key={c.id}
              className="space-y-2 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)]"
            >
              <div className="flex flex-wrap items-center gap-2">
                <TrustBadge trust={c.trust} />
              </div>
              <h3 className="text-lg font-bold text-[var(--color-text-ink)]">
                {pickLocalized(c.name, locale).value}
              </h3>
              <p className="inline-flex items-center gap-2 text-xl font-bold text-[var(--color-primary)]">
                <PhoneCall className="h-5 w-5" aria-hidden="true" />
                <span>{c.phone}</span>
              </p>
              <p className="text-sm text-[var(--color-text-muted)]">
                {pickLocalized(c.hours, locale).value}
              </p>
              <SourceDrawer trust={c.trust} />
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
        <h2 className="text-xl font-bold text-[var(--color-text-ink)]">{t("faqTitle")}</h2>
        <div className="space-y-3 text-sm">
          <div>
            <p className="font-bold">Does KisanSetu submit my scheme form?</p>
            <p className="text-[var(--color-text-muted)]">
              No. You always submit on the official government portal or at a local CSC/agriculture office.
            </p>
          </div>
          <div>
            <p className="font-bold">Why does KisanSetu never ask for my Aadhaar number?</p>
            <p className="text-[var(--color-text-muted)]">
              We follow data minimization — you only tell us yes/no on bank seeding so you stay safe from fraud.
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <form
          onSubmit={submitReport}
          className="space-y-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5"
        >
          <h2 className="text-xl font-bold text-[var(--color-text-ink)]">
            {t("reportFormTitle")}
          </h2>
          {reportSubmitted ? (
            <p className="rounded bg-[var(--color-trust-verified-bg)] p-3 text-sm font-semibold text-[var(--color-trust-verified-text)]">
              Report queued for steward verification.
            </p>
          ) : null}

          <label className="block space-y-1 text-sm font-semibold">
            <span>Report type</span>
            <select
              value={kind}
              onChange={(e) =>
                setKind(e.target.value as "SCHEME_ERROR" | "SUSPICIOUS_SITE" | "BROKEN_LINK")
              }
              className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
            >
              <option value="SCHEME_ERROR">Scheme error / outdated rule</option>
              <option value="SUSPICIOUS_SITE">Suspicious / fake website or fee demand</option>
              <option value="BROKEN_LINK">Broken official link</option>
            </select>
          </label>

          <label className="block space-y-1 text-sm font-semibold">
            <span>URL (if applicable)</span>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
            />
          </label>

          <label className="block space-y-1 text-sm font-semibold">
            <span>Details</span>
            <textarea
              required
              rows={3}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full rounded-[var(--radius-input)] border border-[var(--color-border)] p-3"
            />
          </label>

          <Button type="submit" variant="primary">
            {tc("submit")}
          </Button>
        </form>

        <form
          onSubmit={submitCallback}
          className="space-y-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5"
        >
          <h2 className="text-xl font-bold text-[var(--color-text-ink)]">
            {t("callbackTitle")}
          </h2>
          <p className="text-sm text-[var(--color-text-muted)]">
            Routed via dedicated callback request to vetted CSC / FPO / KVK partners. Always free —
            phone number is deleted within 14 days.
          </p>

          {cbDone ? (
            <p className="rounded bg-[var(--color-trust-verified-bg)] p-3 text-sm font-semibold text-[var(--color-trust-verified-text)]">
              Callback request recorded (UI stub).
            </p>
          ) : null}
          {cbError ? (
            <p role="alert" className="text-sm font-semibold text-[var(--color-warm)]">
              {cbError}
            </p>
          ) : null}

          <label className="block space-y-1 text-sm font-semibold">
            <span>10-digit mobile number</span>
            <input
              type="tel"
              value={cbPhone}
              onChange={(e) => setCbPhone(e.target.value)}
              placeholder="9876543210"
              className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
            />
          </label>

          <label className="block space-y-1 text-sm font-semibold">
            <span>Question or scheme name</span>
            <input
              type="text"
              value={cbNote}
              onChange={(e) => setCbNote(e.target.value)}
              className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
            />
          </label>

          <label className="flex min-h-11 items-start gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={cbConsent}
              onChange={(e) => setCbConsent(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0"
            />
            <span>I consent to share this phone number with a vetted partner for one free callback.</span>
          </label>

          <Button type="submit" variant="primary">
            Request free callback
          </Button>
        </form>
      </div>

      <section className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
        <h2 className="text-xl font-bold text-[var(--color-text-ink)]">
          {t("grievanceTitle")}
        </h2>
        <p className="text-sm text-[var(--color-text-muted)]">
          If an application is pending beyond 45 days or wrongly rejected, keep your reference number and file an official grievance on the Centralised Public Grievance Redress and Monitoring System (CPGRAMS) or call Kisan Call Centre (1800-180-1551).
        </p>
        <ExternalOfficialLink href="https://pgportal.gov.in">
          Open official CPGRAMS grievance portal
        </ExternalOfficialLink>
      </section>
    </div>
  );
}
