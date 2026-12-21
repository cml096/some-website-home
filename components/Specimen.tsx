import { getDictionary, type Locale } from "@/lib/i18n";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Tester } from "./Tester";

export function Specimen({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  return (
    <>
      <Header dict={dict.nav} locale={locale} />
      <main>
        <Hero dict={dict.hero} />
        <Tester dict={dict.tester} locale={locale} />
      </main>
      <Footer dict={dict.footer} />
    </>
  );
}
