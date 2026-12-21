import "./globals.css";
import type { Metadata } from "next";
import { NotFound } from "@/components/NotFound";
import { en } from "@/content/en";
import { ThemeScript } from "@/components/ThemeScript";
import { brasa } from "@/lib/fonts";

/**
 * Fallback for unmatched URLs the proxy does not see (Vercel matches proxy paths
 * case-insensitively, so e.g. "/ES" skips it). English, like the default route.
 */
export const metadata: Metadata = { title: en.notFound.title, robots: { index: false, follow: true } };

export default function GlobalNotFound() {
  return (
    <html lang="en" className={brasa.variable} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <NotFound dict={en.notFound} locale="en" />
      </body>
    </html>
  );
}
