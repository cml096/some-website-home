import type { Dictionary } from "@/content/types";
import { localePath, type Locale } from "@/lib/i18n";

export function NotFound({ dict, locale }: { dict: Dictionary["notFound"]; locale: Locale }) {
  return (
    <main id="main">
      <h1>{dict.title}</h1>
      <p>{dict.body}</p>
      <p>
        <a href={localePath(locale)}>{dict.home}</a>
      </p>
    </main>
  );
}
