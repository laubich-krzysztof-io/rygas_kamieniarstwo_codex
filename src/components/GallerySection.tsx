import { useEffect, useRef, useState } from 'react';
import { GALLERY_ITEMS, type GalleryItem, type RealizationCategory } from '../data/gallery';
import '../styles/catalog-gallery.css';

const filters = [
  { id: 'all', label: 'Wszystkie' }, { id: 'nagrobki', label: 'Nagrobki' },
  { id: 'blaty', label: 'Kuchnie i łazienki' }, { id: 'schody', label: 'Schody' },
] as const;

export default function GallerySection() {
  const [filter, setFilter] = useState<RealizationCategory | 'all'>('all');
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const matching = GALLERY_ITEMS.filter(item => filter === 'all' || filter === item.category);
  const items = filter === 'all' && !showAll ? matching.slice(0, 3) : matching;

  useEffect(() => { if (selected) dialog.current?.showModal(); }, [selected]);

  function close() {
    dialog.current?.close();
    setSelected(null);
  }

  return (
    <section id="realizacje" className="catalog-gallery catalog-shell" aria-labelledby="gallery-title">
      <div className="gallery-head">
        <h2 className="catalog-title" id="gallery-title">Inspiracje w detalu</h2>
        <div className="gallery-filters" role="group" aria-label="Kategoria inspiracji">
          {filters.map(f => <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => {setFilter(f.id); setShowAll(false);}}>{f.label}</button>)}
        </div>
      </div>
      <div className="gallery-grid">
        {items.map(item => <button type="button" className="gallery-card" key={item.image} aria-haspopup="dialog" onClick={() => setSelected(item)}>
          <span className="photo-frame">
            <img src={`/images/katalog/${item.image}-480.webp`} srcSet={`/images/katalog/${item.image}-480.webp 480w, /images/katalog/${item.image}-960.webp 960w`} sizes="(max-width: 760px) 94vw, 37vw" width="480" height="340" loading="lazy" alt={item.alt} />
          </span>
          <span className="gallery-caption"><span><small>{item.categoryLabel}</small><strong>{item.title}</strong></span><span className="gallery-expand" aria-hidden="true">＋</span></span>
        </button>)}
      </div>
      {filter === 'all' && <button className="catalog-inline gallery-more" type="button" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>{showAll ? 'Pokaż mniej' : 'Zobacz wszystkie inspiracje (6)'} <span aria-hidden="true">{showAll ? '↑' : '↓'}</span></button>}
      {selected && <dialog ref={dialog} className="inspiration-dialog" aria-labelledby="inspiration-title" onCancel={event => {event.preventDefault(); close();}} onClick={event => {if (event.target === event.currentTarget) close();}}>
        <div>
          <div className="inspiration-dialog__head"><span>{selected.categoryLabel} · Inspiracja</span><button aria-label="Zamknij podgląd" onClick={close}>×</button></div>
          <div className="photo-frame photo-frame--full"><img src={`/images/katalog/${selected.image}-960.webp`} alt={selected.alt} /></div>
          <div className="inspiration-dialog__copy">
            <h3 id="inspiration-title">{selected.title}</h3><p>{selected.description}</p>
            <a className="catalog-inline" href="#wycena" onClick={() => {
              window.dispatchEvent(new CustomEvent('rygas:select-realization', {detail: {category: selected.category, style: selected.style, toneKey: selected.toneKey}}));
              close();
            }}>Wyceń podobny projekt <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </dialog>}
    </section>
  );
}
