"use client";

import { useTranslations } from "next-intl";
import styles from "./contact.module.css";
import posthog from "posthog-js";

export default function ContactPage() {
  const t = useTranslations("General");
  const handleContactSelection = (contactChannel: string) => {
    posthog.capture("contact_channel_selected", { contact_channel: contactChannel });
  };

  return (
    <section className={styles.root}>
      <ul>
        <li>
          <div>e-mail:</div>
          <a
            href="mailto:guillermobernallou@gmail.com"
            onClick={() => handleContactSelection("email")}
          >
            guillermobernallou@gmail.com
          </a>
        </li>
        <li>
          <div>linkedin:</div>
          <a
            href="https://linkedin.com/in/guillermo-bernal-lou/"
            target="_blank"
            onClick={() => handleContactSelection("linkedin")}
          >
            linkedin.com/in/guillermo-bernal-lou/
          </a>
        </li>
        <li>
          <div>github:</div>
          <a
            href="https://github.com/guilleixy"
            target="_blank"
            onClick={() => handleContactSelection("github")}
          >
            github.com/guilleixy
          </a>
        </li>
      </ul>
      <a href="/">{t("backButton")}</a>
    </section>
  );
}
