import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import styles from "./contact.module.css";
import ContactLink from "./ContactLink";
import { Link } from "@/i18n/navigation";
import {
  BLOG_URL,
  GITHUB_URL,
  LINKEDIN_URL,
  localizedAlternates,
} from "@/lib/site";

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
  const tMeta = useTranslations("Metadata");

  return (
    <section className={styles.root}>
      <h1 className="sr-only">
        {tMeta("contactTitle")} · Guillermo Bernal
      </h1>
      <ul>
        <li>
          <div>e-mail:</div>
          <ContactLink href="mailto:guillermobernallou@gmail.com">
            guillermobernallou@gmail.com
          </ContactLink>
        </li>
        <li>
          <div>linkedin:</div>
          <ContactLink href={LINKEDIN_URL} rel="me">
            linkedin.com/in/guillermo-bernal-lou/
          </ContactLink>
        </li>
        <li>
          <div>github:</div>
          <ContactLink href={GITHUB_URL} rel="me">
            github.com/guilleixy
          </ContactLink>
        </li>
        <li>
          <div>blog:</div>
          <ContactLink href={BLOG_URL} rel="me">
            blog.guille.be
          </ContactLink>
        </li>
      </ul>
      <Link href="/">{t("backButton")}</Link>
    </section>
  );
}
