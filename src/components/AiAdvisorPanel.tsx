import React, { useState } from 'react';
import { COMPANY } from '../data/company';
import type { RealizationCategory } from '../data/gallery';
import AdvisorQuickQuestions from './AdvisorQuickQuestions';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AdvisorContextPayload {
  category: RealizationCategory;
  categoryLabel: string;
  sizeLabel: string;
  style: string;
  stoneLabel: string;
  selectedStoneName: string | null;
  addons: string[];
  priceMin: number;
  priceMax: number;
}

const formatCurrency = (value: number) =>
  value.toLocaleString('pl-PL').replace(/\s/g, ' ') + ' zł';

export default function AiAdvisorPanel({ context }: { context: AdvisorContextPayload }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
            categoryLabel: context.categoryLabel,
            sizeLabel: context.sizeLabel,
            style: context.style,
            stoneLabel: context.stoneLabel,
            selectedStoneName: context.selectedStoneName,
            addons: context.addons,
            priceMin: context.priceMin,
            priceMax: context.priceMax,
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  return (
    <div
      data-ai-advisor-slot="poziom-2"
      className="border-t border-b border-hairline bg-limestone-alt/50 py-8"
    >
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-bronze">
            Konsultacja online · Doradca AI
          </p>
          <h4 className="mt-1.5 font-serif text-2xl text-graphite md:text-3xl">
            Zapytaj o dobór granitu, wykończenie i detale
          </h4>
          <p className="mt-1.5 text-sm text-graphite-muted">
            Kontekst: {context.categoryLabel} · {context.sizeLabel}
            {context.selectedStoneName ? ` · ${context.selectedStoneName}` : ''} (
            {formatCurrency(context.priceMin)} – {formatCurrency(context.priceMax)})
          </p>
        </div>

        <button
          type="button"
          id="ai-advisor-trigger"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className="shrink-0 cursor-pointer border border-graphite bg-graphite px-6 py-3.5 text-xs font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:border-bronze hover:bg-bronze"
        >
          {isOpen ? 'Zwiń doradcę' : 'Otwórz Doradcę AI →'}
        </button>
      </div>

      {isOpen && (
        <div className="mt-8 space-y-6 border-t border-hairline pt-6">
          {/* Szybkie pytania dopasowane do kategorii */}
          <div className="flex flex-wrap items-center justify-between gap-3">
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
                Wyczyść rozmowę
              </button>
            )}
          </div>

          <AdvisorQuickQuestions
            category={context.category}
            isLoading={isLoading}
            onAsk={(question) => void sendQuestion(question)}
          />

          {/* Historia rozmowy bez zagnieżdżonego scrolla na mobile */}
          {(messages.length > 0 || isLoading) && (
            <div aria-live="polite" className="space-y-4 border-t border-hairline pt-5">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`border-l-2 py-2 pl-4 ${
                    msg.role === 'user'
                      ? 'border-hairline text-graphite-muted'
                      : 'border-bronze bg-limestone p-4 text-graphite'
                  }`}
                >
                  <p className="mb-1 text-[11px] font-medium tracking-[0.14em] uppercase text-bronze">
                    {msg.role === 'user' ? 'Twoje pytanie' : 'Doradca pracowni Rygas'}
                  </p>
                  <p className="whitespace-pre-line text-sm leading-relaxed md:text-base">
                    {msg.content}
                  </p>
                </div>
              ))}
              {isLoading && (
                <div className="border-l-2 border-hairline py-2 pl-4 text-sm text-graphite-muted">
                  Doradca analizuje konfigurację i przygotowuje odpowiedź…
                </div>
              )}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="border-l-2 border-bronze bg-limestone p-4 text-sm text-graphite"
            >
              {error}
            </div>
          )}

          {/* Pole wpisywania pytania */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="ai-advisor-input" className="sr-only">
              Pytanie do Doradcy AI
            </label>
            <input
              id="ai-advisor-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              placeholder="Zadaj pytanie o kamień, wymiary, montaż lub pielęgnację..."
              className="flex-1 border border-hairline bg-limestone px-4 py-3.5 text-base text-graphite focus:border-graphite focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="cursor-pointer border border-graphite bg-graphite px-7 py-3.5 text-xs font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:border-bronze hover:bg-bronze disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? 'Wysyłanie…' : 'Zapytaj →'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
