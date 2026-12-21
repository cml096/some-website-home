export type WeightValue = 100 | 300 | 400 | 600 | 900;

export type Technique = {
  name: string;
  /** CSS/HTML API names shown in code style, e.g. "animation-timeline". */
  api?: string;
  what: string;
  why: string;
  fallback: string;
};

export type Dictionary = {
  meta: { title: string; description: string; ogAlt: string };
  nav: { skip: string; howItsMade: string; languageLabel: string; siteLabel: string };
  hero: {
    lede: string;
    note: string;
    readout: { weight: string; softness: string };
    hint: string;
  };
  tester: {
    title: string;
    sub: string;
    label: string;
    pangram: string;
    weightLegend: string;
    weights: { value: WeightValue; name: string }[];
    sliders: { weight: string; optical: string; softness: string };
    wonk: string;
  };
  loupe: {
    title: string;
    sub: string;
    legend: string;
    help: string;
    noTrim: string;
    metrics: { ascent: string; cap: string; x: string; baseline: string; descent: string };
    glyphs: { char: string; name: string }[];
  };
  weights: { title: string; sub: string; rows: { value: WeightValue; name: string; sample: string }[] };
  made: {
    title: string;
    sub: string;
    labels: { why: string; fallback: string };
    techniques: Technique[];
    credit: { before: string; fontName: string; after: string };
    download: { label: string; note: string };
  };
  footer: { madeBy: string; portfolio: string; github: string; download: string; theme: { label: string } };
  notFound: { title: string; body: string; home: string };
};
