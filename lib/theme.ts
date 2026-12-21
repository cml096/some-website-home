export type Theme = "light" | "dark";
export const THEME_KEY = "brasa-theme";

/**
 * Runs before first paint (inline in <head>) so a stored choice never flashes.
 * Static text: its sha256 is collected by the build like any other inline script.
 */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export function readStoredTheme(storage: Pick<Storage, "getItem">): Theme | null {
  try {
    const t = storage.getItem(THEME_KEY);
    return t === "light" || t === "dark" ? t : null;
  } catch {
    return null;
  }
}

export function storeTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // storage blocked: the choice lasts until the next page load
  }
}
