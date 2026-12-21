import "../globals.css";
import { ThemeScript } from "@/components/ThemeScript";
import { brasa } from "@/lib/fonts";
import { buildMetadata } from "@/lib/site";

export const metadata = buildMetadata("en");

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={brasa.variable} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>{children}</body>
    </html>
  );
}
