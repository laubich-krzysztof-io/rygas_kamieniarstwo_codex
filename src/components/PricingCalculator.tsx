import React, { useEffect, useMemo, useRef, useState } from 'react';
import { COMPANY } from '../data/company';
import {
  GALLERY_ITEMS,
  type RealizationCategory,
  type RealizationStyle,
} from '../data/gallery';
import { GRANITES } from '../data/granites';
import {
  ADDON_OPTIONS,
  CATEGORY_LABELS,
  SIZE_OPTIONS,
  STONE_TONE_MULTIPLIERS,
  STYLE_OPTIONS,
  calculatePriceRange,
  type StoneSelectionKey,
} from '../data/pricingConfig';

type StepNumber = 1 | 2 | 3 | 4;

const STEPS: { num: StepNumber; label: string; shortLabel: string }[] = [
  { num: 1, label: 'Kategoria', shortLabel: 'Kategoria' },
  { num: 2, label: 'Gabaryt i styl', shortLabel: 'Gabaryt' },
  { num: 3, label: 'Kamień i dodatki', shortLabel: 'Kamień' },
  { num: 4, label: 'Wynik i kontakt', shortLabel: 'Wynik' },
];

const formatCurrency = (value: number) =>
  value.toLocaleString('pl-PL').replace(/\s/g, ' ') + ' zł';

export default function PricingCalculator() {
  const [step, setStep] = useState<StepNumber>(1);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const focusNextStep = useRef(false);
  const [category, setCategory] = useState<RealizationCategory>('nagrobki');
  const [sizeId, setSizeId] = useState<string>(SIZE_OPTIONS.nagrobki[0].id);
  const [style, setStyle] = useState<RealizationStyle>('klasyczny');
  const [tone, setTone] = useState<StoneSelectionKey>('light');
  const [selectedStoneName, setSelectedStoneName] = useState<string | null>(null);
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['pomiar-montaz']);

  // Formularz kontaktowy (tryb demo)
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientCity, setClientCity] = useState('');
  const [clientNote, setClientNote] = useState('');
  const [demoSubmitted, setDemoSubmitted] = useState(false);
  const demoSummaryHeading = useRef<HTMLParagraphElement>(null);
  const clientNameInput = useRef<HTMLInputElement>(null);
  const focusDemoResult = useRef(false);

  const goToStep = (nextStep: StepNumber) => {
    if (nextStep === step) return;
    focusNextStep.current = true;
    setStep(nextStep);
  };

  useEffect(() => {
    const heading = stepHeading.current;
    if (!focusNextStep.current || !heading) return;
    focusNextStep.current = false;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: 'start' });
  }, [step]);

  useEffect(() => {
    if (!focusDemoResult.current) return;
    focusDemoResult.current = false;
    (demoSubmitted ? demoSummaryHeading.current : clientNameInput.current)?.focus();
  }, [demoSubmitted]);

  const handleCategoryChange = (nextCategory: RealizationCategory) => {
    setCategory(nextCategory);
    setSizeId(SIZE_OPTIONS[nextCategory][0].id);
    setSelectedAddons((prev) =>
      prev.filter((addonId) => {
        const addon = ADDON_OPTIONS.find((a) => a.id === addonId);
        return addon ? addon.categories.includes(nextCategory) : false;
      })
    );
    setDemoSubmitted(false);
  };

  useEffect(() => {
    const requestedCategory = new URLSearchParams(window.location.search).get('kategoria');
    if (requestedCategory === 'nagrobki' || requestedCategory === 'blaty' || requestedCategory === 'schody') {
      handleCategoryChange(requestedCategory);
      setStep(2);
    }

    const onSelectStone = (event: Event) => {
      const customEvent = event as CustomEvent<{
        stoneId?: string;
        toneKey?: StoneSelectionKey;
        stoneName?: string;
      }>;
      const { toneKey, stoneName } = customEvent.detail ?? {};
      if (toneKey && toneKey in STONE_TONE_MULTIPLIERS) {
        setTone(toneKey);
      }
      if (stoneName) {
        setSelectedStoneName(stoneName);
      }
      setStep(3);
      setDemoSubmitted(false);
    };

    const onSelectRealization = (event: Event) => {
      const customEvent = event as CustomEvent<{
        category?: RealizationCategory;
        style?: RealizationStyle;
        toneKey?: StoneSelectionKey;
        stoneName?: string;
      }>;
      const detail = customEvent.detail ?? {};
      if (detail.category) {
        handleCategoryChange(detail.category);
      }
      if (detail.style) {
        setStyle(detail.style);
      }
      if (detail.toneKey && detail.toneKey in STONE_TONE_MULTIPLIERS) {
        setTone(detail.toneKey);
      }
      setSelectedStoneName(detail.stoneName ?? null);
      setStep(2);
      setDemoSubmitted(false);
    };

    window.addEventListener('rygas:select-stone', onSelectStone);
    window.addEventListener('rygas:select-realization', onSelectRealization);
    return () => {
      window.removeEventListener('rygas:select-stone', onSelectStone);
      window.removeEventListener('rygas:select-realization', onSelectRealization);
    };
  }, []);

  const toggleAddon = (addonId: string) => {
    setSelectedAddons((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const priceRange = useMemo(
    () => calculatePriceRange(category, sizeId, tone, selectedAddons),
    [category, sizeId, tone, selectedAddons]
  );

  const currentSize =
    SIZE_OPTIONS[category].find((item) => item.id === sizeId) ?? SIZE_OPTIONS[category][0];

  const availableAddons = useMemo(
    () => ADDON_OPTIONS.filter((addon) => addon.categories.includes(category)),
    [category]
  );

  // Synchronizacja bieżącego wyboru z pływającym słupkiem po prawej stronie
  useEffect(() => {
    const payload = {
      category,
      categoryLabel: CATEGORY_LABELS[category],
      sizeLabel: currentSize.label,
      style,
      stoneLabel: STONE_TONE_MULTIPLIERS[tone].label,
      selectedStoneName,
      addons: availableAddons
        .filter((a) => selectedAddons.includes(a.id))
        .map((a) => a.label),
      priceMin: priceRange.min,
      priceMax: priceRange.max,
    };
    (window as Window & { __rygasCalcContext?: typeof payload }).__rygasCalcContext = payload;
    window.dispatchEvent(new CustomEvent('rygas:calc-updated', { detail: payload }));
  }, [category, currentSize.label, style, tone, selectedStoneName, availableAddons, selectedAddons, priceRange]);

  const matchedRealizations = useMemo(() => {
    const scored = GALLERY_ITEMS.filter(item => item.category === category).map((item) => {
      let score = 0;
      if (item.style === style) score += 2;
      if (tone !== 'consult' && item.toneKey === tone) score += 2;
      return { item, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 3).map((entry) => entry.item);
  }, [category, style, tone]);

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientPhone.trim()) return;
    focusDemoResult.current = true;
    setDemoSubmitted(true);
  };

  return (
    <section id="wycena" className="border-b border-hairline py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="mb-12 flex flex-col justify-between gap-6 border-b border-hairline pb-10 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-xs font-medium tracking-[0.22em] uppercase text-bronze">
              Kalkulator orientacyjny
            </p>
            <h2 className="font-serif text-4xl text-graphite md:text-5xl">
              Kreator wstępnej wyceny
            </h2>
          </div>
          <p className="max-w-md text-base leading-relaxed text-graphite-muted">
            W czterech krokach obliczysz orientacyjne widełki brutto dla swojej realizacji oraz skonsultujesz wybór z Doradcą AI.
          </p>
        </div>

        {/* Kompaktowy pasek podsumowania na żywo widoczny na mobile podczas kroków 1-3 */}
        <div className="mb-6 flex items-center justify-between gap-4 border border-hairline bg-limestone-alt px-5 py-4 lg:hidden">
          <div>
            <span className="block text-[11px] tracking-[0.16em] uppercase text-bronze">
              Widełki na żywo
            </span>
            <span className="tabular-nums font-serif text-2xl text-graphite">
              {formatCurrency(priceRange.min)} – {formatCurrency(priceRange.max)}
            </span>
          </div>
          <span className="text-right text-xs text-graphite-muted">
            {CATEGORY_LABELS[category]}
          </span>
        </div>

        {/* Kompaktowy pasek kroków (4 kolumny na wszystkich ekranach) */}
        <div
          className="mb-12 grid grid-cols-4 border-t border-l border-hairline"
          role="navigation"
          aria-label="Kroki wyceny"
        >
          {STEPS.map((item) => {
            const isCurrent = step === item.num;
            const isPast = step > item.num;
            return (
              <button
                key={item.num}
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => goToStep(item.num)}
                className={`cursor-pointer border-r border-b border-hairline px-1 py-3.5 text-center transition-colors sm:px-5 sm:py-4 sm:text-left ${
                  isCurrent
                    ? 'bg-graphite text-limestone'
                    : isPast
                    ? 'bg-limestone-alt text-graphite hover:bg-hairline/40'
                    : 'bg-limestone text-graphite-muted hover:text-graphite'
                }`}
              >
                <span className="block text-[10px] tracking-[0.14em] uppercase sm:text-[11px]">
                  0{item.num}
                </span>
                <span className="mt-0.5 hidden font-serif text-xl sm:block">{item.label}</span>
                <span className="mt-0.5 block font-serif text-sm sm:hidden">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-12 lg:grid-cols-12">
          {/* Lewa kolumna: kroki wyboru */}
          <div className="lg:col-span-7">
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h3 ref={stepHeading} tabIndex={-1} className="font-serif text-3xl text-graphite">
                    1. Wybierz rodzaj realizacji
                  </h3>
                  <p className="mt-2 text-base text-graphite-muted">
                    Określ główny zakres prac kamieniarskich.
                  </p>
                </div>

                <div className="divide-y divide-hairline border-t border-b border-hairline">
                  {(Object.keys(CATEGORY_LABELS) as RealizationCategory[]).map((catKey) => {
                    const isSelected = category === catKey;
                    return (
                      <button
                        key={catKey}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleCategoryChange(catKey)}
                        className={`flex w-full cursor-pointer items-center justify-between px-5 py-5 text-left transition-colors ${
                          isSelected
                            ? 'border-l-2 border-l-bronze bg-limestone-alt/80'
                            : 'hover:bg-limestone-alt/40'
                        }`}
                      >
                        <div>
                          <span className="block font-serif text-2xl text-graphite">
                            {CATEGORY_LABELS[catKey]}
                          </span>
                          <span className="mt-1 block text-sm text-graphite-muted">
                            {catKey === 'nagrobki' &&
                              'Pomniki pojedyncze, podwójne, grobowce rodzinne i urnowe'}
                            {catKey === 'blaty' &&
                              'Blaty na wymiar z otworami pod zlew i płytę indukcyjną'}
                            {catKey === 'schody' &&
                              'Stopnie wewnętrzne i zewnętrzne, podstopnice oraz parapety'}
                          </span>
                        </div>
                        <span
                          className={`ml-4 shrink-0 text-xs font-medium tracking-[0.14em] uppercase ${
                            isSelected ? 'text-bronze' : 'text-graphite-muted'
                          }`}
                        >
                          {isSelected ? 'Wybrano' : 'Wybierz'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-4">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="cursor-pointer border border-graphite bg-graphite px-8 py-4 text-xs font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:border-bronze hover:bg-bronze"
                  >
                    Dalej: Gabaryt i styl →
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-8">
                <div>
                  <h3 ref={stepHeading} tabIndex={-1} className="font-serif text-3xl text-graphite">
                    2. Określ gabaryt i styl
                  </h3>
                  <p className="mt-2 text-base text-graphite-muted">
                    Wybierz przybliżony wymiar oraz preferowaną linię wzorniczą.
                  </p>
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-medium tracking-[0.16em] uppercase text-bronze">
                    Gabaryt / wariant ({CATEGORY_LABELS[category]})
                  </p>
                  <div className="divide-y divide-hairline border-t border-b border-hairline">
                    {SIZE_OPTIONS[category].map((option) => {
                      const isSelected = sizeId === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setSizeId(option.id)}
                          className={`flex w-full cursor-pointer items-center justify-between px-5 py-4 text-left transition-colors ${
                            isSelected
                              ? 'border-l-2 border-l-bronze bg-limestone-alt/80'
                              : 'hover:bg-limestone-alt/40'
                          }`}
                        >
                          <div>
                            <span className="block font-serif text-2xl text-graphite">
                              {option.label}
                            </span>
                            <span className="mt-0.5 block text-sm text-graphite-muted">
                              {option.detail}
                            </span>
                          </div>
                          <span className="ml-4 shrink-0 text-sm font-medium text-graphite">
                            od {formatCurrency(option.basePrice)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <p className="text-xs font-medium tracking-[0.16em] uppercase text-bronze">
                    Styl wykończenia
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {STYLE_OPTIONS.map((styleOpt) => {
                      const isSelected = style === styleOpt.id;
                      return (
                        <button
                          key={styleOpt.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setStyle(styleOpt.id)}
                          className={`cursor-pointer border p-5 text-left transition-colors ${
                            isSelected
                              ? 'border-graphite bg-limestone-alt'
                              : 'border-hairline hover:border-graphite'
                          }`}
                        >
                          <span className="block font-serif text-2xl text-graphite">
                            {styleOpt.label}
                          </span>
                          <span className="mt-1.5 block text-sm leading-relaxed text-graphite-muted">
                            {styleOpt.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap justify-between gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="cursor-pointer border border-hairline px-6 py-4 text-xs font-medium tracking-[0.14em] uppercase text-graphite hover:border-graphite"
                  >
                    ← Wstecz
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="cursor-pointer border border-graphite bg-graphite px-8 py-4 text-xs font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:border-bronze hover:bg-bronze"
                  >
                    Dalej: Kamień i dodatki →
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-8">
                <div>
                  <h3 ref={stepHeading} tabIndex={-1} className="font-serif text-3xl text-graphite">
                    3. Wybierz odcień kamienia i dodatki
                  </h3>
                  <p className="mt-2 text-base text-graphite-muted">
                    Rodzaj granitu wpływa na cenę materiału, a dodatki uzupełniają zakres prac.
                  </p>
                </div>

                {selectedStoneName && (
                  <div className="flex items-center justify-between border-l-2 border-bronze bg-limestone-alt px-5 py-3.5 text-sm">
                    <span>
                      Wybrany granit ze wzornika:{' '}
                      <strong className="font-medium text-graphite">{selectedStoneName}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedStoneName(null)}
                      className="cursor-pointer text-xs tracking-wider uppercase text-bronze underline"
                    >
                      Wyczyść
                    </button>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-medium tracking-[0.16em] uppercase text-bronze">
                      Klasa kolorystyczna granitu
                    </p>
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent('rygas:open-advisor'))}
                      className="cursor-pointer text-xs tracking-[0.12em] uppercase text-graphite-muted underline hover:text-bronze"
                    >
                      Porównaj kamienie z Doradcą AI →
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(Object.keys(STONE_TONE_MULTIPLIERS) as StoneSelectionKey[]).map((key) => {
                      const item = STONE_TONE_MULTIPLIERS[key];
                      const isSelected = tone === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => {
                            setTone(key);
                            if (key === 'consult') {
                              setSelectedStoneName(null);
                            } else {
                              const matching = GRANITES.find((g) => g.toneKey === key);
                              if (
                                selectedStoneName &&
                                !GRANITES.some(
                                  (g) => g.name === selectedStoneName && g.toneKey === key
                                )
                              ) {
                                setSelectedStoneName(matching ? matching.name : null);
                              }
                            }
                          }}
                          className={`cursor-pointer border p-4 text-left transition-colors ${
                            isSelected
                              ? 'border-graphite bg-limestone-alt'
                              : 'border-hairline hover:border-graphite'
                          }`}
                        >
                          <span className="block font-medium text-graphite">{item.label}</span>
                          <span className="mt-1 block text-xs text-graphite-muted">
                            {item.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <p className="text-xs font-medium tracking-[0.16em] uppercase text-bronze">
                    Prace i elementy dodatkowe
                  </p>
                  <div className="divide-y divide-hairline border-t border-b border-hairline">
                    {availableAddons.map((addon) => {
                      const isChecked = selectedAddons.includes(addon.id);
                      return (
                        <label
                          key={addon.id}
                          className={`flex cursor-pointer items-center justify-between px-5 py-4 transition-colors ${
                            isChecked
                              ? 'border-l-2 border-l-bronze bg-limestone-alt/80'
                              : 'hover:bg-limestone-alt/40'
                          }`}
                        >
                          <span className="flex items-center gap-4">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleAddon(addon.id)}
                              className="h-4 w-4 accent-graphite"
                            />
                            <span className="text-base text-graphite">{addon.label}</span>
                          </span>
                          <span className="ml-4 shrink-0 text-sm font-medium text-graphite">
                            +{formatCurrency(addon.price)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap justify-between gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="cursor-pointer border border-hairline px-6 py-4 text-xs font-medium tracking-[0.14em] uppercase text-graphite hover:border-graphite"
                  >
                    ← Wstecz
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(4)}
                    className="cursor-pointer border border-graphite bg-graphite px-8 py-4 text-xs font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:border-bronze hover:bg-bronze"
                  >
                    Zobacz wynik wyceny →
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-12">
                <div className="border-l-2 border-bronze bg-limestone-alt p-7 md:p-8">
                  <h3 ref={stepHeading} tabIndex={-1} className="font-sans text-xs font-medium tracking-[0.18em] uppercase text-bronze">
                    Orientacyjny koszt brutto
                  </h3>
                  <p className="mt-3 font-serif text-4xl text-graphite md:text-5xl">
                    {formatCurrency(priceRange.min)} – {formatCurrency(priceRange.max)}
                  </p>
                  <p className="mt-3 text-base leading-relaxed text-graphite-muted">
                    Wycena obejmuje tolerancję ±10% zaokrągloną do pełnych 100 zł. Ostateczną kwotę potwierdzamy po bezpłatnym pomiarze i obejrzeniu wybranych płyt w pracowni.
                  </p>
                </div>

                {/* Skrót do wysuwanego Doradcy AI */}
                <div className="flex flex-col justify-between gap-4 border-t border-b border-hairline py-6 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-medium tracking-[0.16em] uppercase text-bronze">
                      Konsultacja online
                    </p>
                    <p className="mt-1 font-serif text-2xl text-graphite">
                      Masz pytania o ten kamień lub wykończenie?
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent('rygas:open-advisor'))}
                    className="shrink-0 cursor-pointer border border-graphite px-6 py-3 text-xs font-medium tracking-[0.14em] uppercase text-graphite transition-colors hover:bg-graphite hover:text-limestone"
                  >
                    Otwórz Doradcę AI →
                  </button>
                </div>

                {/* Dopasowane realizacje z gallery.ts */}
                <div>
                  <h3 className="font-serif text-3xl text-graphite">
                    Inspiracje do Twojego projektu
                  </h3>
                  <p className="mt-1 text-sm text-graphite-muted">
                    Przykładowe zastosowania z wybranej kategorii.
                  </p>
                  <div className="mt-6 grid gap-6 sm:grid-cols-3">
                    {matchedRealizations.map((item) => (
                      <div key={item.image} className="border-b border-hairline pb-4">
                        <div className="photo-frame mb-3">
                          <img src={`/images/katalog/${item.image}-480.webp`} alt={item.alt} loading="lazy"
                            className="aspect-[4/3] w-full object-cover" width="480" height="360" />
                        </div>
                        <p className="text-[11px] tracking-[0.14em] uppercase text-bronze">
                          {item.categoryLabel}
                        </p>
                        <h4 className="mt-1 font-serif text-xl text-graphite">{item.title}</h4>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Formularz kontaktowy (tryb demo) */}
                <div className="border-t border-hairline pt-8">
                  <h3 className="font-serif text-3xl text-graphite">
                    Podsumowanie wstępnej wyceny
                  </h3>
                  <p className="mt-1 text-sm text-graphite-muted">
                    Formularz demo pokazuje podsumowanie na ekranie. Zapytanie przekażesz pracowni pod numerem{' '}
                    <a href={COMPANY.phoneHref} className="text-graphite underline">
                      {COMPANY.phone}
                    </a>
                    .
                  </p>

                  {demoSubmitted ? (
                    <div className="mt-6 border-l-2 border-bronze bg-limestone-alt p-6">
                      <p ref={demoSummaryHeading} tabIndex={-1} className="text-xs font-medium tracking-[0.16em] uppercase text-bronze">
                        Tryb demo · Twoje podsumowanie
                      </p>
                      <p className="mt-2 font-serif text-2xl wrap-anywhere text-graphite">
                        Dziękujemy, {clientName.trim()}.
                      </p>
                      <p className="mt-2 text-base text-graphite-muted">
                        Twoja konfiguracja ({CATEGORY_LABELS[category]}, {currentSize.label}, widełki{' '}
                        {formatCurrency(priceRange.min)} – {formatCurrency(priceRange.max)}) jest gotowa. Aby umówić pomiar, zadzwoń pod{' '}
                        <a href={COMPANY.phoneHref} className="font-medium text-graphite underline">
                          {COMPANY.phone}
                        </a>
                        .
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          focusDemoResult.current = true;
                          setDemoSubmitted(false);
                        }}
                        className="mt-4 min-h-11 cursor-pointer border border-graphite px-4 py-2 text-xs tracking-[0.12em] uppercase text-graphite"
                      >
                        Edytuj dane
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleDemoSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="calc-client-name"
                          className="mb-1.5 block text-xs tracking-[0.14em] uppercase text-graphite-muted"
                        >
                          Imię i nazwisko *
                        </label>
                        <input
                          id="calc-client-name"
                          ref={clientNameInput}
                          type="text"
                          autoComplete="name"
                          required
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          placeholder="np. Jan Kowalski"
                          className="w-full border border-hairline bg-limestone px-4 py-3 text-base text-graphite focus:border-graphite focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="calc-client-phone"
                          className="mb-1.5 block text-xs tracking-[0.14em] uppercase text-graphite-muted"
                        >
                          Telefon kontaktowy *
                        </label>
                        <input
                          id="calc-client-phone"
                          type="tel"
                          autoComplete="tel"
                          required
                          value={clientPhone}
                          onChange={(e) => setClientPhone(e.target.value)}
                          placeholder="np. 600 000 000"
                          className="w-full border border-hairline bg-limestone px-4 py-3 text-base text-graphite focus:border-graphite focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="calc-client-city"
                          className="mb-1.5 block text-xs tracking-[0.14em] uppercase text-graphite-muted"
                        >
                          Miejscowość (np. Lubomierz, Gryfów Śl., Jelenia Góra)
                        </label>
                        <input
                          id="calc-client-city"
                          type="text"
                          autoComplete="address-level2"
                          value={clientCity}
                          onChange={(e) => setClientCity(e.target.value)}
                          placeholder="Gdzie planowana jest realizacja?"
                          className="w-full border border-hairline bg-limestone px-4 py-3 text-base text-graphite focus:border-graphite focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="calc-client-note"
                          className="mb-1.5 block text-xs tracking-[0.14em] uppercase text-graphite-muted"
                        >
                          Dodatkowe uwagi
                        </label>
                        <textarea
                          id="calc-client-note"
                          rows={3}
                          value={clientNote}
                          onChange={(e) => setClientNote(e.target.value)}
                          placeholder="Np. preferowany termin montażu, kształt tablicy lub grubość blatu..."
                          className="w-full border border-hairline bg-limestone px-4 py-3 text-base text-graphite focus:border-graphite focus:outline-none"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 sm:col-span-2">
                        <button
                          type="button"
                          onClick={() => goToStep(3)}
                          className="cursor-pointer border border-hairline px-6 py-4 text-xs font-medium tracking-[0.14em] uppercase text-graphite hover:border-graphite"
                        >
                          ← Wstecz
                        </button>
                        <button
                          type="submit"
                          className="cursor-pointer border border-graphite bg-graphite px-8 py-4 text-xs font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:border-bronze hover:bg-bronze"
                        >
                          Pokaż podsumowanie
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Prawa kolumna: stałe podsumowanie i widełki brutto na żywo (desktop) */}
          <aside className="lg:col-span-5">
            <div className="border border-hairline bg-limestone-alt p-8 lg:sticky lg:top-[calc(var(--site-header-height)+1rem)]">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-bronze">
                Podsumowanie na żywo
              </p>

              <div className="mt-4 border-b border-hairline pb-6">
                <span className="block text-sm text-graphite-muted">
                  Szacowane widełki brutto
                </span>
                <p className="tabular-nums mt-2 font-serif text-4xl text-graphite md:text-[2.65rem]">
                  {formatCurrency(priceRange.min)} – {formatCurrency(priceRange.max)}
                </p>
              </div>

              <dl className="mt-6 space-y-4 text-sm">
                <div className="flex justify-between gap-4 border-b border-hairline pb-3">
                  <dt className="text-graphite-muted">Kategoria</dt>
                  <dd className="text-right font-medium text-graphite">
                    {CATEGORY_LABELS[category]}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-hairline pb-3">
                  <dt className="text-graphite-muted">Gabaryt</dt>
                  <dd className="text-right font-medium text-graphite">{currentSize.label}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-hairline pb-3">
                  <dt className="text-graphite-muted">Styl</dt>
                  <dd className="text-right font-medium capitalize text-graphite">{style}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-hairline pb-3">
                  <dt className="text-graphite-muted">Kamień</dt>
                  <dd className="text-right font-medium text-graphite">
                    {selectedStoneName
                      ? `${selectedStoneName} (${STONE_TONE_MULTIPLIERS[tone].label.split(' ')[1]})`
                      : STONE_TONE_MULTIPLIERS[tone].label}
                  </dd>
                </div>
                <div className="border-b border-hairline pb-3">
                  <dt className="text-graphite-muted">Wybrane dodatki</dt>
                  <dd className="mt-2 space-y-1 text-graphite">
                    {selectedAddons.length === 0 ? (
                      <span className="text-graphite-muted">Brak wybranych dodatków</span>
                    ) : (
                      availableAddons
                        .filter((a) => selectedAddons.includes(a.id))
                        .map((a) => (
                          <div key={a.id} className="flex justify-between gap-2">
                            <span>· {a.label}</span>
                            <span className="shrink-0">+{formatCurrency(a.price)}</span>
                          </div>
                        ))
                    )}
                  </dd>
                </div>
              </dl>

              <div className="mt-8 space-y-3">
                <a
                  href={COMPANY.phoneHref}
                  className="block w-full border border-graphite bg-graphite py-4 text-center text-xs font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:border-bronze hover:bg-bronze"
                >
                  Zadzwoń i potwierdź wycenę: {COMPANY.phone}
                </a>
                <p className="text-center text-xs text-graphite-muted">
                  Pasiecznik 2 · {COMPANY.hours}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
