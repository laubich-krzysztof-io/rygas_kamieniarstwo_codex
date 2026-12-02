import React, { useEffect, useState } from 'react';
import { GALLERY_ITEMS, type GalleryItem } from '../data/gallery';

type FilterType = 'all' | 'nagrobki' | 'blaty-schody';

const FILTERS: { id: FilterType; label: string }[] = [
  { id: 'all', label: 'Wszystkie' },
  { id: 'nagrobki', label: 'Nagrobki' },
  { id: 'blaty-schody', label: 'Blaty i schody' },
];

export default function GallerySection() {
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [missingImages, setMissingImages] = useState<Record<string, boolean>>({});

  const filteredItems =
    activeFilter === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.filterGroup === activeFilter);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedItem(null);
      }
    };
    if (selectedItem) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItem]);

  const handleUseInCalculator = (item: GalleryItem) => {
    window.dispatchEvent(
      new CustomEvent('rygas:select-realization', {
        detail: {
          category: item.category,
          style: item.style,
          toneKey: item.toneKey,
          stoneId: item.stoneId,
          stoneName: item.stoneName,
        },
      })
    );
    setSelectedItem(null);
    const target = document.getElementById('wycena');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="realizacje" className="border-b border-hairline py-24">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="mb-14 flex flex-col justify-between gap-8 border-b border-hairline pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="mb-3 text-xs font-medium tracking-[0.2em] uppercase text-bronze">
              Portfolio pracowni
            </p>
            <h2 className="font-serif text-4xl text-graphite md:text-5xl">
              Wybrane realizacje z regionu
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtr realizacji">
            {FILTERS.map((filter) => {
              const isActive = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`cursor-pointer border px-5 py-2.5 text-xs font-medium tracking-[0.14em] uppercase transition-colors ${
                    isActive
                      ? 'border-graphite bg-graphite text-limestone'
                      : 'border-hairline bg-transparent text-graphite-muted hover:border-graphite hover:text-graphite'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymetryczna siatka redakcyjna */}
        <div className="grid gap-x-10 gap-y-14 md:grid-cols-12">
          {filteredItems.map((item, index) => {
            const isWide = index % 4 === 0 || index % 4 === 3;
            const colClass = isWide ? 'md:col-span-7' : 'md:col-span-5';
            const aspectClass = isWide ? 'aspect-[16/10]' : 'aspect-[4/3]';
            const isMissing = missingImages[item.id];

            return (
              <article key={item.id} className={`${colClass} flex flex-col`}>
                <button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="group block w-full cursor-pointer text-left focus:outline-none"
                >
                  <div
                    className={`stone-placeholder-frame ${aspectClass} w-full transition-colors group-hover:border-graphite`}
                    style={{ background: item.placeholderTone }}
                  >
                    {!isMissing && (
                      <img
                        src={item.image}
                        alt={`${item.title} — ${item.location}`}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                        loading="lazy"
                        onError={() =>
                          setMissingImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                      />
                    )}
                    <div className="relative z-10 flex h-full w-full flex-col justify-between p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="border border-hairline bg-limestone/90 px-2.5 py-1 text-[11px] tracking-[0.14em] uppercase text-graphite">
                          {item.categoryLabel} · {item.location}
                        </span>
                        <span className="border border-hairline bg-limestone/90 px-2.5 py-1 text-[11px] tracking-[0.14em] uppercase text-graphite">
                          Powiększ +
                        </span>
                      </div>
                      <span className="self-start border border-hairline bg-limestone/90 px-3 py-1 text-xs tracking-[0.1em] uppercase text-graphite">
                        Miejsce na zdjęcie z pracowni
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-baseline justify-between gap-4 border-b border-hairline pb-4">
                    <div className="flex items-baseline gap-3">
                      <span className="tabular-nums text-xs tracking-[0.16em] text-bronze">
                        No. 0{index + 1}
                      </span>
                      <h3 className="font-serif text-2xl text-graphite transition-colors group-hover:text-bronze md:text-3xl">
                        {item.title}
                      </h3>
                    </div>
                    <span className="tabular-nums shrink-0 text-xs tracking-[0.12em] uppercase text-graphite-muted">
                      {item.year}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-graphite-muted">
                    <span>Kamień: {item.stoneName}</span>
                    <span>·</span>
                    <span>Styl: {item.style}</span>
                    <span>·</span>
                    <span>{item.dimensions}</span>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      </div>

      {/* Podgląd powiększenia (Lightbox) */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-graphite/80 p-4 backdrop-blur-xs md:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-4xl overflow-y-auto border border-hairline bg-limestone p-6 md:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-hairline pb-4">
              <div>
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-bronze">
                  {selectedItem.categoryLabel} · {selectedItem.location} · {selectedItem.year}
                </p>
                <h3
                  id="lightbox-title"
                  className="mt-1 font-serif text-3xl text-graphite md:text-4xl"
                >
                  {selectedItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Zamknij podgląd"
                className="min-h-[44px] min-w-[44px] cursor-pointer border border-hairline px-3 py-1.5 text-lg leading-none text-graphite transition-colors hover:border-graphite hover:bg-graphite hover:text-limestone"
              >
                ×
              </button>
            </div>

            <div
              className="stone-placeholder-frame mb-6 aspect-[16/10] w-full"
              style={{ background: selectedItem.placeholderTone }}
            >
              {!missingImages[selectedItem.id] && (
                <img
                  src={selectedItem.image}
                  alt={selectedItem.title}
                  className="absolute inset-0 h-full w-full object-cover"
                  onError={() =>
                    setMissingImages((prev) => ({ ...prev, [selectedItem.id]: true }))
                  }
                />
              )}
              <div className="relative z-10 flex h-full w-full items-end p-5">
                <span className="border border-hairline bg-limestone/90 px-3 py-1 text-xs tracking-[0.1em] uppercase text-graphite">
                  Miejsce na zdjęcie z pracowni ({selectedItem.image})
                </span>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <div className="md:col-span-2">
                <p className="text-base leading-relaxed text-graphite-muted">
                  {selectedItem.description}
                </p>
              </div>
              <div className="space-y-2 border-t border-hairline pt-4 text-sm md:border-t-0 md:border-l md:pt-0 md:pl-6">
                <p>
                  <span className="text-graphite-muted">Kamień:</span>{' '}
                  <strong className="font-medium text-graphite">{selectedItem.stoneName}</strong>
                </p>
                <p>
                  <span className="text-graphite-muted">Styl:</span>{' '}
                  <strong className="font-medium text-graphite">{selectedItem.style}</strong>
                </p>
                <p>
                  <span className="text-graphite-muted">Wymiary:</span>{' '}
                  <strong className="font-medium text-graphite">{selectedItem.dimensions}</strong>
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-end gap-4 border-t border-hairline pt-6">
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="cursor-pointer border border-hairline px-6 py-3 text-xs font-medium tracking-[0.14em] uppercase text-graphite hover:border-graphite"
              >
                Zamknij
              </button>
              <button
                type="button"
                onClick={() => handleUseInCalculator(selectedItem)}
                className="cursor-pointer border border-graphite bg-graphite px-6 py-3 text-xs font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:border-bronze hover:bg-bronze"
              >
                Wyceń podobną realizację →
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
