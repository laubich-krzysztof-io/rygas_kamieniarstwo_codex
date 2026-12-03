import type { StoneToneKey } from './granites';

export type RealizationCategory = 'nagrobki' | 'blaty' | 'schody';
export type RealizationStyle = 'klasyczny' | 'nowoczesny';

export interface GalleryItem {
  image: string;
  title: string;
  alt: string;
  description: string;
  category: RealizationCategory;
  categoryLabel: string;
  toneKey: StoneToneKey;
  style: RealizationStyle;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    image: 'kuchnia-detal', title: 'Żyłkowanie na krawędzi wyspy', category: 'blaty', categoryLabel: 'Kuchnia',
    alt: 'Jasny, użyłkowany blat wyspy kuchennej z prostokątnym zlewem i czarną baterią',
    description: 'Przy wyspie z kamiennym bokiem warto zaplanować przebieg żył przez załamanie płyty.',
    toneKey: 'light', style: 'nowoczesny',
  },
  {
    image: 'schody-luk', title: 'Łuk kamiennego stopnia', category: 'schody', categoryLabel: 'Schody',
    alt: 'Trzy ciemne, półkoliste stopnie z kamienia',
    description: 'Zaokrąglone stopnice pokazują, jak profil krawędzi zmienia odbiór całego biegu schodów.',
    toneKey: 'dark', style: 'klasyczny',
  },
  {
    image: 'lazienka-lustra', title: 'Kamień za umywalką', category: 'blaty', categoryLabel: 'Łazienka',
    alt: 'Dwa owalne lustra na biało-szarej kamiennej ścianie nad podwójną umywalką',
    description: 'Przy dwóch stanowiskach jedna okładzina może połączyć strefę umywalek na całej szerokości ściany.',
    toneKey: 'light', style: 'nowoczesny',
  },
  {
    image: 'nagrobki', title: 'Litery wyryte w płycie', category: 'nagrobki', categoryLabel: 'Nagrobki',
    alt: 'Inskrypcja „In memoriam” na szarym kamieniu',
    description: 'Zbliżenie liternictwa pozwala porównać krój pisma, głębokość wyżłobień i kontrast napisu z płytą.',
    toneKey: 'medium', style: 'klasyczny',
  },
  {
    image: 'kuchnia-ciemna', title: 'Ciemna wyspa z jasną żyłą', category: 'blaty', categoryLabel: 'Kuchnia',
    alt: 'Czarna wyspa kuchenna przecięta jasnymi żyłami',
    description: 'Duża płaszczyzna boku wyspy eksponuje naturalny rysunek kamienia również od strony salonu.',
    toneKey: 'dark', style: 'nowoczesny',
  },
  {
    image: 'schody-detal', title: 'Rytm prostych stopni', category: 'schody', categoryLabel: 'Schody',
    alt: 'Zbliżenie równoległych krawędzi jasnych, beżowych stopni',
    description: 'Na kolejnych stopnicach widać, jak szerokość krawędzi i światło podkreślają rytm schodów.',
    toneKey: 'light', style: 'nowoczesny',
  },
];
