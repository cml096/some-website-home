import { describe, expect, it } from "vitest";
import { en } from "@/content/en";
import { es } from "@/content/es";
import { buildMetadata, SITE_URL } from "@/lib/site";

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
