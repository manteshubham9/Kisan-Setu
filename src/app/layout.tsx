import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { AppProviders } from "@/components/providers/AppProviders";
import { SiteShell } from "@/components/layout/SiteShell";
import { isMockMode } from "@/lib/env";
import "./globals.css";

export const metadata: Metadata = {
  title: "KisanSetu — Farmer's Bridge to Verified Schemes",
  description:
    "Guided companion helping Indian farmers discover, understand, check preliminary eligibility, estimate benefits, prepare documents, and track official applications.",
  manifest: "/manifest.webmanifest",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();
  const mock = isMockMode();

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AppProviders isMock={mock}>
            <SiteShell>{children}</SiteShell>
          </AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
