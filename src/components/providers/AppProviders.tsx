"use client";

import { useEffect, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAppStore } from "@/lib/store/app-store";

export function AppProviders({
  children,
  isMock,
}: {
  children: ReactNode;
  isMock: boolean;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
          },
        },
      }),
  );

  const outdoorTheme = useAppStore((s) => s.outdoorTheme);

  useEffect(() => {
    if (outdoorTheme) {
      document.documentElement.dataset.theme = "outdoor";
    } else {
      delete document.documentElement.dataset.theme;
    }
  }, [outdoorTheme]);

  useEffect(() => {
    if (isMock && process.env.NEXT_PUBLIC_API_MODE !== "http") {
      void import("@/lib/api/mock-client").then((m) => m.ensureMswReady());
    } else if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      process.env.NODE_ENV === "production"
    ) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // SW registration is progressive enhancement
      });
    }
  }, [isMock]);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
