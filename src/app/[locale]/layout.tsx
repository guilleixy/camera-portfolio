import type { Metadata, Viewport } from "next";
import "../globals.css";
import { DotGothic16 } from "next/font/google";
import localFont from "next/font/local";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { preconnect } from "react-dom";
import { routing } from "@/i18n/routing";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import CookieBanner from "@/components/Three/CookieBanner";
import { SITE_URL, localizedAlternates } from "@/lib/site";

const clashDisplayFont = localFont({
  src: [
    {
      path: "../../../public/fonts/clash_display/ClashDisplay-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../../public/fonts/clash_display/ClashDisplay-Medium.woff2",
      weight: "700",
      style: "bold",
    },
  ],
  variable: "--font-clash-display",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

// Dot-matrix font for the camera LCD, close to the menus of 2000s compact cameras
const lcdFont = DotGothic16({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-lcd",
  display: "swap",
});

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export async function generateMetadata({
  params,
}: Omit<Props, "children">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: t("title"),
      template: `%s | ${t("siteName")}`,
    },
    description: t("description"),
    applicationName: t("siteName"),
    authors: [{ name: "Guillermo Bernal", url: SITE_URL }],
    creator: "Guillermo Bernal",
    alternates: localizedAlternates(locale, "/"),
    openGraph: {
      title: t("title"),
      description: t("description"),
      siteName: t("siteName"),
      url: localizedAlternates(locale, "/").canonical,
      images: [
        {
          url: "/images/og-image.jpg",
          width: 1200,
          height: 630,
          alt: t("ogImageAlt"),
        },
      ],
      locale: locale === "es" ? "es_ES" : "en_US",
      alternateLocale: locale === "es" ? "en_US" : "es_ES",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
      images: ["/images/og-image.jpg"],
    },
  };
}

export default async function RootLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);

  const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST;
  if (posthogHost) {
    preconnect(posthogHost);
    // PostHog serves its lazy-loaded scripts from "<region>-assets.i.posthog.com"
    preconnect(posthogHost.replace(/^https:\/\/(\w+)\.i\./, "https://$1-assets.i."));
  }

  return (
    <html lang={locale}>
      <body className={`${clashDisplayFont.variable} ${lcdFont.variable}`}>
        <NextIntlClientProvider>
          {children}
          <CookieBanner />
          <Analytics />
          <SpeedInsights />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
