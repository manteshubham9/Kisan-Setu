"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSpeechRecognitionLang, normalizeLocale, type AppLocale } from "@/i18n/config";
import { getApiClient, type SearchSuggestion } from "@/lib/api";
import { pickLocalized } from "@/lib/format";
import { Button } from "../ui/Button";
import { MicIcon, SearchIcon } from "../ui/Icons";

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

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function VoiceSearchBar({
  initialQuery = "",
  stateCode,
  locale = "en",
  placeholder = "Search by crop, irrigation, insurance, or scheme name...",
  searchLabel = "Search",
  voiceSearchLabel = "Speak to search",
  voiceListeningLabel = "Listening...",
}: {
  initialQuery?: string;
  stateCode?: string;
  locale?: AppLocale;
  placeholder?: string;
  searchLabel?: string;
  voiceSearchLabel?: string;
  voiceListeningLabel?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [listening, setListening] = useState(false);
  const speechSupported = useSyncExternalStore(
    () => () => {},
    () => getSpeechRecognitionCtor() !== null,
    () => false,
  );
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const client = await getApiClient();
        const res = await client.suggestSearch(trimmed, stateCode);
        if (active) setSuggestions(res);
      } catch {
        if (active) setSuggestions([]);
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, stateCode]);

  const startVoice = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    const recognition = new Ctor();
    recognition.lang = getSpeechRecognitionLang(normalizeLocale(locale));
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    setListening(true);
    recognition.onresult = (event) => {
      const spoken = event.results[0]?.[0]?.transcript ?? "";
      setQuery(spoken);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (stateCode && stateCode !== "ALL") params.set("state", stateCode);
    router.push(`/schemes${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <div className="relative w-full">
      <form onSubmit={onSubmit} className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon
            className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--color-text-muted)]"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              const val = e.target.value;
              setQuery(val);
              if (val.trim().length < 2) setSuggestions([]);
            }}
            placeholder={placeholder}
            aria-label={placeholder}
            className="min-h-12 w-full rounded-[var(--radius-input)] border-2 border-[var(--color-border)] bg-[var(--color-surface-white)] py-2.5 pl-11 pr-12 text-base text-[var(--color-text-ink)]"
          />
          {speechSupported ? (
            <button
              type="button"
              onClick={startVoice}
              aria-label={listening ? voiceListeningLabel : voiceSearchLabel}
              className="absolute right-1.5 top-1/2 inline-flex min-h-10 min-w-10 -translate-y-1/2 items-center justify-center rounded-md text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]"
            >
              <MicIcon className="h-5 w-5" />
            </button>
          ) : null}
        </div>
        <Button type="submit" variant="primary" size="lg">
          {searchLabel}
        </Button>
      </form>

      {suggestions.length > 0 ? (
        <ul
          role="listbox"
          className="mt-1.5 divide-y divide-[var(--color-border)] rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface-white)] shadow-[var(--shadow-card)]"
        >
          {suggestions.map((sug) => (
            <li key={sug.slug}>
              <Link
                href={`/schemes/${sug.slug}`}
                className="flex min-h-12 items-center justify-between px-4 py-2 text-base font-medium text-[var(--color-text-ink)] hover:bg-[var(--color-surface-subtle)]"
              >
                <span>{pickLocalized(sug.title, locale).value}</span>
                <span className="text-xs font-semibold text-[var(--color-primary)]">
                  {sug.level === "CENTRAL"
                    ? "All India"
                    : sug.level === "DISTRICT"
                      ? "District"
                      : "State"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
