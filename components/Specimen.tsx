import { getDictionary, type Locale } from "@/lib/i18n";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function Specimen({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  return (
    <>
      <Header dict={dict.nav} locale={locale} />
      <main>
        <section id="specimen" tabIndex={-1}>
          <h1>Brasa</h1>
        </section>
      </main>
      <Footer dict={dict.footer} />
    </>
  );
}
