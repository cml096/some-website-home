"use client";

import { useState, useSyncExternalStore } from "react";

const QUERY = "(prefers-color-scheme: dark)";

function subscribe(onChange: () => void) {
  const mq = matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * Flips light/dark by setting data-theme on <html>; tokens.css does the rest.
 * Server snapshot is null, so the button stays hidden for no-JS users.
 */
export function ThemeToggle({ label }: { label: string }) {
  const system = useSyncExternalStore(subscribe, () => matchMedia(QUERY).matches, () => null);
  const [chosen, setChosen] = useState<boolean | null>(null);
  const dark = chosen ?? system;

  const toggle = () => {
    const next = !dark;
    const apply = () => {
      document.documentElement.dataset.theme = next ? "dark" : "light";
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
