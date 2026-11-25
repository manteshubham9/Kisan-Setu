"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { z } from "zod";
import { getApiClient, ApiClientError } from "@/lib/api";
import { getPublicApiMode } from "@/lib/public-config";
import { useAppStore } from "@/lib/store/app-store";
import { Button } from "../ui/Button";

const PhoneSchema = z.object({
  phone: z.string().regex(/^[6-9][0-9]{9}$/, "Enter a valid 10-digit Indian mobile number"),
});

const OtpSchema = z.object({
  otp: z.string().regex(/^[0-9]{6}$/, "Enter the 6-digit OTP"),
});

export function AuthOtpPanel({ onAuthenticated }: { onAuthenticated?: () => void }) {
  const t = useTranslations("auth");
  const user = useAppStore((s) => s.user);
  const setUser = useAppStore((s) => s.setUser);

  const [requestId, setRequestId] = useState<string | null>(null);
  const [phoneUsed, setPhoneUsed] = useState("");
  const [maskedPhone, setMaskedPhone] = useState("");
  const [serverError, setServerError] = useState<string | null>(null);
  const [mockOtpHint, setMockOtpHint] = useState<string | null>(null);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_API_MODE !== "http" && getPublicApiMode() === "mock") {
      void import("@/lib/api/mock-hints").then((m) => setMockOtpHint(m.getMockOtpHint()));
    }
  }, []);

  const phoneForm = useForm<z.infer<typeof PhoneSchema>>({
    resolver: zodResolver(PhoneSchema),
    defaultValues: { phone: "" },
  });

  const otpForm = useForm<z.infer<typeof OtpSchema>>({
    resolver: zodResolver(OtpSchema),
    defaultValues: { otp: "" },
  });

  const handleRequestOtp = phoneForm.handleSubmit(async ({ phone }) => {
    setServerError(null);
    try {
      const api = await getApiClient();
      const res = await api.requestOtp({ phone });
      setRequestId(res.requestId);
      setPhoneUsed(phone);
      setMaskedPhone(res.maskedPhone);
    } catch (err) {
      setServerError(err instanceof ApiClientError ? err.message : "Could not request OTP");
    }
  });

  const handleVerifyOtp = otpForm.handleSubmit(async ({ otp }) => {
    if (!requestId) return;
    setServerError(null);
    try {
      const api = await getApiClient();
      const session = await api.verifyOtp({ requestId, phone: phoneUsed, otp });
      setUser(session.user);
      setRequestId(null);
      onAuthenticated?.();
    } catch (err) {
      setServerError(err instanceof ApiClientError ? err.message : "OTP verification failed");
    }
  });

  const handleRefresh = async () => {
    const api = await getApiClient();
    const session = await api.refreshSession();
    setUser(session.user);
  };

  const handleLogout = async () => {
    const api = await getApiClient();
    await api.logout();
    setUser(null);
  };

  if (user) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-4">
        <div>
          <p className="text-sm font-semibold text-[var(--color-text-ink)]">
            Signed in as {user.maskedPhone}
          </p>
          <p className="text-xs text-[var(--color-text-muted)]">
            Sync enabled across devices when online. Helper vault clears on sign-out.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={handleRefresh}>
            Refresh session
          </Button>
          <Button variant="ghost" onClick={handleLogout}>
            {t("logout")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <section className="space-y-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-5 shadow-[var(--shadow-card)]">
      <div>
        <h2 className="text-xl font-bold text-[var(--color-text-ink)]">{t("title")}</h2>
        <p className="text-sm text-[var(--color-text-muted)]">{t("subtitle")}</p>
      </div>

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
            OTP requested for {maskedPhone}. {mockOtpHint ?? ""}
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
        </form>
      )}
    </section>
  );
}
