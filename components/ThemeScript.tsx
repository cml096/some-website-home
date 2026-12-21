import { THEME_SCRIPT } from "@/lib/theme";

/** Applies a stored theme before first paint. Hashed into the CSP by the two-pass build. */
export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />;
}
