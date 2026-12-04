import { routing } from "@/i18n/routing";

export const SITE_URL = "https://www.guille.be";
export const RESUME_URL = "/Guillermo_Bernal_Resume _14-05-2026.pdf";
export const BLOG_URL = "https://blog.guille.be";
export const GITHUB_URL = "https://github.com/guilleixy";
export const LINKEDIN_URL = "https://www.linkedin.com/in/guillermo-bernal-lou/";

/** Bump when the content changes, so the sitemap's lastmod stays meaningful. */
export const CONTENT_UPDATED = "2026-12-04";

/**
 * Stable identifiers for the structured data. Every page (and the blog) can
 * point at the same Person, so search engines and AI models merge them into a
 * single entity instead of guessing that they are the same "Guillermo Bernal".
 */
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export function personJsonLd(locale: string) {
  const es = locale === "es";
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: "Guillermo Bernal",
    alternateName: ["Guille Bernal", "Guillermo Bernal Lou", "Guille"],
    givenName: "Guillermo",
    familyName: "Bernal Lou",
    url: SITE_URL,
    image: `${SITE_URL}/images/og-image.jpg`,
    jobTitle: es
      ? "Desarrollador de software y diseñador"
      : "Software developer and designer",
    description: es
      ? "Guillermo Bernal es un desarrollador de software y diseñador de Zaragoza, España, especializado en Next.js, Three.js y React."
      : "Guillermo Bernal is a software developer and designer from Zaragoza, Spain, specialised in Next.js, Three.js and React.",
    homeLocation: {
      "@type": "Place",
      name: "Zaragoza, Spain",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Zaragoza",
        addressRegion: "Aragón",
        addressCountry: "ES",
      },
    },
    nationality: { "@type": "Country", name: "Spain" },
    knowsAbout: [
      "Web development",
      "Next.js",
      "React",
      "Three.js",
      "TypeScript",
      "Node.js",
      "PHP",
      "Python",
      "Rust",
      "Machine learning",
      "Embedded systems (ESP32, Arduino)",
      "UX design",
      "Graphic design",
      "Photography",
    ],
    knowsLanguage: ["es", "en"],
    sameAs: [GITHUB_URL, LINKEDIN_URL, BLOG_URL],
    subjectOf: { "@type": "Blog", "@id": `${BLOG_URL}/#blog`, url: BLOG_URL },
  };
}

/** Absolute URL of `path` for `locale`, matching the `as-needed` locale prefix. */
export function localizedUrl(locale: string, path: string) {
  const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;
  const suffix = path === "/" ? "" : path;
  return `${SITE_URL}${prefix}${suffix}`;
}

export function localizedAlternates(locale: string, path: string) {
  return {
    canonical: localizedUrl(locale, path),
    languages: {
      ...Object.fromEntries(
        routing.locales.map((l) => [l, localizedUrl(l, path)]),
      ),
      "x-default": localizedUrl(routing.defaultLocale, path),
    },
  };
}
