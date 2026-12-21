import "../globals.css";
import { brasa } from "@/lib/fonts";
import { buildMetadata } from "@/lib/site";

export const metadata = buildMetadata("en");

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={brasa.variable}>
      <body>{children}</body>
    </html>
  );
}
