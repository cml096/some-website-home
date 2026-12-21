import type { Dictionary } from "@/content/types";

export function Weights({ dict }: { dict: Dictionary["weights"] }) {
  return (
    <section className="sec" aria-labelledby="w-h">
      <header>
        <h2 id="w-h">{dict.title}</h2>
        <p className="sub">{dict.sub}</p>
      </header>
      <ul className="body weights">
        {dict.rows.map((r) => (
          <li key={r.value}>
            <div className="wrow">
              <span className="n">
                {r.name}, {r.value}
              </span>
              <span className={`s w-${r.value}`}>{r.sample}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
