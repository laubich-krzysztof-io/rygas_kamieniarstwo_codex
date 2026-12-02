import type { RealizationCategory, RealizationStyle } from './gallery';

export type StoneSelectionKey = 'light' | 'medium' | 'dark' | 'consult';

export interface SizeOption {
  id: string;
  label: string;
  detail: string;
  basePrice: number;
}

export interface AddonOption {
  id: string;
  label: string;
  price: number;
  categories: RealizationCategory[];
}

export const CATEGORY_LABELS: Record<RealizationCategory, string> = {
  nagrobki: 'Nagrobek',
  blaty: 'Blaty kuchenne / łazienkowe',
  schody: 'Schody i parapety',
};

export const STYLE_OPTIONS: { id: RealizationStyle; label: string; description: string }[] = [
  {
    id: 'klasyczny',
    label: 'Klasyczny',
    description: 'Tradycyjne proporcje, profilowane krawędzie i ponadczasowa forma.',
  },
  {
    id: 'nowoczesny',
    label: 'Nowoczesny',
    description: 'Czysta geometria, proste cięcia i oszczędny detal architektoniczny.',
  },
];

export const SIZE_OPTIONS: Record<RealizationCategory, SizeOption[]> = {
  nagrobki: [
    {
      id: 'pojedynczy',
      label: 'Nagrobek pojedynczy',
      detail: 'Standardowy wymiar ok. 100 × 200 cm',
      basePrice: 4800,
    },
    {
      id: 'podwojny',
      label: 'Nagrobek podwójny',
      detail: 'Wspólna płyta ok. 160 × 220 cm',
      basePrice: 7600,
    },
    {
      id: 'grobowiec',
      label: 'Grobowiec rodzinny',
      detail: 'Konstrukcja wielopoziomowa z piwnicą',
      basePrice: 11200,
    },
    {
      id: 'urnowy',
      label: 'Nagrobek urnowy',
      detail: 'Kompaktowa forma ok. 80 × 110 cm',
      basePrice: 3200,
    },
  ],
  blaty: [
    {
      id: 'prosty',
      label: 'Blat prosty (ok. 2,2 mb)',
      detail: '950 zł / mb · układ jednorzędowy',
      basePrice: Math.round(2.2 * 950),
    },
    {
      id: 'litera-l',
      label: 'Układ w literę L (ok. 3,4 mb)',
      detail: '1 050 zł / mb · narożne łączenie',
      basePrice: Math.round(3.4 * 1050),
    },
    {
      id: 'wyspa',
      label: 'Duża kuchnia z wyspą (ok. 4,8 mb)',
      detail: '1 150 zł / mb · rozbudowana zabudowa',
      basePrice: Math.round(4.8 * 1150),
    },
  ],
  schody: [
    {
      id: 'do-5',
      label: 'Do 5 elementów (przyjęto 4 szt.)',
      detail: '320 zł / szt. · małe wejście lub komplet parapetów',
      basePrice: 4 * 320,
    },
    {
      id: 'od-6-do-12',
      label: '6–12 elementów (przyjęto 9 szt.)',
      detail: '290 zł / szt. · typowa klatka lub dom jednorodzinny',
      basePrice: 9 * 290,
    },
    {
      id: 'powyzej-12',
      label: 'Powyżej 12 elementów (przyjęto 15 szt.)',
      detail: '270 zł / szt. · pełna klatka schodowa lub taras',
      basePrice: 15 * 270,
    },
  ],
};

export const STONE_TONE_MULTIPLIERS: Record<
  StoneSelectionKey,
  { label: string; multiplier: number; hint: string }
> = {
  light: {
    label: 'Granit jasny (np. Strzegom)',
    multiplier: 1.0,
    hint: 'Mnożnik 1.0 · klasyczna baza dolnośląska',
  },
  medium: {
    label: 'Granit średni (np. Kashmir, Orion, Impala)',
    multiplier: 1.2,
    hint: 'Mnożnik 1.2 · użylenie i głębsze tony',
  },
  dark: {
    label: 'Granit ciemny (np. Szwed, Nero Zimbabwe)',
    multiplier: 1.4,
    hint: 'Mnożnik 1.4 · głęboka czerń i najwyższa gęstość',
  },
  consult: {
    label: 'Proszę o doradztwo przy wyborze',
    multiplier: 1.15,
    hint: 'Mnożnik orientacyjny 1.15 · dobierzemy próbki na miejscu',
  },
};

export const ADDON_OPTIONS: AddonOption[] = [
  {
    id: 'liternictwo',
    label: 'Liternictwo i tablica napisowa',
    price: 550,
    categories: ['nagrobki'],
  },
  {
    id: 'wazon-lampion',
    label: 'Wazon lub lampion kamienny',
    price: 350,
    categories: ['nagrobki'],
  },
  {
    id: 'demontaz',
    label: 'Demontaż starego pomnika',
    price: 650,
    categories: ['nagrobki'],
  },
  {
    id: 'otwory',
    label: 'Wycięcie otworów pod zlew i płytę',
    price: 450,
    categories: ['blaty'],
  },
  {
    id: 'pomiar-montaz',
    label: 'Pomiar na miejscu i profesjonalny montaż',
    price: 700,
    categories: ['nagrobki', 'blaty', 'schody'],
  },
];

export function calculatePriceRange(
  category: RealizationCategory,
  sizeId: string,
  tone: StoneSelectionKey,
  addonIds: string[]
): { base: number; min: number; max: number } {
  const sizeOption =
    SIZE_OPTIONS[category].find((item) => item.id === sizeId) ?? SIZE_OPTIONS[category][0];
  const multiplier = STONE_TONE_MULTIPLIERS[tone].multiplier;
  const addonsTotal = ADDON_OPTIONS.filter(
    (addon) => addon.categories.includes(category) && addonIds.includes(addon.id)
  ).reduce((sum, addon) => sum + addon.price, 0);

  const rawTotal = sizeOption.basePrice * multiplier + addonsTotal;
  const min = Math.round((rawTotal * 0.9) / 100) * 100;
  const max = Math.round((rawTotal * 1.1) / 100) * 100;

  return {
    base: Math.round(rawTotal),
    min,
    max,
  };
}
