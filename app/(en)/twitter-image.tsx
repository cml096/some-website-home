import { getDictionary } from "@/lib/i18n";
import { OG_SIZE, ogImage } from "@/lib/og";

export const alt = getDictionary("en").meta.ogAlt;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("en");
}
