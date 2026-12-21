import "../globals.css";
import { brasa } from "@/lib/fonts";
import { buildMetadata } from "@/lib/site";

export const metadata = buildMetadata("es");

export default function SpanishLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={brasa.variable}>
      <body>{children}</body>
    </html>
  );
}
