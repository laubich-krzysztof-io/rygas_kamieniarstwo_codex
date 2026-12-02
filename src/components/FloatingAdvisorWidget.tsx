import React, { useEffect, useMemo, useRef, useState } from 'react';
import { COMPANY } from '../data/company';
import type { RealizationCategory } from '../data/gallery';
import { GRANITES } from '../data/granites';
import { CATEGORY_LABELS, SIZE_OPTIONS, STONE_TONE_MULTIPLIERS } from '../data/pricingConfig';
import type { AdvisorContextPayload } from './AiAdvisorPanel';
import AdvisorQuickQuestions from './AdvisorQuickQuestions';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const DEFAULT_CONTEXT: AdvisorContextPayload = {
  category: 'nagrobki',
  categoryLabel: CATEGORY_LABELS.nagrobki,
  sizeLabel: SIZE_OPTIONS.nagrobki[0].label,
  style: 'klasyczny',
  stoneLabel: STONE_TONE_MULTIPLIERS.light.label,
  selectedStoneName: 'Strzegom',
  addons: ['Pomiar na miejscu i profesjonalny montaż'],
  priceMin: 5000,
  priceMax: 6100,
};

const HOVER_HINTS: Record<RealizationCategory, string> = {
  nagrobki: 'Dobór kamienia i liternictwa →',
  blaty: 'Poler, satyna czy otwory? →',
  schody: 'Płomieniowanie i montaż →',
};

const formatCurrency = (value: number) =>
  value.toLocaleString('pl-PL').replace(/\s/g, ' ') + ' zł';

declare global {
  interface Window {
    __rygasCalcContext?: AdvisorContextPayload;
  }
}

export default function FloatingAdvisorWidget() {
  const [context, setContext] = useState<AdvisorContextPayload>(DEFAULT_CONTEXT);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pricePulse, setPricePulse] = useState(false);
  const prevPriceRef = useRef<string>(`${DEFAULT_CONTEXT.priceMin}-${DEFAULT_CONTEXT.priceMax}`);
  const chatBodyRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const closeAdvisor = () => {
    dialogRef.current?.close();
    setIsOpen(false);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    dialog.showModal();

    const viewport = window.visualViewport;
    if (!viewport) return;
    const updateViewport = () => {
      if (viewport.scale !== 1) return;
      dialog.style.setProperty('--chat-height', `${viewport.height}px`);
      dialog.style.setProperty('--chat-top', `${viewport.offsetTop}px`);
    };
    updateViewport();
    viewport.addEventListener('resize', updateViewport);
    viewport.addEventListener('scroll', updateViewport);
    return () => {
      viewport.removeEventListener('resize', updateViewport);
      viewport.removeEventListener('scroll', updateViewport);
      dialog.style.removeProperty('--chat-height');
      dialog.style.removeProperty('--chat-top');
    };
  }, [isOpen]);

  useEffect(() => {
    const body = chatBodyRef.current;
    if (isOpen && body && messages.length > 0) {
      body.scrollTop = body.scrollHeight;
    }
  }, [isOpen, messages, isLoading, error]);

  const activeGranite = useMemo(() => {
    if (!context.selectedStoneName) return GRANITES[0];
    return (
      GRANITES.find(
        (g) => g.name.toLowerCase() === context.selectedStoneName?.toLowerCase()
      ) ?? GRANITES[0]
    );
  }, [context.selectedStoneName]);

  const sendQuestion = async (
    questionText: string,
    overrideContext?: AdvisorContextPayload
  ) => {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

    const activeCtx = overrideContext ?? context;
    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setError(null);
    setIsLoading(true);
    if (!isOpen) setIsOpen(true);

    try {
      const response = await fetch('/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages,
          context: {
            categoryLabel: activeCtx.categoryLabel,
            sizeLabel: activeCtx.sizeLabel,
            style: activeCtx.style,
            stoneLabel: activeCtx.stoneLabel,
            selectedStoneName: activeCtx.selectedStoneName,
            addons: activeCtx.addons,
            priceMin: activeCtx.priceMin,
            priceMax: activeCtx.priceMax,
          },
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };

      if (!response.ok || !data.reply) {
        setError(data.error ?? 'Nie udało się uzyskać odpowiedzi od Doradcy AI.');
        return;
      }

      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply! }]);
    } catch {
      setError('Błąd połączenia z serwerem. Spróbuj ponownie lub zadzwoń: 691 172 604.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (window.__rygasCalcContext) {
      setContext(window.__rygasCalcContext);
      prevPriceRef.current = `${window.__rygasCalcContext.priceMin}-${window.__rygasCalcContext.priceMax}`;
    }

    const onCalcUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<AdvisorContextPayload>;
      if (customEvent.detail) {
        const nextKey = `${customEvent.detail.priceMin}-${customEvent.detail.priceMax}`;
        if (nextKey !== prevPriceRef.current) {
          prevPriceRef.current = nextKey;
          setPricePulse(true);
          window.setTimeout(() => setPricePulse(false), 750);
        }
        setContext(customEvent.detail);
      }
    };

    const onOpenAdvisor = () => {
      setIsOpen(true);
    };

    const onAskAboutStone = (event: Event) => {
      const customEvent = event as CustomEvent<{ stoneName?: string; finish?: string }>;
      const stoneName = customEvent.detail?.stoneName;
      const finish = customEvent.detail?.finish;
      setIsOpen(true);
      if (stoneName) {
        const updatedCtx = { ...context, selectedStoneName: stoneName };
        setContext(updatedCtx);
        const finishNote = finish ? ` w wykończeniu „${finish}”` : '';
        void sendQuestion(
          `Opowiedz krótko o właściwościach granitu ${stoneName}${finishNote} i do jakich realizacji w naszym regionie sprawdza się najlepiej.`,
          updatedCtx
        );
      }
    };

    window.addEventListener('rygas:calc-updated', onCalcUpdate);
    window.addEventListener('rygas:open-advisor', onOpenAdvisor);
    window.addEventListener('rygas:ask-about-stone', onAskAboutStone);

    return () => {
      window.removeEventListener('rygas:calc-updated', onCalcUpdate);
      window.removeEventListener('rygas:open-advisor', onOpenAdvisor);
      window.removeEventListener('rygas:ask-about-stone', onAskAboutStone);
    };
  }, [context, messages, isLoading, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const hoverSubline = context.selectedStoneName
    ? `Zapytaj o ${context.selectedStoneName} →`
    : HOVER_HINTS[context.category];

  return (
    <>
      {/* Desktop: Podwójny słupek po prawej stronie z żywym próbnikiem kamienia */}
      <div className="fixed top-1/2 right-0 z-40 hidden -translate-y-1/2 flex-col items-end gap-2 md:flex">
        <a
          href="#wycena"
          className={`group flex items-center border-y border-l bg-limestone-alt text-graphite transition-colors duration-300 hover:border-graphite ${
            pricePulse ? 'border-bronze' : 'border-hairline'
          }`}
          aria-label={`Przejdź do wyceny: ${formatCurrency(context.priceMin)} – ${formatCurrency(context.priceMax)}`}
        >
          <span className="flex w-11 flex-col items-center justify-center gap-1.5 py-3.5">
            <span
              className="h-4 w-4 border border-hairline"
              style={{ background: activeGranite.textureStyle }}
              title={activeGranite.name}
            />
            <span className="text-[9px] font-medium tracking-[0.18em] uppercase text-bronze">
              PLN
            </span>
          </span>
          <span className="max-w-0 overflow-hidden whitespace-nowrap border-l border-transparent text-left transition-all duration-300 ease-out group-hover:max-w-[240px] group-hover:border-hairline group-hover:px-4 group-hover:py-3">
            <span className="block text-[10px] tracking-[0.14em] uppercase text-graphite-muted">
              {activeGranite.name} · Widełki
            </span>
            <span className="tabular-nums font-serif text-lg text-graphite">
              {formatCurrency(context.priceMin)} – {formatCurrency(context.priceMax)}
            </span>
          </span>
        </a>

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Otwórz Doradcę AI"
          aria-expanded={isOpen}
          className="group flex cursor-pointer items-center border-y border-l border-bronze bg-graphite text-limestone"
        >
          <span className="flex w-11 flex-col items-center justify-center gap-2.5 py-5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping bg-bronze opacity-60"></span>
              <span className="relative inline-flex h-2 w-2 bg-bronze"></span>
            </span>
            <span
              className="text-[11px] font-medium tracking-[0.2em] uppercase"
              style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
            >
              Doradca
            </span>
          </span>
          <span className="max-w-0 overflow-hidden whitespace-nowrap border-l border-transparent text-left transition-all duration-300 ease-out group-hover:max-w-[250px] group-hover:border-bronze/40 group-hover:px-5 group-hover:py-4">
            <span className="block text-[10px] tracking-[0.16em] uppercase text-[#CBB490]">
              Asystent AI pracowni
            </span>
            <span className="font-serif text-xl text-limestone">{hoverSubline}</span>
          </span>
        </button>
      </div>

      {/* Mobile: dyskretny uchwyt nad dolnym paskiem */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className="fixed right-4 bottom-20 z-40 flex min-h-11 cursor-pointer items-center gap-2.5 border border-bronze bg-graphite px-4 py-2.5 text-xs font-medium tracking-[0.14em] uppercase text-limestone md:hidden"
      >
        <span className="h-2 w-2 bg-bronze"></span>
        <span>Doradca AI</span>
      </button>

      {/* Wysuwany panel boczny (Drawer) z Doradcą AI */}
      <dialog
        ref={dialogRef}
        aria-label="Doradca AI Kamieniarstwo Marcin Rygas"
        onCancel={(event) => {
          event.preventDefault();
          closeAdvisor();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeAdvisor();
        }}
        className="fixed top-[var(--chat-top,0px)] right-0 bottom-auto left-auto m-0 h-[var(--chat-height,100dvh)] max-h-none w-full max-w-md flex-col overflow-y-auto overscroll-contain border-l border-graphite bg-limestone text-graphite open:flex backdrop:bg-graphite/45"
      >
        <div className="shrink-0 border-b border-hairline px-4 py-3 sm:px-6 sm:py-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div
                className="mt-1 h-11 w-11 shrink-0 border border-hairline"
                style={{ background: activeGranite.textureStyle }}
                title={`Wybrany kamień: ${activeGranite.name}`}
              />
              <div>
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-bronze">
                  Doradca AI · Pracownia Rygas
                </p>
                <h3 className="mt-0.5 font-serif text-2xl text-graphite md:text-3xl">
                  Konsultacja online
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={closeAdvisor}
              aria-label="Zamknij Doradcę AI"
              className="min-h-[44px] min-w-[44px] cursor-pointer border border-hairline px-3 py-1.5 text-lg leading-none text-graphite transition-colors hover:border-graphite hover:bg-graphite hover:text-limestone"
            >
              ×
            </button>
          </div>

          {/* Pasek kontekstu aktywnego w szufladzie */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-hairline pt-3 text-[11px] text-graphite-muted">
            <span className="border border-hairline bg-limestone-alt px-2.5 py-1 text-graphite">
              {context.categoryLabel}
            </span>
            <span className="border border-hairline bg-limestone-alt px-2.5 py-1 text-graphite">
              {activeGranite.name}
            </span>
            <a
              href="#wycena"
              onClick={closeAdvisor}
              className="tabular-nums border border-hairline bg-limestone-alt px-2.5 py-1 text-graphite hover:border-graphite"
            >
              {formatCurrency(context.priceMin)} – {formatCurrency(context.priceMax)}
            </a>
          </div>
        </div>

        <div ref={chatBodyRef} className="min-h-16 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-6">
          <div>
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <p className="text-[11px] tracking-[0.16em] uppercase text-graphite-muted">
                Szybkie pytania
              </p>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMessages([]);
                    setError(null);
                  }}
                  className="cursor-pointer text-xs tracking-[0.12em] uppercase text-graphite-muted underline hover:text-graphite"
                >
                  Wyczyść
                </button>
              )}
            </div>
            <AdvisorQuickQuestions
              category={context.category}
              isLoading={isLoading}
              onAsk={(question) => void sendQuestion(question)}
            />
          </div>

          {messages.length === 0 && !isLoading && (
            <div className="border-l-2 border-bronze bg-limestone-alt p-4 text-sm leading-relaxed text-graphite-muted">
              Zapytaj o dobór granitu z naszego wzornika, odporność na mróz, wykończenie (poler, satyna, płomieniowanie) lub szczegóły montażu.
            </div>
          )}

          <div aria-live="polite" className="space-y-4">
            {messages.map((msg, index) => {
              const isLastAssistant =
                msg.role === 'assistant' && index === messages.length - 1 && !isLoading;
              return (
                <div key={index}>
                  <div
                    className={`border-l-2 py-2 pl-4 ${
                      msg.role === 'user'
                        ? 'border-hairline text-graphite-muted'
                        : 'border-bronze bg-limestone-alt p-4 text-graphite'
                    }`}
                  >
                    <p className="mb-1 text-[11px] font-medium tracking-[0.14em] uppercase text-bronze">
                      {msg.role === 'user' ? 'Twoje pytanie' : 'Doradca pracowni Rygas'}
                    </p>
                    <p className="whitespace-pre-line wrap-anywhere text-sm leading-relaxed">{msg.content}</p>
                  </div>

                  {isLastAssistant && (
                    <div className="mt-2.5 flex flex-wrap gap-4 pl-4 text-[11px] tracking-[0.12em] uppercase">
                      <a
                        href="#wycena"
                        onClick={closeAdvisor}
                        className="text-graphite underline hover:text-bronze"
                      >
                        Dopasuj w wycenie →
                      </a>
                      <a
                        href={COMPANY.phoneHref}
                        className="tabular-nums text-bronze underline hover:text-graphite"
                      >
                        Zadzwoń: {COMPANY.phone}
                      </a>
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="border-l-2 border-bronze/50 bg-limestone-alt p-4">
                <p className="mb-2.5 text-[11px] font-medium tracking-[0.14em] uppercase text-bronze">
                  Doradca analizuje zapytanie…
                </p>
                <div className="space-y-2">
                  <div className="h-2.5 w-4/5 animate-pulse bg-hairline"></div>
                  <div className="h-2.5 w-full animate-pulse bg-hairline"></div>
                  <div className="h-2.5 w-2/3 animate-pulse bg-hairline"></div>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div role="alert" className="border-l-2 border-bronze bg-limestone-alt p-4 text-sm text-graphite">
              {error}
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-hairline bg-limestone p-4 sm:p-5">
          <form onSubmit={handleSubmit}>
            <label htmlFor="drawer-ai-input" className="sr-only">
              Zadaj pytanie Doradcy AI
            </label>
            <div className="flex gap-2">
              <input
                id="drawer-ai-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
                placeholder="Wpisz pytanie o kamień lub montaż..."
                className="min-w-0 flex-1 border border-hairline bg-limestone px-3 py-3 text-base text-graphite focus:border-graphite focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="shrink-0 cursor-pointer border border-graphite bg-graphite px-3 py-3 text-xs font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:border-bronze hover:bg-bronze disabled:cursor-not-allowed disabled:opacity-50 sm:px-5"
              >
                {isLoading ? '…' : 'Zapytaj'}
              </button>
            </div>
          </form>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-graphite-muted">
            <a
              href="#wycena"
              onClick={closeAdvisor}
              className="tracking-[0.1em] uppercase hover:text-graphite"
            >
              Przejdź do wyceny ↑
            </a>
            <a
              href={COMPANY.phoneHref}
              className="tabular-nums font-medium tracking-[0.08em] text-graphite hover:text-bronze"
            >
              Tel. {COMPANY.phone}
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
