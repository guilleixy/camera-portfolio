"use client";
import styles from "@/app/page.module.css";
import CameraRoll from "@/components/CameraRoll/CameraRoll";
import { useState, useRef, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { useCameraModelStore } from "@/store/useCameraModelStore";
import { useCameraStore } from "@/store/useCameraStore";
import { useSDCardModelStore } from "@/store/useSDCardModelStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import LocaleSwitcher from "@/components/Locale/LocaleSwitcher";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCardStore } from "@/store/useCardStore";
import { BLOG_URL, RESUME_URL } from "@/lib/site";

const Scene = dynamic(() => import("@/components/Three/Scene"), {
  ssr: false,
});

/** Longest the loading screen may stay up on a slow connection. */
const MAX_LOADING_MS = 6000;

export default function Home() {
  const [isWebStarted, setIsWebStarted] = useState(false);
  const [isSceneVisible, setIsSceneVisible] = useState(false);

  const headerRef = useRef<HTMLDivElement>(null);
  const cameraRollRef = useRef<HTMLDivElement>(null);
  const customCursorRef = useRef<HTMLDivElement>(null);
  const timeoutsRef = useRef<number[]>([]);
  const cameraModelPlay = useCameraModelStore((s) => s.play);
  const cameraPlay = useCameraStore((s) => s.play);
  const sdCardModelPlay = useSDCardModelStore((s) => s.play);
  // null until known on the client; the scene and camera roll wait for it
  const isMobile = useIsMobile();
  const isLayoutKnown = isMobile !== null;
  const isDesktop = isMobile === false;

  // Loading screen: only the name is shown while the first photos decode and
  // the 3D scene loads and compiles in the background. Doing that heavy work
  // while nothing is moving keeps it from showing up as lag.
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [isRollReady, setIsRollReady] = useState(false);
  const [isLoadingTimedOut, setIsLoadingTimedOut] = useState(false);
  const markSceneReady = useCallback(() => setIsSceneReady(true), []);
  const markRollReady = useCallback(() => setIsRollReady(true), []);
  const isReady =
    isLayoutKnown && (isLoadingTimedOut || (isSceneReady && isRollReady));

  useEffect(() => {
    if (!isLayoutKnown) return;
    const id = window.setTimeout(
      () => setIsLoadingTimedOut(true),
      MAX_LOADING_MS,
    );
    return () => window.clearTimeout(id);
  }, [isLayoutKnown]);

  const t = useTranslations("General");
  const { setCard } = useCardStore();

  // The custom cursor fades in once the page is ready and the pointer has
  // been seen, so it never shows up parked in the top-left corner.
  const hasPointerRef = useRef(false);
  const isReadyRef = useRef(false);
  const isCursorShownRef = useRef(false);
  const showCursor = useCallback(() => {
    if (isCursorShownRef.current || !customCursorRef.current) return;
    if (!isReadyRef.current || !hasPointerRef.current) return;
    isCursorShownRef.current = true;
    gsap.to(customCursorRef.current, { opacity: 1, duration: 0.8 });
  }, []);

  useEffect(() => {
    isReadyRef.current = isReady;
    if (!isReady) return;
    const header = headerRef.current;
    // Touch screens have no cursor to swap for the custom one
    if (header && isDesktop) header.style.cursor = "none";
    showCursor();
    return () => {
      if (header) header.style.cursor = "";
    };
  }, [isReady, isDesktop, showCursor]);

  useEffect(() => {
    if (!isDesktop) return;

    const move = (e: MouseEvent) => {
      const cursor = customCursorRef.current;
      if (!cursor) return;
      if (!hasPointerRef.current) {
        hasPointerRef.current = true;
        gsap.set(cursor, { x: e.clientX, y: e.clientY });
        showCursor();
        return;
      }
      gsap.to(cursor, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.6,
        ease: "power3.out",
      });
    };

    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, [isDesktop, showCursor]);

  // The animation stores are module-level, so they survive client-side
  // navigations (e.g. switching locale). Start every mount from a clean slate
  // and drop any pending intro timers when leaving.
  useEffect(() => {
    useCameraModelStore.getState().reset();
    useCameraStore.getState().reset();
    useSDCardModelStore.getState().reset();
    useCardStore.getState().setCard(5);
    return () => {
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
      timeoutsRef.current = [];
    };
  }, []);

  const schedule = (fn: () => void, ms: number) => {
    timeoutsRef.current.push(window.setTimeout(fn, ms));
  };

  const handleStart = () => {
    if (!isReady || !headerRef.current || !cameraRollRef.current) return;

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
    schedule(() => {
      cameraModelPlay("introRotation");
      cameraPlay("backZoomIn");
    }, 1400);
    schedule(() => sdCardModelPlay("intro"), 2000);
    schedule(() => setCard(0), 2300);
    schedule(() => setIsWebStarted(true), 1200);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header} ref={headerRef} onClick={handleStart}>
        <h1>guillermo bernal</h1>
        {/* Phones have no custom cursor carrying the call to action */}
        <p className={`${styles.tapCTA} ${isReady ? "" : styles.loading}`}>
          {t("tapCTA")}
        </p>
      </div>
      {isLayoutKnown && !isWebStarted && (
        <CameraRoll
          containerRef={cameraRollRef}
          revealed={isReady}
          onReady={markRollReady}
        />
      )}
      {isDesktop && (
        <div ref={customCursorRef} className={styles.cursor}>
          {t("startCTA")}
        </div>
      )}
      {isLayoutKnown && (
        <Scene visible={isSceneVisible} onReady={markSceneReady} />
      )}
      <div className={`${styles.links} ${isReady ? "" : styles.loading}`}>
        <LocaleSwitcher />
        <a
          href={RESUME_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t("resume")}
        </a>
        <Link href="/contact">{t("contact")}</Link>
        <a href={BLOG_URL} rel="me">
          {t("blog")}
        </a>
      </div>
    </div>
  );
}
