import { en } from "@/content/en";
import { es } from "@/content/es";
import type { Dictionary } from "@/content/types";

export type Locale = "en" | "es";
export const LOCALES: readonly Locale[] = ["en", "es"];

const DICTIONARIES: Record<Locale, Dictionary> = { en, es };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}

export function localePath(locale: Locale): "/" | "/es" {
  return locale === "en" ? "/" : "/es";
}

/** Dot paths present in `a` but not in `b`, recursing into objects and arrays (by index). */
export function missingKeys(a: object, b: object, prefix = ""): string[] {
  return Object.entries(a).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    const other = (b as Record<string, unknown>)[key];
    if (other === undefined) return [path];
    if (value !== null && typeof value === "object" && other !== null && typeof other === "object") {
      return missingKeys(value, other, path);
    }
    return [];
  });
}
