"use client";

import { useState, useSyncExternalStore } from "react";
import { storeTheme } from "@/lib/theme";

const QUERY = "(prefers-color-scheme: dark)";

function subscribe(onChange: () => void) {
  const mq = matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function currentIsDark(): boolean {
  const chosen = document.documentElement.dataset.theme;
  return chosen ? chosen === "dark" : matchMedia(QUERY).matches;
}

/**
 * Flips light/dark by setting data-theme on <html>; tokens.css does the rest.
 * Server snapshot is null, so the button stays hidden for no-JS users.
 */
export function ThemeToggle({ label }: { label: string }) {
  // A stored choice (applied pre-paint by ThemeScript) wins over the system preference.
  const system = useSyncExternalStore(subscribe, currentIsDark, () => null);
  const [chosen, setChosen] = useState<boolean | null>(null);
  const dark = chosen ?? system;

  const toggle = () => {
    const next = !dark;
    const apply = () => {
      document.documentElement.dataset.theme = next ? "dark" : "light";
      storeTheme(next ? "dark" : "light");
      setChosen(next);
    };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.startViewTransition && !reduce) document.startViewTransition(apply);
    else apply();
  };

  return (
    <button className="theme" type="button" aria-pressed={dark ?? false} hidden={dark === null} onClick={toggle}>
      {label}
    </button>
  );
}
