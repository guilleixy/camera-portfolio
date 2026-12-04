import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import styles from "./contact.module.css";
import ContactLink from "./ContactLink";
import { Link } from "@/i18n/navigation";
import { localizedAlternates } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    title: t("contactTitle"),
    description: t("contactDescription"),
    alternates: localizedAlternates(locale, "/contact"),
  };
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Contact />;
}

function Contact() {
  const t = useTranslations("General");

  return (
    <section className={styles.root}>
      <ul>
        <li>
          <div>e-mail:</div>
          <ContactLink channel="email" href="mailto:guillermobernallou@gmail.com">
            guillermobernallou@gmail.com
          </ContactLink>
        </li>
        <li>
          <div>linkedin:</div>
          <ContactLink
            channel="linkedin"
            href="https://linkedin.com/in/guillermo-bernal-lou/"
          >
            linkedin.com/in/guillermo-bernal-lou/
          </ContactLink>
        </li>
        <li>
          <div>github:</div>
          <ContactLink channel="github" href="https://github.com/guilleixy">
            github.com/guilleixy
          </ContactLink>
        </li>
      </ul>
      <Link href="/">{t("backButton")}</Link>
    </section>
  );
}
