import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { LOCALE_LABELS, type AppLocale } from "@/i18n/config";
import { loadLocaleFontClass } from "@/lib/fonts";
import { AppProviders } from "@/components/providers/AppProviders";
import { SiteShell } from "@/components/layout/SiteShell";
import { env } from "@/lib/env";
import "./globals.css";

export const metadata: Metadata = {
  title: "KisanSetu — Farmer's Bridge to Verified Schemes",
  description:
    "Guided companion helping Indian farmers discover schemes, check preliminary eligibility, estimate benefits, prepare documents, and track applications.",
  manifest: "/manifest.webmanifest",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = (await getLocale()) as AppLocale;
  const mock = env.NEXT_PUBLIC_API_MODE === "mock";
  const fontClass = await loadLocaleFontClass(locale);
  const dir = LOCALE_LABELS[locale].dir;

  return (
    <html lang={locale} dir={dir} className={fontClass} data-scroll-behavior="smooth">
      <body>
        <AppProviders isMock={mock}>
          <SiteShell>{children}</SiteShell>
        </AppProviders>
      </body>
    </html>
  );
}
