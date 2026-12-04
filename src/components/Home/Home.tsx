"use client";
import styles from "@/app/page.module.css";
import CameraRoll from "@/components/CameraRoll/CameraRoll";
import { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { useCameraModelStore } from "@/store/useCameraModelStore";
import { useCameraStore } from "@/store/useCameraStore";
import { useSDCardModelStore } from "@/store/useSDCardModelStore";
import MobileContent from "@/components/MobileContent/MobileContent";
import { useIsMobile } from "@/hooks/useIsMobile";
import LocaleSwitcher from "@/components/Locale/LocaleSwitcher";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCardStore } from "@/store/useCardStore";
import { RESUME_URL } from "@/lib/site";
import posthog from "posthog-js";

const Scene = dynamic(() => import("@/components/Three/Scene"), {
  ssr: false,
});

const INTERACTION_EVENTS = [
  "pointermove",
  "pointerdown",
  "keydown",
  "touchstart",
  "wheel",
] as const;

/**
 * Defers the 3D scene (three.js + models) until the user interacts or the
 * browser is idle after load, so it doesn't compete with the first paint.
 */
function useDeferredLoad(enabled: boolean) {
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (!enabled || shouldLoad) return;
    let timeoutId: number | undefined;
    let cancelIdle = () => {};
    const load = () => setShouldLoad(true);
    const scheduleIdle = () => {
      timeoutId = window.setTimeout(() => {
        if ("requestIdleCallback" in window) {
          const id = window.requestIdleCallback(load, { timeout: 2000 });
          cancelIdle = () => window.cancelIdleCallback(id);
        } else {
          load();
        }
      }, 1500);
    };

    INTERACTION_EVENTS.forEach((e) =>
      window.addEventListener(e, load, { once: true, passive: true }),
    );
    if (document.readyState === "complete") scheduleIdle();
    else window.addEventListener("load", scheduleIdle, { once: true });

    return () => {
      INTERACTION_EVENTS.forEach((e) => window.removeEventListener(e, load));
      window.removeEventListener("load", scheduleIdle);
      window.clearTimeout(timeoutId);
      cancelIdle();
    };
  }, [enabled, shouldLoad]);

  return shouldLoad;
}

export default function Home() {
  const [isWebStarted, setIsWebStarted] = useState(false);
  const [isSceneVisible, setIsSceneVisible] = useState(false);

  const headerRef = useRef<HTMLDivElement>(null);
  const cameraRollRef = useRef<HTMLDivElement>(null);
  const customCursorRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<number | null>(null);
  const cameraModelToggle = useCameraModelStore((s) => s.toggle);
  const cameraToggle = useCameraStore((s) => s.toggle);
  const sdCardModelToggle = useSDCardModelStore((s) => s.toggle);
  const isMobile = useIsMobile();
  const isDesktop = isMobile === false;
  const shouldLoadScene = useDeferredLoad(isDesktop);

  const t = useTranslations("General");
  const { setCard } = useCardStore();

  useEffect(() => {
    if (!isDesktop) return;
    const header = headerRef.current;
    if (header) header.style.cursor = "none";

    const move = (e: MouseEvent) => {
      if (!customCursorRef.current) return;
      gsap.to(customCursorRef.current, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.6,
        ease: "power3.out",
      });
    };

    window.addEventListener("mousemove", move);
    return () => {
      window.removeEventListener("mousemove", move);
      if (header) header.style.cursor = "";
    };
  }, [isDesktop]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleStart = () => {
    if (!headerRef.current || !cameraRollRef.current) return;

    posthog.capture("portfolio_experience_started", {
      experience: "desktop_camera",
    });

    gsap.to(headerRef.current, {
      opacity: 0,
      y: -headerRef.current?.offsetHeight,
      delay: 0.3,
      duration: 0.8,
      ease: "power2.out",
    });
    gsap.to(cameraRollRef.current, {
      y: -cameraRollRef.current?.scrollHeight,
      scaleX: 0,
      duration: 0.8,
      ease: "power2.out",
    });
    if (customCursorRef.current) {
      gsap.to(customCursorRef.current, { opacity: 0, duration: 0.4 });
    }

    setIsSceneVisible(true);
    setTimeout(() => {
      cameraModelToggle("introRotation");
      cameraToggle("backZoomIn");
    }, 1400);
    setTimeout(() => {
      sdCardModelToggle("intro");
    }, 2000);
    setTimeout(() => {
      setCard(0);
    }, 2300);

    timeoutRef.current = window.setTimeout(() => setIsWebStarted(true), 1200);
  };

  return (
    <div className={styles.page}>
      <div className={styles.desktopOnly}>
        <div className={styles.header} ref={headerRef} onClick={handleStart}>
          <h1>guillermo bernal</h1>
        </div>
        {isDesktop && !isWebStarted && (
          <CameraRoll containerRef={cameraRollRef} />
        )}
        {isDesktop && (
          <div ref={customCursorRef} className={styles.cursor}>
            {t("startCTA")}
          </div>
        )}
        {isDesktop && (shouldLoadScene || isSceneVisible) && (
          <Scene visible={isSceneVisible} />
        )}
        <div className={styles.links}>
          <LocaleSwitcher />
          <a
            href={RESUME_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              posthog.capture("resume_opened", { placement: "desktop" })
            }
          >
            {t("resume")}
          </a>
          <Link href="/contact">{t("contact")}</Link>
        </div>
      </div>
      <div className={styles.mobileOnly}>
        <MobileContent />
      </div>
    </div>
  );
}
