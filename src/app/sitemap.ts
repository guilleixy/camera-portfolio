import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import {
  CONTENT_UPDATED,
  localizedAlternates,
  localizedUrl,
} from "@/lib/site";

const PAGES = [
  { path: "/", priority: 1 },
  { path: "/about", priority: 0.8 },
  { path: "/contact", priority: 0.6 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap(({ path, priority }) =>
    routing.locales.map((locale) => ({
      url: localizedUrl(locale, path),
      lastModified: CONTENT_UPDATED,
      changeFrequency: "monthly" as const,
      priority,
      alternates: { languages: localizedAlternates(locale, path).languages },
    })),
  );
}
