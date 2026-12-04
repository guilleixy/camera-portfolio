import { routing } from "@/i18n/routing";

export const SITE_URL = "https://www.guille.be";
export const RESUME_URL = "/Guillermo_Bernal_Resume _14-05-2026.pdf";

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
