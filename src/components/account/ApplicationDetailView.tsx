"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { getApiClient, type ApplicationStage, type TrackedApplication } from "@/lib/api";
import { pickLocalized } from "@/lib/format";
import { useAppStore } from "@/lib/store/app-store";
import { TrustBadge } from "../trust/TrustBadge";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { EmptyState } from "../ui/RouteStates";

const STAGES: ApplicationStage[] = [
  "SAVED",
  "PREPARING",
  "APPLIED",
  "UNDER_PROCESS",
  "APPROVED",
  "REJECTED",
  "PAID",
  "WITHDRAWN",
];

const REJECTION_GUIDES = [
  {
    reason: "Land record (7/12 or Khatauni) mismatch",
    fix: "Verify survey number and name spelling match your bank account; upload a clear full-page revenue extract.",
  },
  {
    reason: "Bank DBT / NPCI seeding inactive",
    fix: "Visit your bank branch and request NPCI Aadhaar mapper verification for DBT credits.",
  },
  {
    reason: "Equipment purchased before pre-sanction",
    fix: "Contact your Taluka / Block Agriculture Officer for appeal rules or apply in the next seasonal batch.",
  },
];

export function ApplicationDetailView({ applicationId }: { applicationId: string }) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("me");
  const tc = useTranslations("common");

  const guestApps = useAppStore((s) => s.applications);
  const upsertApplication = useAppStore((s) => s.upsertApplication);
  const user = useAppStore((s) => s.user);

  const localMatch = guestApps.find((a) => a.id === applicationId);
  const [app, setApp] = useState<TrackedApplication | null>(localMatch ?? null);
  const [noteInput, setNoteInput] = useState("");
  const [refInput, setRefInput] = useState(localMatch?.referenceNo ?? "");
  const [nextStage, setNextStage] = useState<ApplicationStage>(
    localMatch?.stage ?? "UNDER_PROCESS",
  );
  const [rejectionReason, setRejectionReason] = useState(localMatch?.rejectionReason ?? "");
  const [uploadState, setUploadState] = useState<
    "IDLE" | "REQUESTING_URL" | "UPLOADING" | "CONFIRMING" | "CONFIRMED" | "ERROR"
  >("IDLE");
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [uploadedMockUrl, setUploadedMockUrl] = useState<string | null>(null);

  useEffect(() => {
    if (localMatch || !user) return;
    let active = true;
    void getApiClient().then(async (api) => {
      try {
        const fetched = await api.getApplicationById(applicationId);
        if (!active) return;
        setApp(fetched);
        setRefInput(fetched.referenceNo ?? "");
        setNextStage(fetched.stage);
      } catch {
        if (active) setApp(null);
      }
    });
    return () => {
      active = false;
    };
  }, [applicationId, localMatch, user]);

  if (!app) {
    return (
      <EmptyState
        title="Tracked application not found"
        action={
          <Link
            href="/me"
            className="inline-flex min-h-12 items-center rounded-[var(--radius-input)] bg-[var(--color-primary)] px-5 py-2.5 font-semibold text-[var(--color-on-primary)]"
          >
            Back to My Applications
          </Link>
        }
      />
    );
  }

  const updateStageOrNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();
    const updated: TrackedApplication = {
      ...app,
      stage: nextStage,
      referenceNo: refInput.trim() || undefined,
      rejectionReason: nextStage === "REJECTED" ? rejectionReason : app.rejectionReason,
      notes: noteInput.trim() || app.notes,
      updatedAt: now,
      events: [
        ...app.events,
        {
          id: "ev-" + Date.now().toString(36),
          fromStage: app.stage,
          toStage: nextStage,
          note: noteInput.trim() || `Updated status to ${nextStage}`,
          createdAt: now,
        },
      ],
    };

    if (user && !app.id.startsWith("app-local-")) {
      const api = await getApiClient();
      const saved = await api.patchApplication(app.id, {
        stage: nextStage,
        referenceNo: refInput.trim() || undefined,
        notes: noteInput.trim() || undefined,
        rejectionReason: nextStage === "REJECTED" ? rejectionReason : undefined,
      });
      setApp(saved);
      upsertApplication(saved);
    } else {
      setApp(updated);
      upsertApplication(updated);
    }
    setNoteInput("");
  };

  const handlePhotoProof = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ALLOWED_MIMES = new Set([
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "application/pdf",
    ]);
    const MAX_BYTES = 5 * 1024 * 1024;
    const lowerName = file.name.toLowerCase();
    const resolvedMime =
      file.type && ALLOWED_MIMES.has(file.type)
        ? (file.type as "image/jpeg" | "image/png" | "image/webp" | "image/gif" | "application/pdf")
        : lowerName.endsWith(".pdf")
          ? "application/pdf"
          : null;

    if (!resolvedMime) {
      setUploadState("ERROR");
      setUploadMessage("Only image files (JPG, PNG, WebP, GIF) and PDFs are allowed.");
      setUploadedMockUrl(null);
      return;
    }
    if (file.size <= 0 || file.size >= MAX_BYTES) {
      setUploadState("ERROR");
      setUploadMessage("Attachment must be smaller than 5 MB.");
      setUploadedMockUrl(null);
      return;
    }

    try {
      setUploadState("REQUESTING_URL");
      setUploadMessage("Requesting signed upload URL...");
      setUploadedMockUrl(null);
      const api = await getApiClient();
      const signed = await api.requestAttachmentUpload(app.id, {
        fileName: file.name,
        mimeType: resolvedMime,
        sizeBytes: file.size,
      });

      setUploadState("UPLOADING");
      setUploadMessage(`Uploading proof to signed URL (${signed.uploadUrl})...`);
      const etag = await api.uploadToSignedUrl(signed, file);

      setUploadState("CONFIRMING");
      setUploadMessage("Confirming uploaded attachment...");
      const confirmed = await api.confirmAttachmentUpload(app.id, signed.attachmentId, {
        fileName: file.name,
        mimeType: resolvedMime,
        sizeBytes: file.size,
        etag,
      });

      const resolvedUrl = confirmed.mockUrl ?? signed.uploadUrl;
      setUploadState("CONFIRMED");
      setUploadedMockUrl(resolvedUrl);
      setUploadMessage(`Confirmed (${confirmed.attachmentId}) at ${confirmed.confirmedAt}`);

      const updated: TrackedApplication = {
        ...app,
        proofPhotoNames: Array.from(new Set([...(app.proofPhotoNames ?? []), file.name])),
        updatedAt: new Date().toISOString(),
      };
      setApp(updated);
      upsertApplication(updated);
    } catch (err) {
      setUploadState("ERROR");
      setUploadMessage(
        err instanceof Error ? err.message : "Failed to upload proof attachment.",
      );
      setUploadedMockUrl(null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/me" className="inline-block font-semibold text-[var(--color-primary)] underline">
        ← Back to My Applications
      </Link>

      <header className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center gap-2">
          <Chip variant="accent">{t(`stages.${app.stage}`)}</Chip>
          <TrustBadge trust={app.trust} showDate={false} />
        </div>
        <h1 className="text-2xl font-bold text-[var(--color-text-ink)]">
          {pickLocalized(app.schemeTitle, locale).value}
        </h1>
        <p className="text-sm text-[var(--color-text-muted)]">
          {tc("selfReportedLabel")} · Reference: {app.referenceNo ?? "Not entered"} · Applied on:{" "}
          {app.appliedOn ?? "Not recorded"}
        </p>
      </header>

      <form
        onSubmit={updateStageOrNote}
        className="space-y-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5"
      >
        <h2 className="text-lg font-bold text-[var(--color-text-ink)]">
          Update my self-reported stage
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm font-semibold">
            <span>Current stage</span>
            <select
              value={nextStage}
              onChange={(e) => setNextStage(e.target.value as ApplicationStage)}
              className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
            >
              {STAGES.map((st) => (
                <option key={st} value={st}>
                  {t(`stages.${st}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm font-semibold">
            <span>Reference number</span>
            <input
              type="text"
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
              className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
            />
          </label>
        </div>

        {nextStage === "REJECTED" ? (
          <label className="block space-y-1 text-sm font-semibold">
            <span>Rejection reason (to see fix steps)</span>
            <input
              type="text"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. 7/12 name mismatch or DBT unseeded"
              className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
            />
          </label>
        ) : null}

        <label className="block space-y-1 text-sm font-semibold">
          <span>Add progress note</span>
          <input
            type="text"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="e.g. Verified at Taluka office"
            className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
          />
        </label>

        <label className="block space-y-1 text-sm font-semibold">
          <span>{t("proofUploadLabel")}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,.pdf"
            onChange={handlePhotoProof}
            className="block w-full text-sm"
          />
          <span className="block text-xs font-normal text-[var(--color-text-muted)]">
            Allowed: JPG, PNG, WebP, GIF, or PDF under 5 MB.
          </span>
        </label>

        {(app.proofPhotoNames?.length ?? 0) > 0 ? (
          <p className="text-xs text-[var(--color-text-muted)]">
            Attached proof refs: {app.proofPhotoNames?.join(", ")}
          </p>
        ) : null}
        {uploadState !== "IDLE" && uploadMessage ? (
          <div
            role={uploadState === "ERROR" ? "alert" : "status"}
            className={`rounded p-2.5 text-xs font-medium ${
              uploadState === "ERROR"
                ? "bg-[var(--color-surface-sand)] text-[var(--color-warm)]"
                : "bg-[var(--color-trust-verified-bg)] text-[var(--color-trust-verified-text)]"
            }`}
          >
            <p>
              Upload state ({uploadState}): {uploadMessage}
            </p>
            {uploadedMockUrl ? <p className="mt-1 break-all">URL: {uploadedMockUrl}</p> : null}
          </div>
        ) : null}

        <Button type="submit" variant="primary">
          Save progress update
        </Button>
      </form>

      <section className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
        <h2 className="text-lg font-bold text-[var(--color-text-ink)]">Next-step guidance</h2>
        <p className="text-sm text-[var(--color-text-muted)]">
          If your application stays at Under process for over 45 days, check your official portal
          status with your reference number or file an enquiry via{" "}
          <Link href="/help" className="font-semibold text-[var(--color-primary)] underline">
            Help & Grievances
          </Link>
          .
        </p>
      </section>

      <section className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
        <h2 className="text-lg font-bold text-[var(--color-text-ink)]">
          {t("rejectionHelperTitle")}
        </h2>
        <ul className="space-y-2 text-sm">
          {REJECTION_GUIDES.map((g) => (
            <li key={g.reason} className="rounded bg-[var(--color-surface-sand)] p-3">
              <p className="font-bold text-[var(--color-warm)]">{g.reason}</p>
              <p className="mt-0.5 text-[var(--color-text-ink)]">{g.fix}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5">
        <h2 className="text-lg font-bold text-[var(--color-text-ink)]">Timeline</h2>
        <ol className="space-y-2 text-sm">
          {app.events.map((ev) => (
            <li key={ev.id} className="rounded bg-[var(--color-surface-sand)] p-3">
              <p className="font-bold">
                {ev.fromStage} → {ev.toStage}
              </p>
              <p>{ev.note}</p>
              <p className="text-xs text-[var(--color-text-muted)]">
                {new Date(ev.createdAt).toLocaleString("en-IN")}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
