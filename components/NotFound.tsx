import type { Dictionary } from "@/content/types";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function NotFound({ dict, locale }: { dict: Dictionary["notFound"]; locale: Locale }) {
  const all = getDictionary(locale);
  return (
    <>
      <Header dict={all.nav} locale={locale} />
      <main id="specimen" className="lost" tabIndex={-1}>
        <h1>{dict.title}</h1>
        <p>{dict.body}</p>
        <p>
          <a href={localePath(locale)}>{dict.home}</a>
        </p>
      </main>
      <Footer dict={all.footer} />
    </>
  );
}
