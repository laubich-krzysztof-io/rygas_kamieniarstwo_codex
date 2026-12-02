import type { StoneToneKey } from './granites';

export type RealizationCategory = 'nagrobki' | 'blaty' | 'schody';
export type RealizationStyle = 'klasyczny' | 'nowoczesny';

export interface GalleryItem {
  id: string;
  title: string;
  category: RealizationCategory;
  filterGroup: 'nagrobki' | 'blaty-schody';
  categoryLabel: string;
  location: string;
  stoneId: string;
  stoneName: string;
  toneKey: StoneToneKey;
  style: RealizationStyle;
  year: number;
  dimensions: string;
  description: string;
  image: string;
  placeholderTone: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'realizacja-01',
    title: 'Nagrobek pojedynczy o czystej linii',
    category: 'nagrobki',
    filterGroup: 'nagrobki',
    categoryLabel: 'Nagrobki',
    location: 'Lubomierz',
    stoneId: 'szwed',
    stoneName: 'Szwed',
    toneKey: 'dark',
    style: 'nowoczesny',
    year: 2025,
    dimensions: '100 × 200 cm',
    description:
      'Minimalistyczna bryła z czarnego granitu szwedzkiego z fazowanymi krawędziami i dyskretnym liternictwem piaskowanym.',
    image: '/images/realizacja-01.jpg',
    placeholderTone: 'linear-gradient(145deg, #252629 0%, #161618 100%)',
  },
  {
    id: 'realizacja-02',
    title: 'Blat kuchenny w układzie L z wyspą',
    category: 'blaty',
    filterGroup: 'blaty-schody',
    categoryLabel: 'Blaty i schody',
    location: 'Jelenia Góra',
    stoneId: 'nero-zimbabwe',
    stoneName: 'Nero Zimbabwe',
    toneKey: 'dark',
    style: 'nowoczesny',
    year: 2025,
    dimensions: '4,8 mb · grubość 3 cm',
    description:
      'Satynowane wykończenie powierzchni z otworem pod zlew podwieszany oraz zlicowaną płytą indukcyjną.',
    image: '/images/realizacja-02.jpg',
    placeholderTone: 'linear-gradient(135deg, #222224 0%, #121213 100%)',
  },
  {
    id: 'realizacja-03',
    title: 'Nagrobek podwójny z pełnym cokołem',
    category: 'nagrobki',
    filterGroup: 'nagrobki',
    categoryLabel: 'Nagrobki',
    location: 'Gryfów Śląski',
    stoneId: 'strzegom',
    stoneName: 'Strzegom',
    toneKey: 'light',
    style: 'klasyczny',
    year: 2024,
    dimensions: '160 × 220 cm',
    description:
      'Klasyczna kompozycja z lokalnego granitu strzegomskiego, wykończona polerowanym obrzeżem i toczonym wazonem.',
    image: '/images/realizacja-03.jpg',
    placeholderTone: 'linear-gradient(145deg, #d7d3cb 0%, #c0bbb1 100%)',
  },
  {
    id: 'realizacja-04',
    title: 'Schody wejściowe z podstopnicami',
    category: 'schody',
    filterGroup: 'blaty-schody',
    categoryLabel: 'Blaty i schody',
    location: 'Lwówek Śląski',
    stoneId: 'strzegom',
    stoneName: 'Strzegom',
    toneKey: 'light',
    style: 'klasyczny',
    year: 2024,
    dimensions: '9 stopni · płomieniowane',
    description:
      'Zewnętrzne stopnie z powierzchnią antypoślizgową płomieniowaną oraz polerowanymi czołami.',
    image: '/images/realizacja-04.jpg',
    placeholderTone: 'linear-gradient(145deg, #dad6ce 0%, #c6c1b7 100%)',
  },
  {
    id: 'realizacja-05',
    title: 'Nagrobek pojedynczy z wstawką krzyża',
    category: 'nagrobki',
    filterGroup: 'nagrobki',
    categoryLabel: 'Nagrobki',
    location: 'Pasiecznik',
    stoneId: 'impala',
    stoneName: 'Impala',
    toneKey: 'medium',
    style: 'klasyczny',
    year: 2024,
    dimensions: '95 × 195 cm',
    description:
      'Stonowana grafitowa forma w granicie Impala z ręcznie dopracowanym profilem tablicy napisowej.',
    image: '/images/realizacja-05.jpg',
    placeholderTone: 'linear-gradient(145deg, #57585b 0%, #3d3e40 100%)',
  },
  {
    id: 'realizacja-06',
    title: 'Jasny blat kuchenny z parapetem',
    category: 'blaty',
    filterGroup: 'blaty-schody',
    categoryLabel: 'Blaty i schody',
    location: 'Świeradów-Zdrój',
    stoneId: 'kashmir-white',
    stoneName: 'Kashmir White',
    toneKey: 'medium',
    style: 'nowoczesny',
    year: 2025,
    dimensions: '3,4 mb · litera L',
    description:
      'Ciepły, kremowo-mineralny blat płynnie połączony z parapetem okiennym bez widocznego łączenia.',
    image: '/images/realizacja-06.jpg',
    placeholderTone: 'linear-gradient(145deg, #e5e1d8 0%, #cfc9be 100%)',
  },
  {
    id: 'realizacja-07',
    title: 'Nagrobek urnowy w układzie poziomym',
    category: 'nagrobki',
    filterGroup: 'nagrobki',
    categoryLabel: 'Nagrobki',
    location: 'Wleń',
    stoneId: 'orion-multicolor',
    stoneName: 'Orion Multicolor',
    toneKey: 'medium',
    style: 'nowoczesny',
    year: 2025,
    dimensions: '80 × 110 cm',
    description:
      'Kompaktowa forma nagrobna o wyraźnym rysunku warstw kamienia, z opaską żwirową wokół podstawy.',
    image: '/images/realizacja-07.jpg',
    placeholderTone: 'linear-gradient(145deg, #6e5950 0%, #443c3a 100%)',
  },
  {
    id: 'realizacja-08',
    title: 'Parapety wewnętrzne i okładzina kominka',
    category: 'schody',
    filterGroup: 'blaty-schody',
    categoryLabel: 'Blaty i schody',
    location: 'Jelenia Góra',
    stoneId: 'impala',
    stoneName: 'Impala',
    toneKey: 'medium',
    style: 'nowoczesny',
    year: 2024,
    dimensions: '11 elementów · poler',
    description:
      'Zestaw parapetów wewnętrznych z delikatnym ćwierćwałkiem oraz zabudowa paleniska w jednym kamieniu.',
    image: '/images/realizacja-08.jpg',
    placeholderTone: 'linear-gradient(145deg, #525356 0%, #37383a 100%)',
  },
];
