import type { RealizationCategory } from '../data/gallery';

const COMMON_QUESTIONS = [
  'Co obejmuje wstępna wycena i co może zmienić jej wysokość?',
  'Jak przygotować się do pomiaru na miejscu?',
  'Jak dbać o granit i czy wymaga impregnacji?',
  'Od czego zależy termin realizacji i montażu?',
];

const QUESTIONS_BY_CATEGORY: Record<RealizationCategory, string[]> = {
  nagrobki: [
    'Jaki granit wybrać na nagrobek, żeby dobrze znosił mróz i deszcz?',
    'Czy można zdemontować stary nagrobek przy montażu nowego?',
  ],
  blaty: [
    'Poler czy satyna na blat kuchenny? Co łatwiej utrzymać w czystości?',
    'Co trzeba przygotować do wycięcia otworów pod zlew i płytę?',
  ],
  schody: [
    'Jakie wykończenie granitu sprawdzi się na mokrych schodach zewnętrznych?',
    'Co oprócz liczby stopni wpływa na wycenę schodów?',
  ],
};

interface Props {
  category?: RealizationCategory;
  pageQuestions?: readonly string[];
  isLoading: boolean;
  onAsk: (question: string) => void;
}

export default function AdvisorQuickQuestions({ category, pageQuestions, isLoading, onAsk }: Props) {
  const featuredQuestions = pageQuestions ?? (category
    ? [...QUESTIONS_BY_CATEGORY[category], COMMON_QUESTIONS[0]]
    : COMMON_QUESTIONS);
  const allQuestions = pageQuestions
    ? COMMON_QUESTIONS
    : [...COMMON_QUESTIONS, ...Object.values(QUESTIONS_BY_CATEGORY).flat()];
  const moreQuestions = allQuestions.filter((question) => !featuredQuestions.includes(question));

  const renderQuestion = (question: string) => (
    <button
      key={question}
      type="button"
      disabled={isLoading}
      onClick={() => onAsk(question)}
      className="min-h-11 cursor-pointer border border-hairline bg-limestone-alt px-3.5 py-2 text-left text-xs text-graphite transition-colors hover:border-graphite focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-graphite disabled:opacity-50"
    >
      {question}
    </button>
  );

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">{featuredQuestions.map(renderQuestion)}</div>
      <details className="group">
        <summary className="w-fit cursor-pointer py-2 text-sm text-graphite underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-graphite">
          <span className="group-open:hidden">Pokaż więcej pytań ({moreQuestions.length})</span>
          <span className="hidden group-open:inline">Zwiń dodatkowe pytania</span>
        </summary>
        <div className="mt-1 flex flex-wrap gap-2">{moreQuestions.map(renderQuestion)}</div>
      </details>
    </div>
  );
}
