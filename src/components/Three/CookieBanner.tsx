"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import styles from "./CookieBanner.module.css";

const DISMISSED_KEY = "cookie-notice-dismissed";

export default function CookieBanner() {
  const t = useTranslations("CookieBanner");
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(window.localStorage.getItem(DISMISSED_KEY) !== "true");
  }, []);

  const dismiss = () => {
    window.localStorage.setItem(DISMISSED_KEY, "true");
    setIsVisible(false);
  };

  if (!isVisible) {
    return null;
  }

  return (
    <aside className={styles.banner} aria-label={t("title")}>
      <p className={styles.message}>{t("message")}</p>
      <button className={styles.dismiss} onClick={dismiss}>
        {t("dismiss")}
      </button>
    </aside>
  );
}
