import { CATEGORIES } from '../data/catalog';

interface Props {
  mobile: boolean;
  pathname: string;
}

export default function RygasNavbar({ mobile, pathname }: Props) {
  return (
    <nav aria-label="Nawigacja główna" className={mobile ? 'catalog-nav-mobile-links' : 'catalog-nav-desktop-links'}>
      <details className="catalog-nav-offer">
        <summary>Oferta <span className="catalog-nav-chevron" aria-hidden="true" /></summary>
        <div className="catalog-nav-panel">
          <div className="catalog-nav-tiles">
            {CATEGORIES.map(({ slug, title, image }) => {
              const href = `/oferta/${slug}/`;
              return (
                <a className="catalog-nav-tile" href={href} key={slug} aria-current={pathname.replace(/\/$/, '') === href.slice(0, -1) ? 'page' : undefined}>
                  <span className="catalog-nav-photo photo-frame">
                    <img src={`/images/katalog/${image}-480.webp`} alt="" loading="lazy" decoding="async" width="480" height="320" />
                  </span>
                  <span className="catalog-nav-caption">{title}<span aria-hidden="true">↗</span></span>
                </a>
              );
            })}
          </div>
          <a className="catalog-nav-all" href="/#oferta">Zobacz całą ofertę <span aria-hidden="true">→</span></a>
        </div>
      </details>
      <a href="/#granity">Wzornik granitu</a>
      <a href="/#pracownia">Pracownia</a>
      <a href="/#kontakt">Kontakt</a>
    </nav>
  );
}
