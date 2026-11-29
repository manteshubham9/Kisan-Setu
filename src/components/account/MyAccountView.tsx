"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Download, Plus, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { normalizeLocale } from "@/i18n/config";
import { getApiClient } from "@/lib/api";
import { performFullSignOut } from "@/lib/auth/session-actions";
import { getStateDisplayName, INDIAN_STATES_AND_UTS } from "@/lib/data/indian-states";
import { formatPlainDate, pickLocalized } from "@/lib/format";
import { useAppStore } from "@/lib/store/app-store";
import { TrustBadge } from "../trust/TrustBadge";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { AuthOtpPanel } from "./AuthOtpPanel";

const CONSENT_LABELS: Record<"PROFILE_SYNC" | "REMINDERS_SMS" | "HELPER_ASSISTANCE", string> = {
  PROFILE_SYNC: "Sync my saved schemes & applications across devices",
  REMINDERS_SMS: "Receive deadline reminders by SMS",
  HELPER_ASSISTANCE: "Allow CSC / Krishi Mitra helper access on this device",
};

export function MyAccountView() {
  const locale = normalizeLocale(useLocale());
  const t = useTranslations("me");
  const tc = useTranslations("common");
  const queryClient = useQueryClient();

  const user = useAppStore((s) => s.user);
  const guestSaved = useAppStore((s) => s.savedSchemes);
  const toggleSaveScheme = useAppStore((s) => s.toggleSaveScheme);
  const guestApps = useAppStore((s) => s.applications);

  const [newProfileLabel, setNewProfileLabel] = useState("");
  const [newProfileState, setNewProfileState] = useState("MH");
  const [newReminderTitle, setNewReminderTitle] = useState("");
  const [newReminderDate, setNewReminderDate] = useState("2026-12-15");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const accountQuery = useQuery({
    queryKey: ["account-bundle", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const api = await getApiClient();
      const [profiles, applications, reminders, consents] = await Promise.all([
        api.getProfiles(),
        api.getApplications(),
        api.getReminders(),
        api.getConsents(),
      ]);
      return { profiles, applications, reminders, consents };
    },
  });

  const profiles = accountQuery.data?.profiles ?? [];
  const remoteApps = accountQuery.data?.applications ?? [];
  const reminders = accountQuery.data?.reminders ?? [];
  const consents = accountQuery.data?.consents ?? [];

  const invalidateAccount = async () => {
    await queryClient.invalidateQueries({ queryKey: ["account-bundle"] });
  };

  const allApps = Array.from(
    new Map([...remoteApps, ...guestApps].map((a) => [a.id, a])).values(),
  );

  const handleAddProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfileLabel.trim()) return;
    const api = await getApiClient();
    await api.createProfile({
      label: newProfileLabel.trim(),
      stateCode: newProfileState,
      consentRecorded: true,
    });
    setNewProfileLabel("");
    await invalidateAccount();
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReminderTitle.trim()) return;
    const api = await getApiClient();
    await api.createReminder({
      title: newReminderTitle.trim(),
      dueAt: newReminderDate,
      channel: "IN_APP",
    });
    setNewReminderTitle("");
    await invalidateAccount();
  };

  const handleToggleConsent = async (
    purpose: "PROFILE_SYNC" | "REMINDERS_SMS" | "HELPER_ASSISTANCE",
    granted: boolean,
  ) => {
    const api = await getApiClient();
    await api.updateConsent(purpose, granted);
    await invalidateAccount();
  };

  const handleExport = async () => {
    const api = await getApiClient();
    const payload = user
      ? await api.exportMyData()
      : {
          exportedAt: new Date().toISOString(),
          mode: "guest-device",
          savedSchemes: guestSaved,
          applications: guestApps,
        };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kisansetu-my-data.json";
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage("Exported your data as kisansetu-my-data.json");
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    const api = await getApiClient();
    await api.deleteMe();
    await performFullSignOut();
    queryClient.removeQueries({ queryKey: ["account-bundle"] });
    setStatusMessage("Account and saved data erased.");
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-[var(--color-text-ink)]">{t("dashboardTitle")}</h1>
        <p className="text-sm text-[var(--color-text-muted)]">
          All application stages and readiness states shown here are{" "}
          <strong>{tc("selfReportedLabel")}</strong> unless connected via an authorized portal API.
        </p>
      </div>

      <AuthOtpPanel onAuthenticated={invalidateAccount} />

      {statusMessage ? (
        <p role="status" className="rounded bg-[var(--color-trust-verified-bg)] p-3 text-sm font-semibold text-[var(--color-trust-verified-text)]">
          {statusMessage}
        </p>
      ) : null}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold text-[var(--color-text-ink)]">
            {t("applicationsTitle")}
          </h2>
          <Chip variant="neutral">{tc("selfReportedLabel")}</Chip>
        </div>

        {allApps.length === 0 ? (
          <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
            <p className="text-[var(--color-text-muted)]">{tc("emptyTitle")}</p>
            <Link
              href="/schemes"
              className="mt-2 inline-block font-semibold text-[var(--color-primary)] underline"
            >
              Browse schemes to track →
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {allApps.map((app) => (
              <article
                key={app.id}
                className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Chip variant="accent">{t(`stages.${app.stage}`)}</Chip>
                  <TrustBadge trust={app.trust} showDate={false} />
                </div>
                <h3 className="text-lg font-bold text-[var(--color-text-ink)]">
                  <Link href={`/me/applications/${app.id}`} className="hover:underline">
                    {pickLocalized(app.schemeTitle, locale).value}
                  </Link>
                </h3>
                {app.referenceNo ? (
                  <p className="text-sm text-[var(--color-text-muted)]">
                    Ref: <span className="font-semibold text-[var(--color-text-ink)]">{app.referenceNo}</span>
                  </p>
                ) : null}
                <Link
                  href={`/me/applications/${app.id}`}
                  className="inline-flex min-h-11 items-center rounded-[var(--radius-input)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)]"
                >
                  Open details & timeline
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-[var(--color-text-ink)]">{t("savedTitle")}</h2>
        {guestSaved.length === 0 ? (
          <p className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 text-[var(--color-text-muted)]">
            {tc("emptyTitle")}
          </p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {guestSaved.map((s) => (
              <li
                key={s.schemeId}
                className="flex items-center justify-between gap-2 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-4"
              >
                <Link
                  href={`/schemes/${s.slug}`}
                  className="font-bold text-[var(--color-primary)] hover:underline"
                >
                  {s.titleEn}
                </Link>
                <Button
                  variant="ghost"
                  onClick={() => toggleSaveScheme(s)}
                >
                  {tc("remove")}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {user ? (
        <>
          <section className="space-y-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
            <h2 className="text-xl font-bold text-[var(--color-text-ink)]">
              {t("profilesTitle")}
            </h2>
            <ul className="space-y-2">
              {profiles.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded bg-[var(--color-surface-sand)] p-3 text-sm"
                >
                  <span className="font-bold">
                    {p.label} · {getStateDisplayName(p.stateCode)}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      const api = await getApiClient();
                      await api.deleteProfile(p.id);
                      await invalidateAccount();
                    }}
                    className="inline-flex min-h-10 items-center gap-1 text-[var(--color-warm)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>{tc("remove")}</span>
                  </button>
                </li>
              ))}
            </ul>

            <form onSubmit={handleAddProfile} className="flex flex-wrap gap-2">
              <label htmlFor="new-profile-label" className="sr-only">
                Family member name
              </label>
              <input
                id="new-profile-label"
                type="text"
                value={newProfileLabel}
                onChange={(e) => setNewProfileLabel(e.target.value)}
                placeholder="Family member name (e.g. Sunita)"
                className="min-h-12 flex-1 rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
              />
              <label htmlFor="new-profile-state" className="sr-only">
                State or Union Territory
              </label>
              <select
                id="new-profile-state"
                value={newProfileState}
                onChange={(e) => setNewProfileState(e.target.value)}
                className="min-h-12 rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
              >
                {INDIAN_STATES_AND_UTS.map((st) => (
                  <option key={st.code} value={st.code}>
                    {st.name}
                  </option>
                ))}
              </select>
              <Button type="submit" variant="primary">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add profile</span>
              </Button>
            </form>
          </section>

          <section className="space-y-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[var(--color-text-ink)]">
                {t("remindersTitle")}
              </h2>
            </div>
            <ul className="space-y-2">
              {reminders.map((rem) => (
                <li
                  key={rem.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded bg-[var(--color-surface-sand)] p-3 text-sm"
                >
                  <span>
                    <strong>{rem.title}</strong> · {formatPlainDate(rem.dueAt, locale)}
                  </span>
                  <Button
                    variant="ghost"
                    onClick={async () => {
                      const api = await getApiClient();
                      await api.deleteReminder(rem.id);
                      await invalidateAccount();
                    }}
                  >
                    {tc("remove")}
                  </Button>
                </li>
              ))}
            </ul>
            <form onSubmit={handleAddReminder} className="flex flex-wrap gap-2">
              <label htmlFor="new-reminder-title" className="sr-only">
                Reminder note
              </label>
              <input
                id="new-reminder-title"
                type="text"
                value={newReminderTitle}
                onChange={(e) => setNewReminderTitle(e.target.value)}
                placeholder="Reminder note (e.g. Check portal status)"
                className="min-h-12 flex-1 rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
              />
              <label htmlFor="new-reminder-date" className="sr-only">
                Reminder date
              </label>
              <input
                id="new-reminder-date"
                type="date"
                value={newReminderDate}
                onChange={(e) => setNewReminderDate(e.target.value)}
                className="min-h-12 rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
              />
              <Button type="submit" variant="primary">
                Add reminder
              </Button>
            </form>
          </section>

          <section className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
            <h2 className="text-xl font-bold text-[var(--color-text-ink)]">
              {t("consentsTitle")}
            </h2>
            {consents.map((c) => (
              <label
                key={c.purpose}
                className="flex min-h-12 items-center justify-between gap-3 rounded bg-[var(--color-surface-sand)] px-4 py-2 text-sm font-medium"
              >
                <span>{CONSENT_LABELS[c.purpose] ?? c.purpose}</span>
                <input
                  type="checkbox"
                  checked={c.granted}
                  onChange={(e) => handleToggleConsent(c.purpose, e.target.checked)}
                  className="h-5 w-5"
                />
              </label>
            ))}
          </section>
        </>
      ) : null}

      <section className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
        <h2 className="text-xl font-bold text-[var(--color-text-ink)]">
          {t("settingsTitle")}
        </h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={handleExport}>
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{t("exportData")}</span>
          </Button>
          {user ? (
            <Button variant="danger" onClick={handleDeleteAccount}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{t("deleteAccount")}</span>
            </Button>
          ) : null}
        </div>
      </section>
    </div>
  );
}
