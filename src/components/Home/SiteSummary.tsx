import { getTranslations } from "next-intl/server";
import { BLOG_URL, GITHUB_URL, LINKEDIN_URL } from "@/lib/site";
import { Link } from "@/i18n/navigation";

/**
 * Text version of what the 3D camera shows. The camera is a client-only
 * canvas, so without this the home page's HTML has almost no words in it for
 * search engines, AI crawlers or screen readers. It is visually hidden, not
 * removed, and says the same as the slides.
 */
export default async function SiteSummary() {
  const t = await getTranslations("Summary");
  const projects = ["plotadvisor", "metroboard", "notjustwater"] as const;

  return (
    <main className="sr-only">
      <h2>{t("heading")}</h2>
      <p>{t("intro")}</p>

      <section>
        <h3>{t("aboutHeading")}</h3>
        <p>{t("about")}</p>
      </section>

      <section>
        <h3>{t("stackHeading")}</h3>
        <p>{t("stack")}</p>
      </section>

      <section>
        <h3>{t("projectsHeading")}</h3>
        <ul>
          {projects.map((p) => (
            <li key={p}>
              <h4>{t(`projects.${p}.name`)}</h4>
              <p>{t(`projects.${p}.text`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3>{t("designHeading")}</h3>
        <p>{t("design")}</p>
      </section>

      <section>
        <h3>{t("photoHeading")}</h3>
        <p>{t("photo")}</p>
      </section>

      <nav aria-label={t("linksLabel")}>
        <ul>
          <li>
            <Link href="/about">{t("linkAbout")}</Link>
          </li>
          <li>
            <Link href="/contact">{t("linkContact")}</Link>
          </li>
          <li>
            <a href={BLOG_URL} rel="me">
              {t("linkBlog")}
            </a>
          </li>
          <li>
            <a href={GITHUB_URL} rel="me">
              GitHub
            </a>
          </li>
          <li>
            <a href={LINKEDIN_URL} rel="me">
              LinkedIn
            </a>
          </li>
        </ul>
      </nav>
    </main>
  );
}
