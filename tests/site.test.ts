import { describe, expect, it } from "vitest";
import { en } from "@/content/en";
import { es } from "@/content/es";
import { buildMetadata, DOWNLOAD_URL, SITE_URL } from "@/lib/site";

describe("buildMetadata", () => {
  it("builds Spanish metadata with its own canonical and alternates", () => {
    const m = buildMetadata("es");
    expect(SITE_URL).toBe("https://some-website.dev");
    expect((m.metadataBase as URL).href).toBe("https://some-website.dev/");
    expect(m.title).toBe(es.meta.title);
    expect(m.description).toBe(es.meta.description);
    expect(m.alternates).toEqual({ canonical: "/es", languages: { en: "/", es: "/es", "x-default": "/" } });
    expect(m.openGraph).toMatchObject({ locale: "es_ES", alternateLocale: ["en_US"], url: "/es", siteName: "Brasa", type: "website" });
    expect(m.twitter).toMatchObject({ card: "summary_large_image" });
  });

  it("builds English metadata mirrored", () => {
    const m = buildMetadata("en");
    expect(m.title).toBe(en.meta.title);
    expect(m.alternates?.canonical).toBe("/");
    expect(m.openGraph).toMatchObject({ locale: "en_US", alternateLocale: ["es_ES"], url: "/" });
  });
});

describe("DOWNLOAD_URL", () => {
  it("points at the zip the release workflow attaches to the latest release", () => {
    expect(DOWNLOAD_URL).toBe("https://github.com/cml096/some-website-home/releases/latest/download/brasa.zip");
  });

  it("is offered in both languages", () => {
    for (const dict of [en, es]) {
      expect(dict.footer.download.length).toBeGreaterThan(0);
      expect(dict.made.download.label.length).toBeGreaterThan(0);
    }
  });
});
