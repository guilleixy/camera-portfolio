import { getTranslations, setRequestLocale } from "next-intl/server";
import Home from "@/components/Home/Home";
import { SITE_URL, localizedUrl } from "@/lib/site";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Metadata" });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Guillermo Bernal",
    url: SITE_URL,
    image: `${SITE_URL}/images/og-image.jpg`,
    jobTitle: locale === "es" ? "Desarrollador" : "Developer",
    description: t("description"),
    address: {
      "@type": "PostalAddress",
      addressLocality: "Zaragoza",
      addressCountry: "ES",
    },
    sameAs: [
      "https://github.com/guilleixy",
      "https://linkedin.com/in/guillermo-bernal-lou/",
    ],
    mainEntityOfPage: localizedUrl(locale, "/"),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Home />
    </>
  );
}
