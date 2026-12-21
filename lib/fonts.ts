import localFont from "next/font/local";

/** Fraunces (Undercase Type, OFL 1.1), all four axes, subset by scripts/subset-font.sh. */
export const brasa = localFont({
  src: "../app/fonts/brasa.woff2",
  variable: "--font-brasa",
  weight: "100 900",
  display: "swap",
  preload: true,
  fallback: ["Georgia", "serif"],
  adjustFontFallback: "Times New Roman",
});
