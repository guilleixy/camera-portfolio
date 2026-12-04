import { getTranslations, setRequestLocale } from "next-intl/server";
import Home from "@/components/Home/Home";
import SiteSummary from "@/components/Home/SiteSummary";
import {
  CONTENT_UPDATED,
  PERSON_ID,
  WEBSITE_ID,
  localizedUrl,
} from "@/lib/site";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Metadata" });

  const url = localizedUrl(locale, "/");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${url}#profilepage`,
    url,
    name: t("title"),
    description: t("description"),
    inLanguage: locale,
    dateModified: CONTENT_UPDATED,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: { "@id": PERSON_ID },
    about: { "@id": PERSON_ID },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Home />
      <SiteSummary />
    </>
  );
}
