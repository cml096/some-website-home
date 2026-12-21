import { getDictionary, type Locale } from "@/lib/i18n";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { HowItsMade } from "./HowItsMade";
import { Loupe } from "./Loupe";
import { Tester } from "./Tester";
import { Weights } from "./Weights";

export function Specimen({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  return (
    <>
      <Header dict={dict.nav} locale={locale} />
      <main>
        <Hero dict={dict.hero} />
        <Tester dict={dict.tester} locale={locale} />
        <Loupe dict={dict.loupe} />
        <Weights dict={dict.weights} />
        <HowItsMade dict={dict.made} />
      </main>
      <Footer dict={dict.footer} />
    </>
  );
}
