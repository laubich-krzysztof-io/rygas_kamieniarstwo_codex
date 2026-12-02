"use client";

import DirectionalMenu, { type DirectionalMenuItem } from "./ui/directional-menu";
import { COMPANY } from "../data/company";
import { GRANITES } from "../data/granites";

const OFFER_ITEMS = [
  {
    title: "Nagrobki i grobowce",
    description: "Pojedyncze, podwójne, urnowe i rodzinne — od projektu po montaż.",
    href: "#oferta",
  },
  {
    title: "Blaty kuchenne i łazienkowe",
    description: "Precyzyjne cięcie, otwory pod zlewy i obróbka krawędzi na wymiar.",
    href: "#oferta",
  },
  {
    title: "Schody, parapety i elewacje",
    description: "Stopnie płomieniowane, okładziny tarasowe i detale architektoniczne.",
    href: "#oferta",
  },
  {
    title: "Liternictwo i renowacje",
    description: "Kucie liter, złocenie, poziomowanie oraz konserwacja istniejących pomników.",
    href: "#oferta",
  },
];

const WORK_STEPS = [
  {
    num: "01",
    title: "Pomiar i doradztwo",
    description: "Dobór bryły, kamienia i wykończenia na miejscu lub w pracowni.",
    href: "#kontakt",
  },
  {
    num: "02",
    title: "Obróbka w pracowni",
    description: "Cięcie, polerowanie lub płomieniowanie płyt w Pasieczniku.",
    href: "#oferta",
  },
  {
    num: "03",
    title: "Montaż z gwarancją",
    description: "Ustawienie fundamentu i elementów na terenie całego Dolnego Śląska.",
    href: "#wycena",
  },
];

function OfferPanel() {
  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:justify-between lg:gap-8">
      <div className="flex flex-col gap-4 lg:w-[66%]">
        <div className="flex items-baseline justify-between border-b border-hairline pb-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-bronze">
              Zakres usług · {COMPANY.foundedLabel}
            </p>
            <h3 className="mt-1 font-serif text-2xl text-graphite">
              Kamieniarstwo budowlane i nagrobkowe
            </h3>
          </div>
          <a
            href="#oferta"
            className="hidden text-xs font-semibold uppercase tracking-[0.14em] text-graphite-muted transition-colors hover:text-[#FF0000] sm:inline"
          >
            Cała oferta →
          </a>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {OFFER_ITEMS.map((item) => (
            <a
              key={item.title}
              href={item.href}
              className="group flex flex-col gap-1 border border-hairline bg-limestone-alt/40 p-4 outline-none transition-colors hover:border-graphite hover:bg-limestone-alt focus-visible:ring-2 focus-visible:ring-bronze"
            >
              <span className="font-serif text-lg text-graphite transition-colors group-hover:text-[#FF0000]">
                {item.title}
              </span>
              <span className="text-xs leading-relaxed text-graphite-muted">
                {item.description}
              </span>
            </a>
          ))}
        </div>
      </div>

      <div className="hidden flex-col justify-between border border-hairline bg-limestone-alt/60 p-5 lg:flex lg:w-[32%]">
        <div className="overflow-hidden border border-hairline">
          <img
            src="/images/hero-poster.jpg"
            alt="Pracownia kamieniarska Rygas"
            className="h-36 w-full object-cover"
          />
        </div>
        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-graphite-muted">
            Szybka estymacja
          </p>
          <p className="mt-1 font-serif text-xl text-graphite">
            Poznaj widełki cenowe online
          </p>
          <a
            href="#wycena"
            className="mt-3 inline-flex items-center gap-2 bg-graphite px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-limestone transition-colors hover:bg-[#FF0000]"
          >
            Otwórz kalkulator →
          </a>
        </div>
      </div>
    </div>
  );
}

function GranitesPanel() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-baseline justify-between border-b border-hairline pb-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-bronze">
            Wzornik kamienia
          </p>
          <h3 className="mt-1 font-serif text-2xl text-graphite">
            Wyselekcjonowane granity z Polski i świata
          </h3>
        </div>
        <a
          href="#granity"
          className="hidden text-xs font-semibold uppercase tracking-[0.14em] text-graphite-muted transition-colors hover:text-[#FF0000] sm:inline"
        >
          Porównaj wszystkie płyty →
        </a>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {GRANITES.map((granite) => (
          <a
            key={granite.id}
            href="#granity"
            className="group flex items-center gap-3.5 border border-hairline bg-limestone-alt/35 p-3 outline-none transition-colors hover:border-graphite hover:bg-limestone-alt focus-visible:ring-2 focus-visible:ring-bronze"
          >
            <span
              aria-hidden="true"
              style={{ background: granite.textureStyle }}
              className="h-12 w-12 shrink-0 border border-hairline"
            />
            <span className="min-w-0 flex-1">
              <span className="block font-serif text-lg leading-tight text-graphite group-hover:text-[#FF0000]">
                {granite.name}
              </span>
              <span className="mt-0.5 block truncate text-[11px] text-graphite-muted">
                {granite.origin} · {granite.priceClass}
              </span>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

function StudioPanel() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-8">
        {WORK_STEPS.map((step) => (
          <a
            key={step.num}
            href={step.href}
            className="group flex flex-col justify-between border border-hairline bg-limestone-alt/35 p-4 outline-none transition-colors hover:border-graphite hover:bg-limestone-alt focus-visible:ring-2 focus-visible:ring-bronze"
          >
            <div>
              <span className="text-xs font-bold tracking-[0.18em] text-[#FF0000]">
                {step.num}
              </span>
              <h4 className="mt-2 font-serif text-xl text-graphite group-hover:text-[#FF0000]">
                {step.title}
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-graphite-muted">
                {step.description}
              </p>
            </div>
          </a>
        ))}
      </div>

      <div className="flex flex-col justify-between border border-hairline bg-limestone-alt/60 p-5 lg:col-span-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-bronze">
            Siedziba i wyceny
          </p>
          <p className="mt-1.5 font-serif text-xl text-graphite">
            {COMPANY.fullName}
          </p>
          <p className="mt-1 text-xs text-graphite-muted">{COMPANY.address.full}</p>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <a
            href={COMPANY.phoneHref}
            className="text-sm font-bold tracking-wide text-graphite hover:text-[#FF0000]"
          >
            tel. {COMPANY.phone}
          </a>
          <a
            href="#kontakt"
            className="border border-graphite px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-graphite transition-colors hover:bg-graphite hover:text-limestone"
          >
            Mapa i kontakt
          </a>
        </div>
      </div>
    </div>
  );
}

const MENU_ITEMS: DirectionalMenuItem[] = [
  { label: "Oferta", customContent: <OfferPanel /> },
  { label: "Granity", customContent: <GranitesPanel /> },
  { label: "Realizacje", href: "#realizacje" },
  { label: "Pracownia", customContent: <StudioPanel /> },
  { label: "Kontakt", href: "#kontakt" },
];

export default function RygasNavbar() {
  const logo = (
    <a
      href="#"
      style={{ backgroundColor: "#FF0000" }}
      className="diag-cut-left flex shrink-0 items-center py-3 pr-12 pl-5 sm:py-3.5 sm:pr-16 sm:pl-8 md:py-4 md:pr-20 md:pl-10"
      aria-label={COMPANY.fullName}
    >
      <img
        src="/images/logo-rygas-clean.png"
        alt="RYGAS kamieniarstwo"
        className="h-11 w-auto object-contain sm:h-12 md:h-14"
      />
    </a>
  );

  const actions = (
    <>
      <a
        href={COMPANY.phoneHref}
        className="hidden text-xs font-semibold tracking-[0.06em] text-graphite-muted transition-colors hover:text-graphite xl:inline"
      >
        {COMPANY.phone}
      </a>
      <a
        href="#wycena"
        className="border border-graphite bg-graphite px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-limestone outline-none transition-colors hover:border-[#FF0000] hover:bg-[#FF0000] focus-visible:ring-2 focus-visible:ring-bronze"
      >
        Wycena
      </a>
    </>
  );

  return (
    <DirectionalMenu
      items={MENU_ITEMS}
      logo={logo}
      actions={actions}
      activeColor="#141414"
      inactiveColor="#55524C"
      panelGap={10}
      closeDelay={90}
      duration={0.34}
      distance={90}
    />
  );
}
