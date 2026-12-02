export type StoneToneKey = 'light' | 'medium' | 'dark';

export interface Granite {
  id: string;
  name: string;
  tone: 'jasny' | 'średni' | 'ciemny';
  toneKey: StoneToneKey;
  origin: string;
  priceClass: string;
  description: string;
  properties: string[];
  image: string;
  textureStyle: string;
}

export const GRANITES: Granite[] = [
  {
    id: 'strzegom',
    name: 'Strzegom',
    tone: 'jasny',
    toneKey: 'light',
    origin: 'Polska · Dolny Śląsk',
    priceClass: 'Klasa I · Bazowa',
    description:
      'Szlachetny, jasnoszary granit dolnośląski o równomiernym, średnioziarnistym rysunku. Odporny na mróz, ścieranie i zmienne warunki atmosferyczne.',
    properties: ['Niska nasiąkliwość', 'Wysoka mrozoodporność', 'Ponadczasowy jasny odcień'],
    image: '/images/granit-strzegom.jpg',
    textureStyle:
      'radial-gradient(circle at 20% 30%, rgba(255,255,255,0.45) 0%, transparent 45%), radial-gradient(circle at 80% 70%, rgba(120,118,112,0.22) 0%, transparent 50%), repeating-radial-gradient(circle at 50% 50%, #dcd9d2 0px, #cfcbc3 2px, #e4e1da 4px, #c4c0b7 5px)',
  },
  {
    id: 'kashmir-white',
    name: 'Kashmir White',
    tone: 'średni',
    toneKey: 'medium',
    origin: 'Indie',
    priceClass: 'Klasa II · Średnia',
    description:
      'Jasny kamień o kremowo-srebrzystym tle z delikatnym, mineralnym użyleniem w odcieniach szarości i burgundu. Ceniony w jasnych kuchniach i subtelnych formach.',
    properties: ['Szlachetne użylenie', 'Elegancki połysk', 'Idealny do wnętrz i detali'],
    image: '/images/granit-kashmir-white.jpg',
    textureStyle:
      'radial-gradient(ellipse at 30% 20%, rgba(145,120,118,0.18) 0%, transparent 55%), radial-gradient(ellipse at 75% 75%, rgba(90,92,98,0.16) 0%, transparent 50%), linear-gradient(125deg, #ebe8e1 0%, #dedad2 48%, #e8e4dc 100%)',
  },
  {
    id: 'orion-multicolor',
    name: 'Orion Multicolor',
    tone: 'średni',
    toneKey: 'medium',
    origin: 'Indie',
    priceClass: 'Klasa II · Średnia',
    description:
      'Dynamiczny granit o falującym rysunku łączącym grafit, ciepły brąz i odcienie czerwieni. Każda płyta zachowuje unikatowy, naturalny układ warstw.',
    properties: ['Niepowtarzalny rysunek', 'Wysoka twardość', 'Wyrazisty charakter'],
    image: '/images/granit-orion-multicolor.jpg',
    textureStyle:
      'linear-gradient(135deg, rgba(138,88,72,0.38) 0%, rgba(56,52,54,0.65) 45%, rgba(158,130,89,0.34) 75%, rgba(42,40,42,0.75) 100%), linear-gradient(35deg, #74665c 0%, #484240 50%, #8b6a58 100%)',
  },
  {
    id: 'impala',
    name: 'Impala',
    tone: 'średni',
    toneKey: 'medium',
    origin: 'RPA',
    priceClass: 'Klasa II · Średnia',
    description:
      'Ciemnoszary, drobnoziarnisty granit o zwartej i spokojnej strukturze. Doskonale znosi intensywną eksploatację na schodach, blatach oraz pomnikach.',
    properties: ['Bardzo zwarta struktura', 'Odporność na zarysowania', 'Uniwersalny grafitowy ton'],
    image: '/images/granit-impala.jpg',
    textureStyle:
      'radial-gradient(circle at 40% 40%, rgba(255,255,255,0.08) 0%, transparent 55%), repeating-radial-gradient(circle at 25% 25%, #4a4b4d 0px, #3f4042 2px, #565759 3px, #38393b 5px)',
  },
  {
    id: 'szwed',
    name: 'Szwed',
    tone: 'ciemny',
    toneKey: 'dark',
    origin: 'Szwecja',
    priceClass: 'Klasa III · Premium',
    description:
      'Królewski, głęboko czarny dioryt skandynawski o niemal jednolitej strukturze i lustrzanym polerze. Wzorzec trwałości w wymagającym klimacie podgórskim.',
    properties: ['Ekstremalna gęstość', 'Głęboki lustrzany poler', 'Najwyższa odporność na mróz'],
    image: '/images/granit-szwed.jpg',
    textureStyle:
      'radial-gradient(circle at 70% 25%, rgba(255,255,255,0.09) 0%, transparent 45%), linear-gradient(145deg, #1d1e20 0%, #141416 55%, #232426 100%)',
  },
  {
    id: 'nero-zimbabwe',
    name: 'Nero Zimbabwe',
    tone: 'ciemny',
    toneKey: 'dark',
    origin: 'Zimbabwe',
    priceClass: 'Klasa III · Premium',
    description:
      'Głęboka, architektoniczna czerń z subtelnym, niemal niewidocznym kwarcowym połyskiem. Chętnie wybierany do nowoczesnych brył i minimalistycznych kuchni.',
    properties: ['Jednolita głęboka czerń', 'Dostępny w macie i polerze', 'Minimalistyczna elegancja'],
    image: '/images/granit-nero-zimbabwe.jpg',
    textureStyle:
      'radial-gradient(circle at 25% 75%, rgba(158,130,89,0.08) 0%, transparent 50%), linear-gradient(160deg, #171718 0%, #0e0e0f 60%, #1c1c1e 100%)',
  },
];
