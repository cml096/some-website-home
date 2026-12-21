"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { Dictionary } from "@/content/types";
import { applyPreset, applyWonk } from "@/lib/tester";

type Axis = "wght" | "opsz" | "soft";
const AXES: { axis: Axis; min: number; max: number }[] = [
  { axis: "wght", min: 100, max: 900 },
  { axis: "opsz", min: 9, max: 144 },
  { axis: "soft", min: 0, max: 100 },
];
const noop = () => () => {};

/** Fine-tuning sliders. Values reach the textarea through CSSOM (style.setProperty), never a style attribute. */
export function TesterControls({ dict, targetId }: { dict: Dictionary["tester"]["sliders"]; targetId: string }) {
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const [values, setValues] = useState<Record<Axis, number>>({ wght: 400, opsz: 144, soft: 50 });

  // A weight preset wins over the slider: write its weight and move the slider to it.
  useEffect(() => {
    const onChange = (event: Event) => {
      const input = event.target as HTMLInputElement;
      const target = document.getElementById(targetId);
      if (applyWonk(input, target)) return;
      const weight = applyPreset(input, target);
      if (weight !== null) setValues((v) => ({ ...v, wght: weight }));
    };
    document.addEventListener("change", onChange);
    return () => document.removeEventListener("change", onChange);
  }, [targetId]);

  const move = (axis: Axis, value: number) => {
    document.getElementById(targetId)?.style.setProperty(`--${axis}`, String(value));
    if (axis === "wght") document.querySelectorAll<HTMLInputElement>('input[name="w"]').forEach((r) => (r.checked = false));
    setValues((v) => ({ ...v, [axis]: value }));
  };

  return (
    <div className="sliders" hidden={!hydrated}>
      {AXES.map(({ axis, min, max }) => (
        <div className="slider" key={axis}>
          <label htmlFor={`s-${axis}`}>{dict[axis === "wght" ? "weight" : axis === "opsz" ? "optical" : "softness"]}</label>
          <output htmlFor={`s-${axis}`}>{values[axis]}</output>
          <input
            type="range"
            id={`s-${axis}`}
            min={min}
            max={max}
            value={values[axis]}
            onChange={(e) => move(axis, Number(e.target.value))}
          />
        </div>
      ))}
    </div>
  );
}
