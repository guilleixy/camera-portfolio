import { useTranslations, useLocale } from "next-intl";
import LocaleSwitcher from "../Locale/LocaleSwitcher";
import styles from "./MobileContent.module.css";
import { useState, useEffect } from "react";
import posthog from "posthog-js";
import { Link } from "@/i18n/navigation";
import { RESUME_URL } from "@/lib/site";

export default function MobileContent() {
  // Set on mount only: the server-rendered time would never match the client's
  const [currentDate, setCurrentDate] = useState<Date | null>(null);
  const t = useTranslations("General");
  const locale = useLocale();
  useEffect(() => {
    setCurrentDate(new Date());
    const timer = setInterval(() => {
      setCurrentDate(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);
  const formatDate = () => {
    if (!currentDate) return null;
    const date = currentDate.toLocaleDateString(locale, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "Europe/Madrid",
    });
    return date.charAt(0).toUpperCase() + date.slice(1);
  };

  const formatTime = () => {
    return currentDate?.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: "Europe/Madrid",
    });
  };
  return (
    <div className={styles.page}>
      <h1>guillermo bernal</h1>
      <div className={styles.time}>
        <div>{t("timeIn")}</div>
        <div>{formatDate() ?? "\u00a0"}</div>
        <div>{formatTime() ?? "\u00a0"}</div>
      </div>
      <ul className={styles.links}>
        <li>
          <Link href="/about">{t("about")}</Link>
        </li>
        <li>
          <Link href="/contact">{t("contact")}</Link>
        </li>
        <li>
          <a
            href={RESUME_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              posthog.capture("resume_opened", { placement: "mobile" })
            }
          >
            {t("resume")}
          </a>
        </li>
      </ul>
      <div className={styles.lang}>
        <LocaleSwitcher />
      </div>
    </div>
  );
}
