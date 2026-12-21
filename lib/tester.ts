type PresetInput = { name: string; checked: boolean; value: string };
type Target = { style: { setProperty(name: string, value: string): void } } | null;

/**
 * A checked weight preset (radio name "w") writes its weight onto the sample. With :has()
 * the CSS already sets the same value; without it, this is what makes presets work.
 * Returns the weight, or null for any other input.
 */
export function applyPreset(input: PresetInput, target: Target): number | null {
  if (input.name !== "w" || !input.checked) return null;
  target?.style.setProperty("--wght", input.value);
  return Number(input.value);
}
