"use client";

import React, { useEffect, useLayoutEffect, useState } from "react";
import styles from "./CameraRoll.module.css";

const images = 90;
const columns = 4;
const rowsPerColumn = 10;

function getRandomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

type ImageItem = {
  index: number;
  marginTop: number;
};

/** Random, non-repeating picks laid out in columns with random spacing. */
function makeGrid(): ImageItem[][] {
  const pool = Array.from({ length: images }, (_, i) => i + 1);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return Array.from({ length: columns }, (_, c) =>
    Array.from({ length: rowsPerColumn }, (_, r) => ({
      index: pool[c * rowsPerColumn + r],
      marginTop: getRandomInt(160, 360),
    })),
  );
}

type CameraRollProps = {
  containerRef: React.RefObject<HTMLDivElement | null>;
  /** Fade in and start rolling. */
  revealed: boolean;
  /** Called once the photos on the first screen are loaded and decoded. */
  onReady?: () => void;
};

/**
 * Endless columns of photos drifting upwards. Each column renders its images
 * twice and slides up by exactly one copy before looping, so the loop is
 * seamless. The motion is a CSS animation, which runs on the compositor and
 * keeps going smoothly while the 3D scene loads on the main thread.
 *
 * Only mounted on the client (Home renders it once it knows it's on desktop),
 * so randomizing during the first render can't cause a hydration mismatch.
 *
 * It stays hidden and still until `revealed`, so the first photos can load
 * and decode behind the loading screen and then appear all at once.
 */
export default function CameraRoll({
  containerRef,
  revealed,
  onReady,
}: CameraRollProps) {
  const [grid] = useState(makeGrid);

  useLayoutEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    root.querySelectorAll<HTMLElement>(`.${styles.column}`).forEach((col) => {
      const items = col.children;
      const first = items[0] as HTMLElement;
      const repeat = items[rowsPerColumn] as HTMLElement;
      const distance = repeat.offsetTop - first.offsetTop;
      col.style.setProperty("--roll-distance", `${-distance}px`);
      col.style.setProperty("--roll-duration", `${120 + Math.random() * 100}s`);
    });
  }, [containerRef]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    let cancelled = false;
    const firstScreen = root.querySelectorAll<HTMLImageElement>(
      'img[loading="eager"]',
    );
    Promise.all(
      Array.from(firstScreen, (img) => img.decode().catch(() => {})),
    ).then(() => {
      if (!cancelled) onReady?.();
    });
    return () => {
      cancelled = true;
    };
  }, [containerRef, onReady]);

  return (
    <div
      className={`${styles.cameraRoll} ${revealed ? "" : styles.hidden}`}
      ref={containerRef}
      aria-hidden="true"
    >
      {grid.map((colItems, i) => (
        <div
          className={`${styles.column} ${revealed ? styles.rolling : ""}`}
          key={i}
        >
          {[...colItems, ...colItems].map((item, k) => (
            <div className={styles.imageWrapper} key={k}>
              <img
                alt=""
                src={`/images/camera_roll/thumbs/${item.index}.webp`}
                loading={k < 3 ? "eager" : "lazy"}
                fetchPriority={k < 2 ? "high" : undefined}
                decoding="async"
                width={258 / 1.3}
                height={194 / 1.3}
                style={{
                  marginTop: item.marginTop,
                  opacity: 0,
                  transition: `opacity ${item.index * 0.01 + 0.7}s ease-in`,
                }}
                onLoad={(e) => {
                  e.currentTarget.style.opacity = "1";
                }}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
