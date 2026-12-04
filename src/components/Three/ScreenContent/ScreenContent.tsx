import React from "react";
import styles from "./ScreenContent.module.css";
import { CARDS, type Block, type Slide } from "@/content/cards";

export type CardsTranslator = (key: string) => string;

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
    return <h3 className={styles.textUpscaledY}>{t(block.title)}</h3>;
  if ("text" in block)
    return <p className={styles.textUpscaledY}>{t(block.text)}</p>;
  const Widget = block.widget;
  return <Widget />;
}

export function ScreenContent({
  card,
  slide,
  t,
}: {
  card: number;
  slide: number;
  t: CardsTranslator;
}) {
  const current = CARDS[card];
  const content = current?.slides[slide];

  return (
    <section className={styles.root}>
      <svg style={{ position: "absolute", width: 0, height: 0 }}>
        <defs>
          <filter id="pixelate" x="0%" y="0%" width="100%" height="100%">
            <feFlood x="0.3" y="0.3" height="0.2" width="0.2" />
            <feComposite width="0.5" height="0.5" />
            <feTile result="a" />
            <feComposite in="SourceGraphic" in2="a" operator="in" />
            <feMorphology operator="dilate" radius="0.2" />
          </filter>
        </defs>
      </svg>
      {content && (
        <SlideView
          slide={content}
          t={(key) => t(`${current.messages}.Slides.${key}`)}
        />
      )}
      <div className={styles.pagination}>
        {current ? `${slide + 1}/${current.slides.length}` : null}
      </div>
    </section>
  );
}
