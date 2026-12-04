import React, { useEffect, useState } from "react";
import styles from "./ScreenContent.module.css";
import { CARDS, type Block, type Slide } from "@/content/cards";

export type CardsTranslator = (key: string) => string;

/**
 * The screen is laid out at 196×131 CSS px but rendered at a multiple of that
 * (its resolution) so browsers rasterize the text sharply; CameraModel divides
 * its scale by it.
 */
const SCREEN_WIDTH = 196;
const BASE_RESOLUTION = 4;
const MAX_RESOLUTION = 8;
/** Share of a portrait viewport's width the screen fills (see Camera.tsx). */
const PORTRAIT_SCREEN_SHARE = 0.86;

/**
 * Enough resolution for the screen to cover its device pixels without being
 * upscaled. That only goes past the base on portrait screens, where it fills
 * the width of a high-density phone display.
 */
function getScreenResolution() {
  const { innerWidth, innerHeight, devicePixelRatio } = window;
  if (innerWidth >= innerHeight) return BASE_RESOLUTION;
  const devicePx = innerWidth * PORTRAIT_SCREEN_SHARE * devicePixelRatio;
  return Math.min(
    MAX_RESOLUTION,
    Math.max(BASE_RESOLUTION, Math.ceil(devicePx / SCREEN_WIDTH)),
  );
}

/** Client-only (the 3D scene is never server-rendered). */
export function useScreenResolution() {
  const [resolution, setResolution] = useState(getScreenResolution);
  useEffect(() => {
    const update = () => setResolution(getScreenResolution());
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return resolution;
}

const isVideo = (src: string) => src.endsWith(".mp4");

function Media({ src }: { src: string }) {
  return isVideo(src) ? (
    <video src={src} autoPlay loop />
  ) : (
    <img src={src} alt="" />
  );
}

function SlideView({ slide, t }: { slide: Slide; t: (key: string) => string }) {
  const caption =
    slide.kind !== "background" && slide.caption ? (
      <div className={styles.snapchatBar}>{t(slide.caption)}</div>
    ) : null;

  switch (slide.kind) {
    case "background":
      return (
        <article
          className={styles.basicSlide}
          style={{
            backgroundImage: `linear-gradient(rgba(0,0,0,${slide.overlay}), rgba(0,0,0,${slide.overlay})), url('${slide.image}')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            gap: slide.gap,
          }}
        >
          {slide.blocks.map((block, i) => (
            <BlockView key={i} block={block} t={t} />
          ))}
        </article>
      );
    case "square":
      return (
        <article className={styles.squareImageSlide}>
          <Media src={slide.src} />
          {caption}
        </article>
      );
    case "photo":
      return (
        <article className={styles.imageSlide}>
          <img src={slide.src} alt="" />
          {caption}
        </article>
      );
  }
}

function BlockView({ block, t }: { block: Block; t: (key: string) => string }) {
  if ("title" in block)
    return <h3>{t(block.title)}</h3>;
  if ("text" in block) {
    if (!block.touchText) return <p>{t(block.text)}</p>;
    return (
      <>
        <p className={styles.pointerOnly}>{t(block.text)}</p>
        <p className={styles.touchOnly}>{t(block.touchText)}</p>
      </>
    );
  }
  const Widget = block.widget;
  return <Widget />;
}

export function ScreenContent({
  card,
  slide,
  t,
  resolution,
}: {
  card: number;
  slide: number;
  t: CardsTranslator;
  /** From useScreenResolution. */
  resolution: number;
}) {
  const current = CARDS[card];
  const content = current?.slides[slide];

  return (
    <section className={styles.root} style={{ zoom: resolution }}>
      {content && (
        <SlideView
          slide={content}
          t={(key) => t(`${current.messages}.Slides.${key}`)}
        />
      )}
      <div className={styles.pagination}>
        {current ? `${slide + 1}/${current.slides.length}` : null}
      </div>
      <div className={styles.lcdGrid} aria-hidden="true" />
      <div className={styles.glass} aria-hidden="true" />
    </section>
  );
}
