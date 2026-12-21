import "./globals.css";
import type { Metadata } from "next";
import { NotFound } from "@/components/NotFound";

/**
 * Fallback for unmatched URLs the proxy does not see (Vercel matches proxy paths
 * case-insensitively, so e.g. "/ES" skips it). English, like the default route.
 */
export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <NotFound copy={{ title: "Page not found", body: "There is nothing at this address.", home: "Back to the specimen", homeHref: "/" }} />
      </body>
    </html>
  );
}
