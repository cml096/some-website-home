import type { Metadata } from "next";
import { NotFound } from "@/components/NotFound";
import { es } from "@/content/es";

export const metadata: Metadata = { title: es.notFound.title, robots: { index: false, follow: true }, alternates: {} };

export default function SpanishNotFoundPage() {
  return <NotFound dict={es.notFound} locale="es" />;
}
