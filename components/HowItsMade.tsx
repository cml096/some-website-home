import type { Dictionary } from "@/content/types";
import { DOWNLOAD_URL } from "@/lib/site";

export function HowItsMade({ dict }: { dict: Dictionary["made"] }) {
  return (
    <section className="sec made" id="made" aria-labelledby="made-h">
      <header>
        <h2 id="made-h">{dict.title}</h2>
        <p className="sub">{dict.sub}</p>
      </header>
      <div className="body">
        <dl>
          {dict.techniques.map((t) => (
            <div className="tech" key={t.name}>
              <dt>
                {t.name}
                {t.api && <code>{t.api}</code>}
              </dt>
              <dd>
                <p>{t.what}</p>
                <p>
                  <b>{dict.labels.why}</b> {t.why}
                </p>
                <p>
                  <b>{dict.labels.fallback}</b> {t.fallback}
                </p>
              </dd>
            </div>
          ))}
        </dl>
        <p className="credit">
          {dict.credit.before}
          <a href="https://github.com/undercasetype/Fraunces">{dict.credit.fontName}</a>
          {dict.credit.after}
        </p>
        <p className="credit">
          <a href={DOWNLOAD_URL}>
            {dict.download.label}
          </a>
          {dict.download.note}
        </p>
      </div>
    </section>
  );
}
