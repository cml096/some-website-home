import { getDictionary, type Locale } from "@/lib/i18n";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Hero } from "./Hero";

export function Specimen({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  return (
    <>
      <Header dict={dict.nav} locale={locale} />
      <main>
        <Hero dict={dict.hero} />
        <section id="specimen" tabIndex={-1} />
      </main>
      <Footer dict={dict.footer} />
    </>
  );
}
