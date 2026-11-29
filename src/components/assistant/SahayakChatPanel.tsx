"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { getSpeechRecognitionLang, type AppLocale } from "@/i18n/config";
import { getApiClient, type AssistantQueryResponse } from "@/lib/api";
import { getPublicApiMode } from "@/lib/public-config";
import { useAppStore } from "@/lib/store/app-store";
import { ExternalOfficialLink } from "../trust/ExternalOfficialLink";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { MicIcon, PhoneCallIcon, ShieldAlertIcon, SparklesIcon } from "../ui/Icons";

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechCtor = new () => BrowserSpeechRecognition;

function getSpeechCtor(): SpeechCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

interface ChatTurn {
  id: string;
  question: string;
  reply: AssistantQueryResponse;
  feedback?: "helpful" | "wrong";
}

export function SahayakChatPanel({ compact = false }: { compact?: boolean }) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("assistant");
  const wizardProfile = useAppStore((s) => s.wizardProfile);
  const isMock = getPublicApiMode() === "mock";

  const [input, setInput] = useState("");
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  const speechSupported = useSyncExternalStore(
    () => () => {},
    () => getSpeechCtor() !== null,
    () => false,
  );

  const askQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    setError(null);

    try {
      const api = await getApiClient();
      const reply = await api.queryAssistant({
        message: trimmed,
        language: locale,
        profileSummary: {
          stateCode: wizardProfile.stateCode,
          farmerType: wizardProfile.farmerType,
          tenure: wizardProfile.tenure,
          landRange: wizardProfile.landRange,
          hasBankAccount: wizardProfile.hasBankAccount,
          shgMember: wizardProfile.shgMember,
        },
      });
      setTurns((prev) => [
        ...prev,
        { id: "sah-" + Date.now().toString(36), question: trimmed, reply },
      ]);
      setInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach Sahayak right now.");
    } finally {
      setLoading(false);
    }
  };

  const startVoice = () => {
    const Ctor = getSpeechCtor();
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = getSpeechRecognitionLang(locale);
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    setListening(true);
    rec.onresult = (event) => {
      const spoken = event.results[0]?.[0]?.transcript ?? "";
      if (spoken) setInput(spoken);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const sendFeedback = async (turnId: string, kind: "helpful" | "wrong", answerText: string) => {
    try {
      const api = await getApiClient();
      await api.submitReport({
        kind: "ASSISTANT_FEEDBACK",
        description: `[${kind.toUpperCase()}] Sahayak reply feedback: ${answerText.slice(0, 160)}`,
      });
    } catch {
      // ignore offline feedback retry errors in UI stub
    }
    setTurns((prev) =>
      prev.map((item) => (item.id === turnId ? { ...item, feedback: kind } : item)),
    );
  };

  return (
    <div className="space-y-4">
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-[var(--radius-input)] border border-[var(--color-stale-border)] bg-[var(--color-stale-bg)] p-3 text-sm font-medium text-[var(--color-stale-text)]"
      >
        <ShieldAlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{t("aiDisclaimer")}</span>
      </div>

      {isMock ? (
        <p className="rounded-[var(--radius-input)] bg-[var(--color-surface-cream)] px-3 py-2 text-xs font-semibold text-[var(--color-text-ink)]">
          {t("sampleNotice")}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {[
          "Drip irrigation requirements",
          "Tenant farmer scheme options",
          "Documents for income support",
        ].map((samplePrompt) => (
          <button
            key={samplePrompt}
            type="button"
            onClick={() => void askQuestion(samplePrompt)}
            className="min-h-10 rounded-[var(--radius-chip)] border border-[var(--color-border)] bg-[var(--color-surface-sand)] px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]"
          >
            {samplePrompt}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void askQuestion(input);
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <label htmlFor={compact ? "sahayak-compact-input" : "sahayak-page-input"} className="sr-only">
          {t("askPlaceholder")}
        </label>
        <input
          id={compact ? "sahayak-compact-input" : "sahayak-page-input"}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t("askPlaceholder")}
          className="min-h-12 flex-1 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] px-3.5 text-base text-[var(--color-text-ink)]"
        />
        <div className="flex gap-2">
          {speechSupported ? (
            <Button
              type="button"
              variant="secondary"
              disabled={listening}
              aria-pressed={listening}
              onClick={startVoice}
            >
              <MicIcon className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only">
                {t("voicePrompt")}
              </span>
            </Button>
          ) : null}
          <Button type="submit" variant="primary" disabled={loading}>
            <SparklesIcon className="h-4 w-4" />
            <span>{loading ? "..." : t("sendBtn")}</span>
          </Button>
        </div>
      </form>

      {error ? (
        <p role="alert" className="rounded bg-[var(--color-warm-bg)] p-3 text-sm font-semibold text-[var(--color-warm)]">
          {error}
        </p>
      ) : null}

      <div className="space-y-4">
        {turns.map((turn) => (
          <article
            key={turn.id}
            className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-4 shadow-[var(--shadow-card)]"
          >
            <p className="text-sm font-bold text-[var(--color-primary)]">You: {turn.question}</p>

            <div className="flex flex-wrap items-center gap-2">
              <Chip variant={turn.reply.sourceBasis === "VERIFIED_SOURCES" ? "primary" : "accent"}>
                {turn.reply.sourceBasis === "VERIFIED_SOURCES"
                  ? t("verifiedBasis")
                  : t("generalBasis")}
              </Chip>
              {turn.reply.isSample ? <Chip variant="neutral">Sample demo reply</Chip> : null}
            </div>

            <p className="text-base leading-relaxed text-[var(--color-text-ink)]">
              {turn.reply.answer}
            </p>

            {turn.reply.refusalReason ? (
              <p className="rounded bg-[var(--color-warm-bg)] p-2.5 text-xs font-semibold text-[var(--color-warm)]">
                {turn.reply.refusalReason}
              </p>
            ) : null}

            {turn.reply.audioUri ? (
              <audio controls preload="none" src={turn.reply.audioUri} className="w-full" />
            ) : null}

            {turn.reply.citations.length > 0 ? (
              <div className="space-y-2 rounded-[var(--radius-input)] bg-[var(--color-surface-sand)] p-3">
                <p className="text-xs font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
                  Sources cited
                </p>
                <ul className="space-y-2 text-sm">
                  {turn.reply.citations.map((cit) => (
                    <li key={cit.sourceId} className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        href={`/schemes/${cit.schemeSlug}`}
                        className="font-semibold text-[var(--color-primary)] underline"
                      >
                        {cit.title}
                      </Link>
                      <ExternalOfficialLink href={cit.url}>
                        Official source
                      </ExternalOfficialLink>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {turn.reply.suggestedActions.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {turn.reply.suggestedActions.map((act) => (
                  <Link
                    key={act.href + act.label}
                    href={act.href}
                    className="inline-flex min-h-10 items-center rounded-[var(--radius-input)] border border-[var(--color-primary)] bg-[var(--color-surface-cream)] px-3 py-1.5 text-xs font-bold text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]"
                  >
                    {act.label}
                  </Link>
                ))}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                {turn.feedback ? (
                  <span className="font-semibold text-[var(--color-trust-verified-text)]">
                    {t("feedbackThanks")}
                  </span>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => void sendFeedback(turn.id, "helpful", turn.reply.answer)}
                      className="min-h-10 rounded border border-[var(--color-border)] bg-[var(--color-surface-sand)] px-3 font-semibold text-[var(--color-text-ink)] hover:bg-[var(--color-surface-subtle)]"
                    >
                      {t("helpfulBtn")}
                    </button>
                    <button
                      type="button"
                      onClick={() => void sendFeedback(turn.id, "wrong", turn.reply.answer)}
                      className="min-h-10 rounded border border-[var(--color-border)] bg-[var(--color-warm-bg)] px-3 font-semibold text-[var(--color-warm)] hover:brightness-95"
                    >
                      {t("wrongBtn")}
                    </button>
                  </>
                )}
              </div>

              <Link
                href="/help"
                className="inline-flex min-h-10 items-center gap-1 font-semibold text-[var(--color-primary)] underline"
              >
                <PhoneCallIcon className="h-3.5 w-3.5" />
                <span>{t("humanHelpCta")}</span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
