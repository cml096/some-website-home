import type { Dictionary } from "@/content/types";

/** Scroll-kindled title. The readout repeats the animation for sighted users only; numbers come from CSS counters. */
export function Hero({ dict }: { dict: Dictionary["hero"] }) {
  return (
    <section className="hearth" aria-labelledby="title">
      <div className="hearth-inner">
        <h1 id="title">Brasa</h1>
        <div className="foot">
          <p className="lede">
            {dict.lede}
            <small>{dict.note}</small>
          </p>
          <span className="readout" aria-hidden="true">
            {dict.readout.weight} <span className="n-w" />, {dict.readout.softness} <span className="n-s" />
          </span>
          <span className="hint">{dict.hint}</span>
        </div>
      </div>
    </section>
  );
}
