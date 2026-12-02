"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import gsap from "gsap";

const MENU_EASE = "power2.inOut";
const CONTENT_FADE_DELAY = 0.06;
const CONTENT_FADE_DURATION = 0.18;
const DEFAULT_TRANSITION_DIRECTION = 1;
const NO_INDEX = null;
const REDUCED_MOTION_FADE_DURATION = 0.16;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface DirectionalMenuItem {
  /** Trigger text. */
  label: string;
  /** Panel content. Items without it render as plain links. */
  customContent?: ReactNode;
  /** Link target for items without panel content. */
  href?: string;
}

const hasDropdownContent = (item?: DirectionalMenuItem): boolean =>
  Boolean(item?.customContent);

const getPaneHeight = (element?: HTMLElement | null): number => {
  if (!element) {
    return 0;
  }

  return element.offsetHeight || element.scrollHeight || 0;
};

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;

function ChevronDownIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function MenuIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

function CloseIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

const isVisible = (element?: HTMLElement | null): boolean => {
  if (!element || element.hidden || element.closest("[inert]")) {
    return false;
  }

  const style = window.getComputedStyle(element);

  if (style.visibility === "hidden" || style.visibility === "collapse") {
    return false;
  }

  return element.getClientRects().length > 0;
};

const getFocusableElements = (container?: HTMLElement | null): HTMLElement[] => {
  if (!container) {
    return [];
  }

  return (
    Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)) as HTMLElement[]
  ).filter(isVisible);
};

interface UseFocusTrapParams {
  active: boolean;
  containerRef: RefObject<HTMLElement | null>;
  initialFocusRef?: RefObject<HTMLElement | null>;
  onEscape?: () => void;
}

function useFocusTrap({
  active,
  containerRef,
  initialFocusRef,
  onEscape,
}: UseFocusTrapParams) {
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;

  useEffect(() => {
    if (!active) {
      return;
    }

    const container = containerRef.current;

    if (!container) {
      return;
    }

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const focusInitial = () => {
      const target =
        initialFocusRef?.current ??
        getFocusableElements(container)[0] ??
        container;

      if (!(target instanceof HTMLElement)) {
        return;
      }

      if (target === container && !container.hasAttribute("tabindex")) {
        container.setAttribute("tabindex", "-1");
      }

      target.focus();
    };

    const focusFrame = requestAnimationFrame(focusInitial);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onEscapeRef.current?.();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusable = getFocusableElements(container);

      if (!focusable.length) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeElement = document.activeElement;

      if (event.shiftKey) {
        if (activeElement === first || !container.contains(activeElement)) {
          event.preventDefault();
          last.focus();
        }

        return;
      }

      if (activeElement === last || !container.contains(activeElement)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", onKeyDown);

      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [active, containerRef, initialFocusRef]);
}

interface MegaMenuConfig {
  contentFadeDelay: number;
  contentFadeDuration: number;
  distance: number;
  duration: number;
  ease: string;
  fade: boolean;
  heightDuration: number;
  heightEase: string;
}

interface DirectionalMegaMenuProps {
  items: DirectionalMenuItem[];
  config: MegaMenuConfig;
  closeDelay: number;
  panelGap: number;
  activeColor?: string;
  inactiveColor?: string;
}

function DirectionalMegaMenu({
  items,
  config,
  closeDelay,
  panelGap,
  activeColor,
  inactiveColor,
}: DirectionalMegaMenuProps) {
  const panelId = useId();

  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState<number | null>(NO_INDEX);
  const [nextIndex, setNextIndex] = useState<number | null>(NO_INDEX);
  const [highlightedIndex, setHighlightedIndex] = useState<number | null>(NO_INDEX);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const currentPaneRef = useRef<HTMLDivElement | null>(null);
  const nextPaneRef = useRef<HTMLDivElement | null>(null);
  const menuPanelRef = useRef<HTMLDivElement | null>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isAnimatingRef = useRef(false);
  const queuedIndexRef = useRef<number | null>(NO_INDEX);
  const hasOpenedOnceRef = useRef(false);
  const visualIndexRef = useRef<number | null>(NO_INDEX);
  const transitionDirectionRef = useRef(DEFAULT_TRANSITION_DIRECTION);
  const pointerInsideRef = useRef(false);

  const clearCloseTimer = () => {
    if (!closeTimerRef.current) {
      return;
    }

    clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
  };

  const resetMenuState = () => {
    setIsOpen(false);
    setCurrentIndex(NO_INDEX);
    setNextIndex(NO_INDEX);
    setHighlightedIndex(NO_INDEX);
    isAnimatingRef.current = false;
    queuedIndexRef.current = NO_INDEX;
    hasOpenedOnceRef.current = false;
    visualIndexRef.current = NO_INDEX;
    transitionDirectionRef.current = DEFAULT_TRANSITION_DIRECTION;
  };

  const killPanelTweens = () => {
    gsap.killTweensOf([
      menuPanelRef.current,
      panelRef.current,
      viewportRef.current,
      currentPaneRef.current,
      nextPaneRef.current,
    ]);
  };

  const restoreMenuPanel = () => {
    if (!menuPanelRef.current) {
      return;
    }

    gsap.killTweensOf(menuPanelRef.current);
    gsap.set(menuPanelRef.current, {
      opacity: 1,
      height: "auto",
    });
  };

  const closeMenu = () => {
    clearCloseTimer();

    if (!menuPanelRef.current) {
      resetMenuState();
      return;
    }

    killPanelTweens();

    if (prefersReducedMotion()) {
      gsap.to(menuPanelRef.current, {
        opacity: 0,
        duration: REDUCED_MOTION_FADE_DURATION,
        ease: "power2.out",
        onComplete: () => {
          gsap.set(menuPanelRef.current, {
            height: 0,
          });
          resetMenuState();
        },
      });
      return;
    }

    gsap.to(menuPanelRef.current, {
      opacity: 0,
      height: 0,
      duration: config.heightDuration,
      ease: config.heightEase,
      onComplete: resetMenuState,
    });
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      closeMenu();
    }, closeDelay);
  };

  const openMenuAt = (index: number) => {
    const item = items[index];

    if (!item || !hasDropdownContent(item)) {
      return;
    }

    restoreMenuPanel();
    setIsOpen(true);
    setCurrentIndex(index);
    setNextIndex(NO_INDEX);
    setHighlightedIndex(index);

    queuedIndexRef.current = NO_INDEX;
    isAnimatingRef.current = false;
    hasOpenedOnceRef.current = false;
    visualIndexRef.current = index;
    transitionDirectionRef.current = DEFAULT_TRANSITION_DIRECTION;
  };

  const requestSwitch = (index: number) => {
    const item = items[index];

    if (!item) {
      return;
    }

    clearCloseTimer();
    restoreMenuPanel();
    setHighlightedIndex(index);

    if (!hasDropdownContent(item)) {
      setHighlightedIndex(NO_INDEX);

      if (isOpen) {
        closeMenu();
      }

      return;
    }

    if (!isOpen || currentIndex === NO_INDEX) {
      openMenuAt(index);
      return;
    }

    if (index === currentIndex && nextIndex === NO_INDEX) {
      visualIndexRef.current = index;
      return;
    }

    if (index === nextIndex) {
      visualIndexRef.current = index;
      return;
    }

    const baseIndex =
      queuedIndexRef.current !== NO_INDEX
        ? queuedIndexRef.current
        : nextIndex !== NO_INDEX
          ? nextIndex
          : visualIndexRef.current !== NO_INDEX
            ? visualIndexRef.current
            : currentIndex;

    const direction = index > (baseIndex as number) ? 1 : -1;

    if (isAnimatingRef.current) {
      queuedIndexRef.current = index;
      visualIndexRef.current = index;
      transitionDirectionRef.current = direction;
      return;
    }

    visualIndexRef.current = index;
    transitionDirectionRef.current = direction;
    setNextIndex(index);
  };

  const onItemEnter = (index: number) => {
    const item = items[index];

    if (!hasDropdownContent(item)) {
      clearCloseTimer();
      setHighlightedIndex(NO_INDEX);

      if (isOpen) {
        closeMenu();
      }

      return;
    }

    requestSwitch(index);
  };

  const onWrapperMouseEnter = () => {
    pointerInsideRef.current = true;
    clearCloseTimer();
  };

  const onWrapperMouseLeave = () => {
    pointerInsideRef.current = false;
    scheduleClose();
  };

  const onWrapperKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || !isOpen) {
      return;
    }

    const trigger =
      currentIndex !== NO_INDEX ? triggerRefs.current[currentIndex] : null;
    closeMenu();
    trigger?.focus();
  };

  const onWrapperBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null;

    if (!isOpen || pointerInsideRef.current) {
      return;
    }

    if (!next || !event.currentTarget.contains(next)) {
      scheduleClose();
    }
  };

  useIsomorphicLayoutEffect(() => {
    if (!isOpen || currentIndex === NO_INDEX || !panelRef.current || !viewportRef.current) {
      return;
    }

    if (!currentPaneRef.current) {
      return;
    }

    gsap.killTweensOf([menuPanelRef.current, panelRef.current, viewportRef.current]);

    const contentHeight = getPaneHeight(currentPaneRef.current);

    if (!hasOpenedOnceRef.current) {
      if (prefersReducedMotion()) {
        gsap.set(menuPanelRef.current, {
          height: "auto",
          opacity: 0,
        });

        gsap.set(viewportRef.current, {
          height: contentHeight,
          opacity: 1,
        });

        gsap.to(menuPanelRef.current, {
          opacity: 1,
          duration: REDUCED_MOTION_FADE_DURATION,
          ease: "power2.out",
          onComplete: () => {
            hasOpenedOnceRef.current = true;
          },
        });
        return;
      }

      gsap.set(menuPanelRef.current, {
        height: 0,
        opacity: 1,
      });

      gsap.set(viewportRef.current, {
        height: contentHeight,
        opacity: 0,
      });

      const timeline = gsap.timeline({
        onComplete: () => {
          hasOpenedOnceRef.current = true;
          gsap.set(viewportRef.current, { height: contentHeight, opacity: 1 });
        },
      });

      timeline
        .to(
          menuPanelRef.current,
          {
            height: "auto",
            duration: config.heightDuration,
            ease: config.heightEase,
          },
          0
        )
        .to(
          viewportRef.current,
          {
            opacity: 1,
            duration: config.contentFadeDuration,
            ease: "power2.out",
          },
          config.contentFadeDelay
        );

      return;
    }

    gsap.set(viewportRef.current, {
      height: contentHeight,
    });
  }, [
    config.contentFadeDelay,
    config.contentFadeDuration,
    config.heightDuration,
    config.heightEase,
    currentIndex,
    isOpen,
  ]);

  useIsomorphicLayoutEffect(() => {
    if (currentIndex === NO_INDEX || nextIndex !== NO_INDEX) {
      return;
    }

    if (!currentPaneRef.current || !viewportRef.current) {
      return;
    }

    const height = getPaneHeight(currentPaneRef.current);
    gsap.set(viewportRef.current, { height });
  }, [currentIndex, nextIndex]);

  useIsomorphicLayoutEffect(() => {
    if (nextIndex === NO_INDEX) {
      return;
    }

    if (!currentPaneRef.current || !nextPaneRef.current || !viewportRef.current) {
      return;
    }

    const currentElement = currentPaneRef.current;
    const nextElement = nextPaneRef.current;
    const currentHeight = getPaneHeight(currentElement);
    const nextHeight = getPaneHeight(nextElement);
    const targetIndex = nextIndex;
    const direction = transitionDirectionRef.current;
    const distance = config.distance;

    isAnimatingRef.current = true;

    gsap.killTweensOf([currentElement, nextElement, viewportRef.current]);

    if (prefersReducedMotion()) {
      gsap.set(currentElement, {
        position: "absolute",
        inset: 0,
        x: 0,
        opacity: 0,
        zIndex: 1,
        pointerEvents: "none",
      });

      gsap.set(nextElement, {
        position: "absolute",
        inset: 0,
        x: 0,
        opacity: 1,
        zIndex: 2,
        pointerEvents: "none",
      });

      gsap.set(viewportRef.current, {
        height: nextHeight,
      });

      setCurrentIndex(targetIndex);
      setNextIndex(NO_INDEX);
      isAnimatingRef.current = false;
      visualIndexRef.current = targetIndex;

      const queuedIndex = queuedIndexRef.current;
      queuedIndexRef.current = NO_INDEX;

      if (
        queuedIndex !== NO_INDEX &&
        queuedIndex !== targetIndex &&
        items[queuedIndex] &&
        hasDropdownContent(items[queuedIndex])
      ) {
        requestSwitch(queuedIndex);
      }

      return;
    }

    gsap.set(currentElement, {
      position: "absolute",
      inset: 0,
      x: 0,
      opacity: 1,
      zIndex: 1,
      pointerEvents: "none",
    });

    gsap.set(nextElement, {
      position: "absolute",
      inset: 0,
      x: direction > 0 ? distance : -distance,
      opacity: config.fade ? 0 : 1,
      zIndex: 2,
      pointerEvents: "none",
    });

    gsap.set(viewportRef.current, {
      height: currentHeight,
    });

    const timeline = gsap.timeline({
      onComplete: () => {
        setCurrentIndex(targetIndex);
        setNextIndex(NO_INDEX);
        isAnimatingRef.current = false;
        visualIndexRef.current = targetIndex;

        const queuedIndex = queuedIndexRef.current;
        queuedIndexRef.current = NO_INDEX;

        if (
          queuedIndex !== NO_INDEX &&
          queuedIndex !== targetIndex &&
          items[queuedIndex] &&
          hasDropdownContent(items[queuedIndex])
        ) {
          requestSwitch(queuedIndex);
        }
      },
    });

    timeline
      .to(
        viewportRef.current,
        {
          height: nextHeight,
          duration: config.heightDuration,
          ease: config.heightEase,
        },
        0
      )
      .to(
        currentElement,
        {
          x: direction > 0 ? -distance : distance,
          opacity: config.fade ? 0 : 1,
          duration: config.duration,
          ease: config.ease,
        },
        0
      )
      .to(
        nextElement,
        {
          x: 0,
          opacity: 1,
          duration: config.duration,
          ease: config.ease,
        },
        0
      );
  }, [config.distance, config.duration, config.ease, config.fade, config.heightDuration, config.heightEase, items, nextIndex]);

  useEffect(() => {
    const panel = panelRef.current;
    const viewport = viewportRef.current;
    const currentPane = currentPaneRef.current;
    const nextPane = nextPaneRef.current;

    return () => {
      clearCloseTimer();
      gsap.killTweensOf(panel);
      gsap.killTweensOf(viewport);
      gsap.killTweensOf([currentPane, nextPane]);
    };
  }, []);

  const expandedIndex = nextIndex !== NO_INDEX ? nextIndex : currentIndex;
  const triggerClassName =
    "relative flex cursor-pointer items-center gap-1.5 rounded-none px-1 py-2 text-xs font-semibold uppercase tracking-[0.14em] outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-bronze motion-reduce:transition-none";

  return (
    <div
      className="pointer-events-none absolute inset-0 z-50 hidden lg:block"
      onMouseEnter={onWrapperMouseEnter}
      onMouseLeave={onWrapperMouseLeave}
      onKeyDown={onWrapperKeyDown}
      onBlur={onWrapperBlur}
    >
      <nav aria-label="Nawigacja główna" className="flex h-full items-center justify-center">
        <ul className="pointer-events-auto flex items-center gap-6 xl:gap-8">
          {items.map((item, index) => {
            const isActive = highlightedIndex === index;
            const color = isActive ? activeColor : inactiveColor;
            const stateClassName = color
              ? ""
              : isActive
                ? "text-graphite"
                : "text-graphite-muted hover:text-graphite";

            if (!hasDropdownContent(item)) {
              return (
                <li key={item.label || index}>
                  <a
                    href={item.href ?? "#"}
                    onMouseEnter={() => onItemEnter(index)}
                    style={color ? { color } : undefined}
                    className={`${triggerClassName} ${stateClassName}`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            }

            return (
              <li key={item.label || index}>
                <button
                  ref={(element) => {
                    triggerRefs.current[index] = element;
                  }}
                  type="button"
                  aria-expanded={isOpen && expandedIndex === index}
                  aria-controls={panelId}
                  onMouseEnter={() => onItemEnter(index)}
                  onClick={() => requestSwitch(index)}
                  style={color ? { color } : undefined}
                  className={`${triggerClassName} ${stateClassName}`}
                >
                  {item.label}
                  <ChevronDownIcon
                    className={`h-3.5 w-3.5 transition-transform duration-300 motion-reduce:rotate-0 motion-reduce:transition-none ${isActive ? "-rotate-180" : "rotate-0"}`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {isOpen && currentIndex !== NO_INDEX && hasDropdownContent(items[currentIndex]) && (
        <div
          className="absolute inset-x-4 xl:inset-x-8"
          style={{ top: `calc(100% + ${panelGap}px)` }}
        >
          <div
            ref={menuPanelRef}
            id={panelId}
            role="region"
            aria-label={items[currentIndex]?.label}
            className="pointer-events-auto w-full overflow-hidden"
          >
            <div
              ref={panelRef}
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("a")) {
                  closeMenu();
                }
              }}
              className="w-full transform-gpu overflow-hidden border border-hairline bg-limestone p-6 text-graphite shadow-[0_24px_60px_rgba(20,20,20,0.12)] xl:p-8"
            >
              <div ref={viewportRef} className="relative">
                <div
                  key={`current-${currentIndex}`}
                  ref={currentPaneRef}
                  className="relative w-full"
                >
                  {items[currentIndex]?.customContent || null}
                </div>

                {nextIndex !== NO_INDEX && hasDropdownContent(items[nextIndex]) && (
                  <div
                    key={`next-${nextIndex}`}
                    ref={nextPaneRef}
                    className="absolute left-0 top-0 w-full"
                  >
                    {items[nextIndex]?.customContent || null}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MobileDirectionalMenu({ items }: { items: DirectionalMenuItem[] }) {
  const panelId = useId();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);

  const closeMenu = () => {
    setIsMenuOpen(false);
    setActiveIndex(null);
  };

  useFocusTrap({
    active: isMenuOpen,
    containerRef,
    initialFocusRef: toggleButtonRef,
    onEscape: closeMenu,
  });

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        closeMenu();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isMenuOpen]);

  const onToggleMenu = () => {
    setIsMenuOpen((currentValue) => {
      const nextValue = !currentValue;

      if (!nextValue) {
        setActiveIndex(null);
      }

      return nextValue;
    });
  };

  const onToggleSection = (index: number) => {
    setActiveIndex((currentValue) => (currentValue === index ? null : index));
  };

  return (
    <div ref={containerRef} className="flex items-center lg:hidden">
      <button
        ref={toggleButtonRef}
        type="button"
        onClick={onToggleMenu}
        className="flex size-11 cursor-pointer items-center justify-center border border-hairline bg-limestone text-graphite outline-none transition-colors duration-200 hover:border-graphite focus-visible:ring-2 focus-visible:ring-bronze motion-reduce:transition-none"
        aria-expanded={isMenuOpen}
        aria-controls={panelId}
        aria-label={isMenuOpen ? "Zamknij menu" : "Otwórz menu"}
      >
        {isMenuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
      </button>

      <div
        id={panelId}
        inert={!isMenuOpen}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) {
            closeMenu();
          }
        }}
        className={`absolute inset-x-3 top-[calc(100%+8px)] z-50 overflow-hidden border bg-limestone text-graphite shadow-xl transition-all duration-300 ease-in-out motion-reduce:transition-none ${
          isMenuOpen
            ? "max-h-[calc(100dvh-var(--nav-height)-1.5rem)] overflow-y-auto overscroll-contain border-hairline p-4 opacity-100"
            : "pointer-events-none max-h-0 border-transparent p-0 opacity-0"
        }`}
      >
        <div className="flex flex-col">
          {items.map((item, index) => {
            const isOpen = activeIndex === index;

            if (!hasDropdownContent(item)) {
              return (
                <a
                  key={item.label}
                  href={item.href ?? "#"}
                  className="border-b border-hairline px-2 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-graphite-muted outline-none transition-colors duration-200 hover:text-graphite focus-visible:ring-2 focus-visible:ring-bronze motion-reduce:transition-none"
                  onClick={closeMenu}
                >
                  {item.label}
                </a>
              );
            }

            return (
              <section key={item.label} className="border-b border-hairline">
                <button
                  type="button"
                  onClick={() => onToggleSection(index)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-2 py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-bronze"
                  aria-expanded={isOpen}
                >
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-graphite">
                    {item.label}
                  </span>

                  <ChevronDownIcon
                    className={`h-4 w-4 text-graphite-muted transition-transform duration-300 ease-in-out motion-reduce:rotate-0 motion-reduce:transition-none ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <div
                  inert={!isOpen}
                  className={`overflow-hidden transition-all duration-300 ease-in-out motion-reduce:transition-none ${
                    isOpen ? "max-h-[60rem] px-2 pb-5 opacity-100" : "max-h-0 px-2 opacity-0"
                  }`}
                >
                  <div className="[&_.grid]:grid-cols-1">{item.customContent}</div>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export interface DirectionalMenuProps {
  /** Menu entries. Items with `customContent` open a panel; others are links. */
  items: DirectionalMenuItem[];
  /** Brand slot on the left. */
  logo?: ReactNode;
  /** Right-hand slot (e.g. phone / CTA), shown on wider layouts. */
  actions?: ReactNode;
  /** Trigger color while its panel is active. Defaults to graphite. */
  activeColor?: string;
  /** Trigger color at rest. Defaults to graphite-muted. */
  inactiveColor?: string;
  /** Gap between the bar and the panel, px. */
  panelGap?: number;
  /** Delay before the panel closes once the pointer leaves, ms. */
  closeDelay?: number;
  /** Slide and resize duration, s. */
  duration?: number;
  /** How far panel content slides when switching, px. */
  distance?: number;
  className?: string;
}

export default function DirectionalMenu({
  items = [],
  logo,
  actions,
  activeColor,
  inactiveColor,
  panelGap = 12,
  closeDelay = 90,
  duration = 0.35,
  distance = 90,
  className = "",
}: DirectionalMenuProps) {
  const config = useMemo<MegaMenuConfig>(
    () => ({
      contentFadeDelay: CONTENT_FADE_DELAY,
      contentFadeDuration: CONTENT_FADE_DURATION,
      distance,
      duration,
      ease: MENU_EASE,
      fade: true,
      heightDuration: duration,
      heightEase: MENU_EASE,
    }),
    [distance, duration]
  );

  return (
    <div
      className={`relative z-10 mx-auto flex min-h-(--nav-height) w-full max-w-7xl items-stretch justify-between [--nav-height:72px] sm:[--nav-height:82px] md:[--nav-height:92px] ${className}`}
    >
      <div className="flex shrink-0 items-stretch">{logo}</div>

      <DirectionalMegaMenu
        items={items}
        config={config}
        closeDelay={closeDelay}
        panelGap={panelGap}
        activeColor={activeColor}
        inactiveColor={inactiveColor}
      />

      <div className="flex items-center gap-3 pr-5 sm:pr-8 md:pr-10">
        {actions ? (
          <div className="hidden items-center gap-3 lg:flex">{actions}</div>
        ) : null}
        <MobileDirectionalMenu items={items} />
      </div>
    </div>
  );
}
