import type { Metadata } from "next";
import { NotFound } from "@/components/NotFound";
import { en } from "@/content/en";

export const metadata: Metadata = { title: en.notFound.title, robots: { index: false, follow: true }, alternates: {} };

export default function EnglishNotFoundPage() {
  return <NotFound dict={en.notFound} locale="en" />;
}
