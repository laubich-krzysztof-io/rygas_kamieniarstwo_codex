import React, { useEffect, useRef, useState } from 'react';
import { COMPANY } from '../data/company';
import type { RealizationCategory } from '../data/gallery';
import { GRANITES } from '../data/granites';
import type { AdvisorContextPayload } from './AiAdvisorPanel';
import AdvisorQuickQuestions from './AdvisorQuickQuestions';
import '../styles/advisor.css';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface CategoryPage {
  title: string;
  priceCategory?: RealizationCategory;
  questions?: string[];
}

interface Props {
  categoryPage?: CategoryPage;
  quoteHref?: string;
  quoteLabel?: string;
}

const formatCurrency = (value: number) =>
  value.toLocaleString('pl-PL').replace(/\s/g, ' ') + ' zł';

function AdvisorMark() {
  return (
    <span className="advisor-mark" aria-hidden="true">
      <span className="advisor-mark__bubble">
        <span /><span /><span />
      </span>
    </span>
  );
}

declare global {
  interface Window {
    __rygasCalcContext?: AdvisorContextPayload;
  }
}

export default function FloatingAdvisorWidget({ categoryPage, quoteHref = '#wycena', quoteLabel = 'Przejdź do wyceny' }: Props) {
  const [context, setContext] = useState<AdvisorContextPayload | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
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

  const activeGranite = GRANITES.find((stone) => stone.name === context?.selectedStoneName);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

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
            ...context,
            categoryLabel: categoryPage?.title ?? context?.categoryLabel,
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
      setError(`Błąd połączenia z serwerem. Spróbuj ponownie lub zadzwoń: ${COMPANY.phone}.`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (window.__rygasCalcContext) {
      setContext(window.__rygasCalcContext);
    }

    const onCalcUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<AdvisorContextPayload>;
      if (customEvent.detail) {
        setContext(customEvent.detail);
      }
    };

    const onOpenAdvisor = () => {
      setIsOpen(true);
    };

    window.addEventListener('rygas:calc-updated', onCalcUpdate);
    window.addEventListener('rygas:open-advisor', onOpenAdvisor);
    return () => {
      window.removeEventListener('rygas:calc-updated', onCalcUpdate);
      window.removeEventListener('rygas:open-advisor', onOpenAdvisor);
    };
  }, []);

  useEffect(() => {
    const onAskAboutStone = (event: Event) => {
      const customEvent = event as CustomEvent<{ stoneName?: string; finish?: string }>;
      const stoneName = customEvent.detail?.stoneName;
      const finish = customEvent.detail?.finish;
      setIsOpen(true);
      if (stoneName) {
        setContext((current) => current && { ...current, selectedStoneName: stoneName });
        const finishNote = finish ? ` w wykończeniu „${finish}”` : '';
        setInput(`Gdzie sprawdzi się granit ${stoneName}${finishNote}?`);
      }
    };

    window.addEventListener('rygas:ask-about-stone', onAskAboutStone);
    return () => window.removeEventListener('rygas:ask-about-stone', onAskAboutStone);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        aria-label="Doradca AI — otwórz rozmowę"
        aria-expanded={isOpen}
        aria-controls="advisor-drawer"
        className="advisor-launcher"
      >
        <AdvisorMark />
        Doradca AI
      </button>

      {/* Wysuwany panel boczny (Drawer) z Doradcą AI */}
      <dialog
        ref={dialogRef}
        id="advisor-drawer"
        aria-labelledby="advisor-title"
        aria-describedby="advisor-disclosure"
        onCancel={(event) => {
          event.preventDefault();
          closeAdvisor();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeAdvisor();
        }}
        className="advisor-drawer fixed top-[var(--chat-top,0px)] right-0 bottom-auto left-auto m-0 h-[var(--chat-height,100dvh)] max-h-none w-full max-w-md flex-col overflow-y-auto overscroll-contain border-l border-graphite bg-limestone text-graphite open:flex backdrop:bg-graphite/45"
      >
        <div className="shrink-0 border-b border-hairline px-4 py-3 sm:px-6 sm:py-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <AdvisorMark />
              <div>
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-bronze">
                  Pracownia Rygas
                </p>
                <h2 id="advisor-title" className="mt-0.5 font-serif text-2xl text-graphite md:text-3xl">
                  Doradca AI
                </h2>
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

          <p id="advisor-disclosure" className="mt-3 border-l-2 border-bronze bg-limestone-alt px-3 py-2 text-sm leading-snug text-graphite">
            Rozmawiasz z programem AI. Odpowiedzi są generowane automatycznie.
          </p>

          {/* Pasek kontekstu aktywnego w szufladzie */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-hairline pt-3 text-[11px] text-graphite-muted">
            {(categoryPage || context) && <span className="border border-hairline bg-limestone-alt px-2.5 py-1 text-graphite">
              {categoryPage?.title ?? context?.categoryLabel}
            </span>}
            {activeGranite && <span className="border border-hairline bg-limestone-alt px-2.5 py-1 text-graphite">
              {activeGranite.name}
            </span>}
            {context && <a
              href={quoteHref}
              onClick={closeAdvisor}
              className="tabular-nums border border-hairline bg-limestone-alt px-2.5 py-1 text-graphite hover:border-graphite"
            >
              {formatCurrency(context.priceMin)} – {formatCurrency(context.priceMax)}
            </a>}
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
              category={categoryPage?.priceCategory ?? context?.category}
              pageQuestions={categoryPage?.questions}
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
                      {msg.role === 'user' ? 'Twoje pytanie' : 'Doradca AI'}
                    </p>
                    <p className="whitespace-pre-line wrap-anywhere text-sm leading-relaxed">{msg.content}</p>
                  </div>

                  {isLastAssistant && (
                    <div className="mt-2.5 flex flex-wrap gap-4 pl-4 text-[11px] tracking-[0.12em] uppercase">
                      <a
                        href={quoteHref}
                        onClick={closeAdvisor}
                        className="text-graphite underline hover:text-bronze"
                      >
                        {quoteLabel} →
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
                placeholder="Wpisz pytanie…"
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
              href={quoteHref}
              onClick={closeAdvisor}
              className="tracking-[0.1em] uppercase hover:text-graphite"
            >
              {quoteLabel} →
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
