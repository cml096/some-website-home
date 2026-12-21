import type { Dictionary } from "@/content/types";

/**
 * Guide lines measured from the font: .box-base is trimmed to ascent/baseline, so its
 * bottom edge is the baseline; cap and x lines sit at 1cap and 1ex above it.
 * Glyph choice is a radio group styled through :has(), so it works without JS.
 */
export function Loupe({ dict }: { dict: Dictionary["loupe"] }) {
  const glyphs = dict.glyphs.map((g, i) => (
    <span key={g.char} className={`g g${i + 1}`}>
      {g.char}
    </span>
  ));
  return (
    <section className="sec" aria-labelledby="loupe-h">
      <header>
        <h2 id="loupe-h">{dict.title}</h2>
        <p className="sub">{dict.sub}</p>
      </header>
      <div className="body loupe-wrap">
        <div className="loupe-grid">
          <div>
            <div className="loupe" aria-hidden="true">
              <div className="stage">
                <div className="box-full">
                  <span className="lbl lbl-asc">{dict.metrics.ascent}</span>
                  {glyphs}
                  <span className="lbl lbl-desc">{dict.metrics.descent}</span>
                </div>
                <div className="box-base">
                  <i />
                  <span className="lbl lbl-cap">{dict.metrics.cap}</span>
                  <span className="lbl lbl-x">{dict.metrics.x}</span>
                  <span className="lbl lbl-base">{dict.metrics.baseline}</span>
                  {glyphs}
                </div>
              </div>
            </div>
            <p className="no-trim">{dict.noTrim}</p>
          </div>
          <fieldset>
            <legend>{dict.legend}</legend>
            <div className="glyphs">
              {dict.glyphs.map((g, i) => (
                <span key={g.char}>
                  <input type="radio" name="g" id={`g${i + 1}`} defaultChecked={i === 0} />
                  <label htmlFor={`g${i + 1}`}>
                    <span aria-hidden="true">{g.char}</span>
                    <span className="sr-only">{g.name}</span>
                  </label>
                </span>
              ))}
            </div>
            <p className="glyph-help">{dict.help}</p>
          </fieldset>
        </div>
      </div>
    </section>
  );
}
