"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { z } from "zod";
import { ApiClientError, getApiClient } from "@/lib/api";
import {
  migrateGuestSavedItemsToAccount,
  performFullSignOut,
  setAuthedCookie,
} from "@/lib/auth/session-actions";
import { getPublicApiMode } from "@/lib/public-config";
import { useAppStore } from "@/lib/store/app-store";
import { Button } from "../ui/Button";

const PhoneSchema = z.object({
  phone: z.string().regex(/^[6-9][0-9]{9}$/, "Enter a valid 10-digit Indian mobile number"),
});

const OtpSchema = z.object({
  otp: z.string().regex(/^[0-9]{6}$/, "Enter the 6-digit verification code"),
});

export function AuthOtpPanel({
  onAuthenticated,
  redirectTo,
}: {
  onAuthenticated?: () => void;
  redirectTo?: string;
}) {
  const t = useTranslations("auth");
  const user = useAppStore((s) => s.user);
  const setUser = useAppStore((s) => s.setUser);
  const sessionNotice = useAppStore((s) => s.sessionNotice);
  const setSessionNotice = useAppStore((s) => s.setSessionNotice);

  const [requestId, setRequestId] = useState<string | null>(null);
  const [phoneUsed, setPhoneUsed] = useState("");
  const [maskedPhone, setMaskedPhone] = useState("");
  const [resendSeconds, setResendSeconds] = useState(0);
  const [serverError, setServerError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [sampleHint, setSampleHint] = useState<string | null>(null);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_API_MODE !== "http" && getPublicApiMode() === "mock") {
      void import("@/lib/api/mock-hints").then((m) => setSampleHint(m.getMockOtpHint()));
    }
  }, []);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = setTimeout(() => setResendSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(timer);
  }, [resendSeconds]);

  const phoneForm = useForm<z.infer<typeof PhoneSchema>>({
    resolver: zodResolver(PhoneSchema),
    defaultValues: { phone: "" },
  });

  const otpForm = useForm<z.infer<typeof OtpSchema>>({
    resolver: zodResolver(OtpSchema),
    defaultValues: { otp: "" },
  });

  const sendOtpCode = async (phone: string) => {
    setServerError(null);
    setStatusMessage(null);
    try {
      const api = await getApiClient();
      const res = await api.requestOtp({ phone });
      setRequestId(res.requestId);
      setPhoneUsed(phone);
      setMaskedPhone(res.maskedPhone);
      setResendSeconds(res.resendAfterSec ?? 30);
    } catch (err) {
      if (err instanceof ApiClientError && err.problem.status === 429) {
        setServerError(t("rateLimitNotice"));
      } else {
        setServerError(err instanceof ApiClientError ? err.message : "Could not send code");
      }
    }
  };

  const handleRequestOtp = phoneForm.handleSubmit(async ({ phone }) => {
    await sendOtpCode(phone);
  });

  const handleVerifyOtp = otpForm.handleSubmit(async ({ otp }) => {
    if (!requestId) return;
    setServerError(null);
    try {
      const api = await getApiClient();
      const session = await api.verifyOtp({ requestId, phone: phoneUsed, otp });
      setUser(session.user, session.expiresInSec);
      setAuthedCookie(true);
      setSessionNotice(null);
      setRequestId(null);

      const migrated = await migrateGuestSavedItemsToAccount();
      if (migrated > 0) {
        setStatusMessage(t("migratedNotice"));
      }

      onAuthenticated?.();
      if (redirectTo) {
        window.location.assign(redirectTo);
      }
    } catch (err) {
      if (err instanceof ApiClientError && err.problem.status === 429) {
        setServerError(t("rateLimitNotice"));
      } else {
        setServerError(err instanceof ApiClientError ? err.message : "Verification failed");
      }
    }
  });

  const handleRefresh = async () => {
    setServerError(null);
    try {
      const api = await getApiClient();
      const session = await api.refreshSession();
      setUser(session.user, session.expiresInSec);
      setAuthedCookie(true);
      setStatusMessage("Session renewed.");
    } catch {
      setSessionNotice("expired");
      await performFullSignOut();
      // Full navigation ensures proxy middleware sees cleared auth cookie cleanly
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/signin?next=/me");
    }
  };

  const handleLogout = async () => {
    await performFullSignOut();
    // Full navigation clears client Router Cache for protected /me and /helper routes
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
  };

  if (user) {
    return (
      <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-base font-bold text-[var(--color-text-ink)]">
              Signed in as {user.maskedPhone}
            </p>
            <p className="text-xs text-[var(--color-text-muted)]">
              Your saved schemes and applications sync when online. Temporary helper records are
              wiped when you sign out.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {redirectTo ? (
              <Link
                href={redirectTo}
                className="inline-flex min-h-11 items-center rounded-[var(--radius-input)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)]"
              >
                Continue to My Space
              </Link>
            ) : null}
            <Button variant="secondary" onClick={handleRefresh}>
              Keep signed in
            </Button>
            <Button variant="ghost" onClick={handleLogout}>
              {t("logout")}
            </Button>
          </div>
        </div>
        {statusMessage ? (
          <p role="status" className="text-xs font-semibold text-[var(--color-trust-verified-text)]">
            {statusMessage}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <section className="space-y-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)] sm:p-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text-ink)]">{t("signInPageTitle")}</h1>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">{t("subtitle")}</p>
      </div>

      {sessionNotice === "expired" ? (
        <p
          role="alert"
          className="rounded-[var(--radius-input)] border border-[var(--color-stale-border)] bg-[var(--color-stale-bg)] p-3 text-sm font-semibold text-[var(--color-stale-text)]"
        >
          {t("sessionExpired")}
        </p>
      ) : null}

      <p className="rounded bg-[var(--color-surface-sand)] p-3 text-xs font-medium text-[var(--color-text-ink)]">
        {t("noSensitiveNote")}
      </p>

      {serverError ? (
        <p role="alert" className="text-sm font-semibold text-[var(--color-warm)]">
          {serverError}
        </p>
      ) : null}

      {!requestId ? (
        <form onSubmit={handleRequestOtp} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1 space-y-1 text-sm font-semibold">
            <span>{t("phoneLabel")}</span>
            <input
              type="tel"
              inputMode="numeric"
              placeholder="9876543210"
              {...phoneForm.register("phone")}
              className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
            />
            {phoneForm.formState.errors.phone ? (
              <span className="block text-xs text-[var(--color-warm)]">
                {phoneForm.formState.errors.phone.message}
              </span>
            ) : null}
          </label>
          <Button type="submit" variant="primary" disabled={phoneForm.formState.isSubmitting}>
            {t("requestOtp")}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-3">
          <p className="text-sm text-[var(--color-text-muted)]">
            Code sent to {maskedPhone}. {sampleHint ?? ""}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="flex-1 space-y-1 text-sm font-semibold">
              <span>{t("otpLabel")}</span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="6-digit code"
                {...otpForm.register("otp")}
                className="min-h-12 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] px-3"
              />
              {otpForm.formState.errors.otp ? (
                <span className="block text-xs text-[var(--color-warm)]">
                  {otpForm.formState.errors.otp.message}
                </span>
              ) : null}
            </label>
            <Button type="submit" variant="primary" disabled={otpForm.formState.isSubmitting}>
              {t("verifyOtp")}
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1 text-sm">
            {resendSeconds > 0 ? (
              <span className="text-[var(--color-text-muted)]">
                {t("resendIn", { seconds: resendSeconds })}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => void sendOtpCode(phoneUsed)}
                className="font-semibold text-[var(--color-primary)] underline"
              >
                {t("resendNow")}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setRequestId(null);
                setServerError(null);
              }}
              className="text-[var(--color-text-muted)] underline"
            >
              Change number
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
