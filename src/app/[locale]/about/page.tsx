import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import styles from "./about.module.css";
import LocaleSwitcher from "@/components/Locale/LocaleSwitcher";
import { Link } from "@/i18n/navigation";
import { BLOG_URL, localizedAlternates } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    title: t("aboutTitle"),
    description: t("aboutDescription"),
    alternates: localizedAlternates(locale, "/about"),
  };
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <About />;
}

function About() {
  const tGeneral = useTranslations("General");
  const tAbout = useTranslations("About");
  const tSummary = useTranslations("Summary");

  return (
    <section className={styles.root}>
      <h1 className="sr-only">{tSummary("heading")}</h1>
      <article>
        {tAbout("textHTML")
          .split("\n\n")
          .map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
      </article>
      <a href={BLOG_URL} rel="me">
        blog.guille.be
      </a>
      <Link href="/">{tGeneral("backButton")}</Link>
      <div className={styles.lang}>
        <LocaleSwitcher />
      </div>
    </section>
  );
}
