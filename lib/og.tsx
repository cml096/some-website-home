import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getDictionary, type Locale } from "@/lib/i18n";

/** Static Fraunces 900 instance (scripts/subset-font.sh): next/og cannot read the variable woff2. */
async function brasa900() {
  return [{ name: "Brasa", data: await readFile(join(process.cwd(), "assets/brasa-og-900.ttf")), weight: 900 as const }];
}

const HEARTH = "#1c1a19";
const CORE = "#ffcf70";

export const OG_SIZE = { width: 1200, height: 630 };

export async function ogImage(locale: Locale) {
  const dict = getDictionary(locale);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 80px",
          background: HEARTH,
          fontFamily: "Brasa",
        }}
      >
        <div style={{ display: "flex", fontSize: 300, lineHeight: 1, color: CORE, letterSpacing: "-0.02em" }}>Brasa</div>
        <div style={{ display: "flex", fontSize: 48, color: "#e9e6e1" }}>{dict.hero.lede}</div>
      </div>
    ),
    { ...OG_SIZE, fonts: await brasa900() },
  );
}

export async function iconImage(size: number) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: HEARTH,
          color: CORE,
          fontFamily: "Brasa",
          fontSize: size * 0.78,
          borderRadius: size * 0.18,
        }}
      >
        B
      </div>
    ),
    { width: size, height: size, fonts: await brasa900() },
  );
}
