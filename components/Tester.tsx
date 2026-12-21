import type { Dictionary } from "@/content/types";
import type { Locale } from "@/lib/i18n";
import { TesterControls } from "./client/TesterControls";

const TARGET = "sample";

/** Works without JS: presets are radios styled through :has(); sliders arrive with the client island. */
export function Tester({ dict, locale }: { dict: Dictionary["tester"]; locale: Locale }) {
  return (
    <section className="sec" id="specimen" aria-labelledby="try-h" tabIndex={-1}>
      <header>
        <h2 id="try-h">{dict.title}</h2>
        <p className="sub">{dict.sub}</p>
      </header>
      <div className="body tester">
        <div className="tester-grid">
          <div className="field">
            <label htmlFor={TARGET}>{dict.label}</label>
            <textarea id={TARGET} rows={3} lang={locale} spellCheck={false} defaultValue={dict.pangram} />
          </div>
          <div className="controls">
            <fieldset>
              <legend>{dict.weightLegend}</legend>
              <div className="presets">
                {dict.weights.map((w) => (
                  <span key={w.value}>
                    <input type="radio" name="w" id={`w${w.value}`} value={w.value} defaultChecked={w.value === 400} />
                    <label htmlFor={`w${w.value}`}>
                      {w.name}
                      <span>{w.value}</span>
                    </label>
                  </span>
                ))}
              </div>
            </fieldset>
            <TesterControls dict={dict.sliders} targetId={TARGET} />
            <div className="check">
              <input type="checkbox" id="wonk" />
              <label htmlFor="wonk">{dict.wonk}</label>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
