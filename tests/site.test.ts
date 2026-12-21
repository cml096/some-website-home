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

describe("download links", () => {
  it("render in the footer and the credits with the release URL and each language's label", async () => {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { createElement } = await import("react");
    const { Footer } = await import("@/components/Footer");
    const { HowItsMade } = await import("@/components/HowItsMade");
    for (const dict of [en, es]) {
      const foot = renderToStaticMarkup(createElement(Footer, { dict: dict.footer }));
      const made = renderToStaticMarkup(createElement(HowItsMade, { dict: dict.made }));
      expect(foot).toContain(`<a href="${DOWNLOAD_URL}">${dict.footer.download}</a>`);
      expect(made).toContain(`<a href="${DOWNLOAD_URL}">${dict.made.download.label}</a>`);
    }
  });
});
