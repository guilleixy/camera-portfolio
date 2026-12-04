import type { ComponentType } from "react";
import LastPlayedSong from "@/components/Stats/SongStats/LastPlayedSong";
import MostPlayedSong from "@/components/Stats/SongStats/MostPlayedSong";
import TopArtists from "@/components/Stats/SongStats/TopArtists";
import LastPlayedGame from "@/components/Stats/GameStats/LastPlayedGame";

/**
 * Camera screen content. Text keys are relative to `Cards.<messages>.Slides`
 * in messages/*.json, e.g. "3.text1" in card "1" → `Cards.1.Slides.3.text1`.
 */

export type Block =
  | { title: string }
  /** `touchText` replaces `text` on touch screens (no arrow keys to point at). */
  | { text: string; touchText?: string }
  | { widget: ComponentType };

export type Slide =
  | {
      kind: "background";
      image: string;
      /** Black overlay opacity (0-1). */
      overlay: number;
      blocks: Block[];
      gap?: string;
    }
  | {
      /** Image or .mp4 video, centered. */
      kind: "square";
      src: string;
      caption?: string;
    }
  | {
      kind: "photo";
      src: string;
      caption?: string;
    };

export type Card = {
  messages: string;
  slides: Slide[];
};

const roll = (n: number) => `/images/camera_roll/optimized/${n}.jpg`;

const title = (key: string): Block => ({ title: key });
const text = (key: string): Block => ({ text: key });
const widget = (component: ComponentType): Block => ({ widget: component });

const bg = (
  image: string,
  overlay: number,
  blocks: Block[],
  extra?: { gap?: string },
): Slide => ({ kind: "background", image, overlay, blocks, ...extra });

const square = (src: string, caption?: string): Slide => ({
  kind: "square",
  src,
  caption,
});

const photo = (n: number, caption?: string): Slide => ({
  kind: "photo",
  src: roll(n),
  caption,
});

/** Index 0 is the intro; 1-4 are the SD cards selected with the buttons. */
export const CARDS: Card[] = [
  {
    messages: "Intro",
    slides: [
      bg(roll(90), 0.4, [title("0.presentation"), { text: "0.controls", touchText: "0.controlsTouch" }]),
      bg(roll(86), 0.45, [text("1.controls")]),
    ],
  },

  // SD 1: about me
  {
    messages: "0",
    slides: [
      bg(roll(67), 0.35, [text("0.text")]),
      bg(roll(31), 0.45, [text("1.text")]),
      bg(roll(1), 0.45, [text("2.text")]),
      bg(roll(91), 0.45, [text("3.text")]),
      bg(roll(3), 0.45, [
        text("4.text"),
        text("4.lastPlayed"),
        widget(LastPlayedSong),
        text("4.obsession"),
        widget(MostPlayedSong),
      ]),
      bg(roll(66), 0.45, [text("5.text"), widget(TopArtists)]),
      bg(roll(25), 0.7, [text("6.text"), widget(LastPlayedGame)], {
        gap: "0.3rem",
      }),
    ],
  },

  // SD 2: code & projects
  {
    messages: "1",
    slides: [
      bg(roll(27), 0.6, [title("0.title"), text("0.text1"), text("0.text2")]),
      bg(roll(71), 0.45, [text("1.text1"), text("1.text2")]),
      bg(roll(108), 0.55, [text("2.text1"), text("2.text2")]),
      bg("/images/projects/plotadvisor1.webp", 0.5, [text("3.text1"), text("3.text2")]),
      bg("/images/projects/plotadvisor2.webp", 0.5, [text("4.text1"), text("4.text2")]),
      bg("/images/projects/plotadvisor3.webp", 0.5, [text("5.text1"), text("5.text2")]),
      bg("/images/projects/metroboard1.webp", 0.5, [text("6.text")]),
      bg("/images/projects/metroboard2.webp", 0.6, [text("7.text")]),
      bg("/images/projects/notjustwater1.jpg", 0.45, [text("8.text1"), text("8.text2")]),
      bg("/images/projects/notjustwater3.jpg", 0.45, [text("9.text1"), text("9.text2")]),
      bg("/images/projects/notjustwater2.jpg", 0.45, [text("10.text1"), text("10.text2")]),
      square("/images/projects/notjustwaterdemo.mp4", "11.text"),
    ],
  },

  // SD 3: design
  {
    messages: "2",
    slides: [
      bg(roll(2), 0.45, [text("0.text1"), text("0.text2")]),
      square("/images/design/cartel_lleida.jpg", "1.text"),
      square("/images/design/cartel_acoruña.webp"),
      square("/images/design/cartel_gira.webp"),
      square("/images/design/carretera_raw.webp", "4.text"),
      square("/images/design/canvas_carretera.mp4", "5.text"),
      square("/images/design/despersona.webp", "6.text"),
      square("/images/design/sample_despersona.mp4"),
    ],
  },

  // SD 4: photos
  {
    messages: "3",
    slides: [
      photo(110, "madrid2024.text"),
      photo(108),
      photo(109),
      photo(40, "aCoruña2025.text"),
      photo(46),
      photo(43),
      photo(94, "barcelona2025.text"),
      photo(104),
      photo(105),
      photo(99),
    ],
  },
];
