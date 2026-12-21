import type { Metadata } from "next";
import { NotFound } from "@/components/NotFound";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };

export default function EnglishNotFoundPage() {
  return <NotFound copy={{ title: "Page not found", body: "There is nothing at this address.", home: "Back to the specimen", homeHref: "/" }} />;
}
