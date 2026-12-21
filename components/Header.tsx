import type { Dictionary } from "@/content/types";
import { type Locale, localePath } from "@/lib/i18n";

const LANGUAGES: { locale: Locale; label: string }[] = [
  { locale: "en", label: "English" },
  { locale: "es", label: "Español" },
];

export function Header({ dict, locale }: { dict: Dictionary["nav"]; locale: Locale }) {
  return (
    <>
      <a className="skip" href="#specimen">
        {dict.skip}
      </a>
      <header className="top">
        <a className="mark" href={localePath(locale)}>
          Brasa
        </a>
        <nav aria-label={dict.siteLabel}>
          <ul>
            <li>
              <a href={`${localePath(locale)}#made`}>{dict.howItsMade}</a>
            </li>
            <li>
              <ul className="lang" aria-label={dict.languageLabel}>
                {LANGUAGES.map((l) => (
                  <li key={l.locale}>
                    <a
                      href={localePath(l.locale)}
                      hrefLang={l.locale}
                      lang={l.locale}
                      aria-current={l.locale === locale ? "page" : undefined}
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          </ul>
        </nav>
      </header>
    </>
  );
}
