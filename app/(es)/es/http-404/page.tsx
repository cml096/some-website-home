import type { Metadata } from "next";
import { NotFound } from "@/components/NotFound";

export const metadata: Metadata = { title: "Página no encontrada", robots: { index: false, follow: true } };

export default function SpanishNotFoundPage() {
  return <NotFound copy={{ title: "Página no encontrada", body: "No hay nada en esta dirección.", home: "Volver al specimen", homeHref: "/es" }} />;
}
