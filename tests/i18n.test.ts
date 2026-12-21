import { describe, expect, it } from "vitest";
import { en } from "@/content/en";
import { es } from "@/content/es";
import { getDictionary, LOCALES, localePath, missingKeys } from "@/lib/i18n";

describe("missingKeys", () => {
  it("lists nested dot paths present in a but not in b", () => {
    expect(missingKeys({ a: { b: 1, c: 2 } }, { a: { c: 3 } })).toEqual(["a.b"]);
  });

  it("compares arrays by index", () => {
    expect(missingKeys({ list: [{ x: 1 }, { x: 2 }] }, { list: [{ x: 1 }] })).toEqual(["list.1"]);
  });
});

describe("dictionaries", () => {
  it("have exactly the same keys in both languages", () => {
    expect(missingKeys(en, es)).toEqual([]);
    expect(missingKeys(es, en)).toEqual([]);
  });

  it("use the agreed pangrams", () => {
    expect(en.tester.pangram).toBe("Sphinx of black quartz, judge my vow.");
    expect(es.tester.pangram).toBe("¿Quién vio al pingüino ñandú bajo el cielo de Atacama?");
  });

  it("translate weight names", () => {
    expect(en.tester.weights.map((w) => w.name)).toEqual(["Ash", "Ember", "Brasa", "Glow", "Bonfire"]);
    expect(es.tester.weights.map((w) => w.name)).toEqual(["Ceniza", "Rescoldo", "Brasa", "Ascua", "Hoguera"]);
  });

  it("explain eleven techniques in each language", () => {
    expect(en.made.techniques).toHaveLength(11);
    expect(es.made.techniques).toHaveLength(11);
  });

  it("use the agreed footer and 404 copy", () => {
    expect(en.footer.madeBy).toBe("Made by Cristóbal Montaño");
    expect(es.footer.madeBy).toBe("Hecho por Cristóbal Montaño");
    expect(en.notFound.title).toBe("Page not found");
    expect(es.notFound.title).toBe("Página no encontrada");
  });
});

describe("locales", () => {
  it("map to their routes", () => {
    expect(LOCALES).toEqual(["en", "es"]);
    expect(localePath("en")).toBe("/");
    expect(localePath("es")).toBe("/es");
    expect(getDictionary("es")).toBe(es);
  });
});
