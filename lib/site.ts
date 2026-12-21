import type { Metadata } from "next";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

export const SITE_URL = "https://some-website.dev";

/** Asset the release workflow attaches to every GitHub release. */
export const DOWNLOAD_URL = "https://github.com/cml096/some-website-home/releases/latest/download/brasa.zip";

const OG_LOCALE: Record<Locale, string> = { en: "en_US", es: "es_ES" };

export function buildMetadata(locale: Locale): Metadata {
  const dict = getDictionary(locale);
  const other: Locale = locale === "en" ? "es" : "en";
  const path = localePath(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: dict.meta.title,
    description: dict.meta.description,
    alternates: { canonical: path, languages: { en: "/", es: "/es", "x-default": "/" } },
    openGraph: {
      type: "website",
      siteName: "Brasa",
      url: path,
      title: dict.meta.title,
      description: dict.meta.description,
      locale: OG_LOCALE[locale],
      alternateLocale: [OG_LOCALE[other]],
    },
    twitter: { card: "summary_large_image", title: dict.meta.title, description: dict.meta.description },
  };
}
