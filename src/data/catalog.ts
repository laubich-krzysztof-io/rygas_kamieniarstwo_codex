import type { RealizationCategory } from './gallery';

export const CATEGORIES = [
  {
    slug: 'nagrobki', title: 'Nagrobki i pomniki', image: 'nagrobki',
    alt: 'Inskrypcja „In memoriam” na szarym kamieniu',
    description: 'Nagrobki pojedyncze, podwójne i urnowe. Dobór płyty, kształtu tablicy i liternictwa.',
  },
  {
    slug: 'blaty-kuchenne', title: 'Blaty kuchenne', image: 'kuchnia',
    alt: 'Jasna wyspa kuchenna z żyłkowaniem przechodzącym z blatu na kamienny bok',
    description: 'Blaty na wymiar, wyspy z kamiennym bokiem i otwory dopasowane do wyposażenia kuchni.',
  },
  {
    slug: 'podlogi', title: 'Podłogi z kamienia', image: 'podloga',
    alt: 'Duże szare płyty z jasnymi żyłkami na podłodze obok wanny',
    description: 'Kamienne posadzki do wnętrz. Format płyt, układ spoin i wykończenie dobrane do pomieszczenia.',
  },
  {
    slug: 'schody-i-parapety', title: 'Schody i parapety', image: 'schody',
    alt: 'Cień przecinający szare kamienne stopnie na zewnątrz',
    description: 'Stopnie, podstopnice i parapety z kamienia. Dobór powierzchni oraz profilu krawędzi.',
  },
  {
    slug: 'lazienki', title: 'Łazienki z kamienia', image: 'lazienka',
    alt: 'Jasny żyłkowany blat przy umywalce na tle ciepłej okładziny',
    description: 'Blaty pod umywalki, półki i okładziny. Planowanie otworów, łączeń oraz wykończenia przy wodzie.',
  },
] as const;

export type CatalogSlug = typeof CATEGORIES[number]['slug'];

interface CategoryDetails {
  heading: string;
  detailImage: string;
  detailAlt: string;
  photoCaption: string;
  points: { title: string; text: string }[];
  prepare: string;
  quoteCategory?: RealizationCategory;
  questions?: string[];
  related: CatalogSlug;
}

export const CATEGORY_DETAILS: Record<CatalogSlug, CategoryDetails> = {
  nagrobki: {
    heading: 'Forma płyty i liternictwo',
    detailImage: 'faktura-ciemna', detailAlt: 'Ciemna powierzchnia kamienia z drobnymi jasnymi punktami',
    photoCaption: 'Zbliżenie ciemnej faktury kamienia.',
    points: [
      { title: 'Miejsce na cmentarzu', text: 'Wymiary miejsca i zasady cmentarza pomogą ustalić wielkość podstawy. Przy wymianie pomnika omówimy także demontaż.' },
      { title: 'Kształt i napis', text: 'Możesz przynieść zdjęcie formy, która jest Ci bliska. Wspólnie ustalimy proporcje płyty, krój i rozłożenie liter na tablicy.' },
    ],
    prepare: 'Wystarczą nazwa cmentarza, przybliżone wymiary miejsca i informacja, czy chodzi o nagrobek pojedynczy, podwójny czy urnowy.',
    quoteCategory: 'nagrobki', related: 'schody-i-parapety',
  },
  'blaty-kuchenne': {
    heading: 'Od układu kuchni do krawędzi blatu',
    detailImage: 'kuchnia-ciemna', detailAlt: 'Białe żyły na ciemnej kamiennej wyspie kuchennej',
    photoCaption: 'Ciemna wyspa z wyraźnym rysunkiem żył.',
    points: [
      { title: 'Płyta i łączenia', text: 'Na rysunku kuchni ustalimy położenie spoin. Przy wyspie z kamiennym bokiem warto od razu zaplanować, jak żyły przejdą przez krawędź.' },
      { title: 'Zlew i płyta grzewcza', text: 'Modele urządzeń określają kształt wycięć. Sposób osadzenia zlewu wpływa także na wykończenie jego kamiennego obrzeża.' },
    ],
    prepare: 'Przygotuj szkic zabudowy z długościami blatów oraz wymiary wyspy. Jeśli masz już wybrany zlew i płytę grzewczą, dołącz ich modele.',
    quoteCategory: 'blaty', related: 'lazienki',
  },
  podlogi: {
    heading: 'Format płyty i rytm spoin',
    detailImage: 'faktura-szara', detailAlt: 'Szare ziarno kamienia widoczne w zbliżeniu',
    photoCaption: 'Przykład chłodnej, szarej faktury.',
    points: [
      { title: 'Układ płyt', text: 'Rzut pomieszczenia pozwala rozplanować spoiny względem drzwi i ścian. Przy wyraźnym użyleniu ustalimy również kierunek ułożenia płyt.' },
      { title: 'Sposób użytkowania', text: 'Powiedz, czy chodzi o hol, salon czy łazienkę. Miejsce i kontakt z wodą pomogą dobrać powierzchnię, po której wygodnie się chodzi.' },
    ],
    prepare: 'Podaj wymiary lub metraż wnętrza, rodzaj pomieszczenia i miejscowość montażu. Pomocne będą też zdjęcie podłoża i informacja o ogrzewaniu podłogowym.',
    questions: ['Jak dobrać wykończenie kamiennej podłogi do łazienki?', 'Co przygotować do wyceny posadzki z kamienia?'],
    related: 'schody-i-parapety',
  },
  'schody-i-parapety': {
    heading: 'Stopień, podstopnica i krawędź',
    detailImage: 'schody-detal', detailAlt: 'Krawędzie jasnych beżowych stopni kamiennych',
    photoCaption: 'Detal przedniej krawędzi jasnych stopni.',
    points: [
      { title: 'W domu i na zewnątrz', text: 'Przy stopniach zewnętrznych omawiamy przyczepność mokrej powierzchni i odprowadzanie wody. W środku dobieramy wykończenie do sąsiedniej posadzki.' },
      { title: 'Parapety na wymiar', text: 'Przy pomiarze uwzględnimy głębokość wnęki, wysunięcie przed ścianę i sposób wykończenia boków. Dla parapetu zewnętrznego ustalimy również spadek i kapinos.' },
    ],
    prepare: 'Policz stopnie lub parapety. Zanotuj ich przybliżoną szerokość i głębokość oraz zaznacz, które elementy będą na zewnątrz.',
    quoteCategory: 'schody', related: 'podlogi',
  },
  lazienki: {
    heading: 'Kamień wokół umywalki',
    detailImage: 'lazienka-detal', detailAlt: 'Beżowa umywalka zintegrowana z blatem pod czarną baterią ścienną',
    photoCaption: 'Przykład umywalki i blatu utrzymanych w jednym odcieniu.',
    points: [
      { title: 'Umywalka i bateria', text: 'Umywalka nablatowa wymaga innego wycięcia niż podwieszana. Modele umywalki i baterii pomogą ustalić miejsca otworów oraz głębokość blatu.' },
      { title: 'Styk ze ścianą', text: 'Już przy pomiarze warto zaplanować kamienny pas za blatem i przebieg spoin. To dobry moment, by dopasować kierunek rysunku do układu łazienki.' },
    ],
    prepare: 'Przygotuj szerokość szafki, głębokość blatu i model umywalki. Przy półkach lub okładzinach przyda się szkic ściany z wymiarami.',
    questions: ['Jak dobrać kamień na blat pod umywalkę?', 'Jakie wymiary łazienki podać do wyceny blatu i okładzin?'],
    related: 'blaty-kuchenne',
  },
};
