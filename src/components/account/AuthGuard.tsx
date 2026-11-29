"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AUTH_SESSION_COOKIE } from "@/i18n/config";
import { performFullSignOut, setAuthedCookie } from "@/lib/auth/session-actions";
import { useAppStore } from "@/lib/store/app-store";
import { LoadingState } from "../ui/RouteStates";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAppStore((s) => s.user);
  const authSession = useAppStore((s) => s.authSession);
  const setSessionNotice = useAppStore((s) => s.setSessionNotice);
  const [mountTime] = useState(() => Date.now());

  const hydrated = useSyncExternalStore(
    (cb) => useAppStore.persist.onFinishHydration(cb),
    () => useAppStore.persist.hasHydrated(),
    () => false,
  );

  const isExpired = Boolean(authSession && mountTime >= authSession.expiresAt);

  useEffect(() => {
    if (!hydrated) return;

    const hasCookie =
      typeof document !== "undefined" &&
      document.cookie.split(";").some((c) => c.trim().startsWith(`${AUTH_SESSION_COOKIE}=1`));

    if (authSession && Date.now() >= authSession.expiresAt) {
      setSessionNotice("expired");
      void performFullSignOut().finally(() => {
        router.replace(`/signin?next=${encodeURIComponent(pathname || "/me")}`);
      });
      return;
    }

    if (!user) {
      if (hasCookie) {
        setAuthedCookie(false);
      }
      router.replace(`/signin?next=${encodeURIComponent(pathname || "/me")}`);
    }
  }, [hydrated, user, authSession, pathname, router, setSessionNotice]);

  if (!hydrated || !user || isExpired) {
    return <LoadingState />;
  }

  return <>{children}</>;
}
