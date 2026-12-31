import { useState, useEffect, useRef } from "react";
import AiIcon from "./AiIcon";
import Link from "./solutions/Link";
import { AI_CHAT_ENABLED } from "../lib/features";
import { useI18n } from "../i18n";
import { useSuite } from "../i18n/suiteText";
import LanguageSwitcher, { LanguageRow } from "./LanguageSwitcher";
import ThemeSwitcher, { ThemeRow } from "./ThemeSwitcher";

interface NavProps {
  onAskAi: () => void;
}

/** Beside "What we make", whose panel lists every product page (MAKES in
 *  data/suite.ts). Keyed, so the labels follow the active language. */
const NAV_LINKS = [
  { key: "industries", href: "/#industries" },
  { key: "grants", href: "/grants" },
  { key: "contact", href: "/#contact" },
] as const;

export default function Nav({ onAskAi }: NavProps) {
  const { t } = useI18n();
  const { MAKES } = useSuite();
  const [makeOpen, setMakeOpen] = useState(false);
  // White on black over a page's opening and over the footer, in both themes.
  const [onBlack, setOnBlack] = useState(true);
  const header = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  // Phones and tablets (see the header's lg: reset below): hidden while scrolling
  // down, so the bar isn't permanently spending a slice of a small screen
  // on a phone; shown again on any upward scroll, since that's the
  // universal signal for "I want to see where I am" — a visitor orienting
  // themselves shouldn't have to scroll back to the very top first.
  const [navHidden, setNavHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;

    // Scroll fires far more often than the screen refreshes, and this
    // handler's work ends in state updates that re-render the whole header
    // (and its children). Coalesce to one read per frame, and let the
    // functional updates below no-op when the value hasn't actually
    // changed, so a continuous scroll doesn't re-render on every event.
    let frame = 0;

    const measure = () => {
      frame = 0;
      const y = window.scrollY;

      setScrolled((prev) => (prev === y > 40 ? prev : y > 40));

      // Every page opens on black.
      setOnBlack(
        y < 40 || [...document.querySelectorAll(".story, .opening, footer")].some((el) => {
          const r = el.getBoundingClientRect();
          return r.top < 40 && r.bottom > 40;
        }),
      );

      // Ignore the top of the page entirely — the bar should never hide
      // itself before a visitor has even started reading, and overscroll
      // bounce near y=0 on iOS would otherwise flicker it.
      let hidden: boolean | null = null;
      if (y < 80) {
        hidden = false;
      } else if (y > lastY.current) {
        hidden = true;
      } else if (y < lastY.current) {
        hidden = false;
      }

      if (hidden !== null) {
        const next = hidden;
        setNavHidden((prev) => (prev === next ? prev : next));
      }

      lastY.current = y;
    };

    const handleScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // The panel closes on a click outside it, or Esc.
  useEffect(() => {
    if (!makeOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setMakeOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMakeOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [makeOpen]);

  // A menu you just opened should never be the thing that then hides
  // itself out from under you.
  useEffect(() => {
    if (mobileOpen) setNavHidden(false);
  }, [mobileOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      {/* Mobile fullscreen menu — z-60 to sit above everything including floating button */}
      {mobileOpen && (
        <div
          className="fixed inset-0 flex flex-col bg-st-bg lg:hidden"
          style={{ zIndex: 60 }}
        >
          {/* Top bar with close */}
          <div className="flex items-center justify-between px-6 py-5">
            <Link href="/" onClick={() => setMobileOpen(false)} className="site-name">
              <img src="/assets/startech-mark.svg" alt="" />
              StarTech Innovation
            </Link>
            <button
              onClick={() => setMobileOpen(false)}
              aria-label={t.nav.closeMenu}
              className="flex h-11 w-11 items-center justify-center rounded-md"
            >
              <svg className="h-4 w-4 text-st-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Links fill the sheet; the CTA and language row anchor the foot,
              so seven languages cannot push the menu into overflow. */}
          <div className="site-nav flex flex-1 flex-col overflow-y-auto px-6 pb-6">
            <p className="text-[14px] text-st-text-muted">{t.nav.make}</p>
            <ul className="mb-7 mt-1">
              {MAKES.map((make) => (
                <li key={make.id} className="flex flex-wrap items-center justify-between gap-x-4 border-b border-st-border/60 py-1.5">
                  <Link
                    href={make.pages[0].href}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[46px] items-center text-[27px] leading-tight tracking-[-0.015em] text-st-text"
                  >
                    {make.name}
                  </Link>
                  {make.pages.slice(1).map((page) => (
                    <Link
                      key={page.href}
                      href={page.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[46px] items-center text-[15px] text-st-text-muted"
                    >
                      {t.nav[page.id]}
                    </Link>
                  ))}
                </li>
              ))}
            </ul>
            <div className="mb-7 flex flex-col items-start gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center text-[19px] text-st-text"
                >
                  {t.nav[link.key]}
                </Link>
              ))}
            </div>
            {AI_CHAT_ENABLED ? (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onAskAi();
                }}
                className="hero-btn-primary group relative overflow-hidden rounded-xl px-6 py-3 text-[13px] font-normal tracking-wide text-st-text transition-all duration-500"
              >
                <span className="relative z-10 flex items-center gap-2.5">
                  <AiIcon className="h-3.5 w-3.5 text-white/80" />
                  {t.nav.ask}
                </span>
              </button>
            ) : (
              <Link
                href="/#contact"
                onClick={() => setMobileOpen(false)}
                className="hero-btn-primary flex min-h-[50px] items-center justify-center px-8 text-[17px] font-medium"
              >
                {t.nav.bookPreview}
              </Link>
            )}
          </div>

          {/* Language choice sits at the foot, out of the reading order but
              within thumb reach. */}
          <div className="flex flex-col gap-4 border-t border-st-border pb-8 pt-5">
            <ThemeRow />
            <LanguageRow />
          </div>
        </div>
      )}

      {/* Header bar. The translate-y hide/show is below lg only — lg:translate-y-0
          unconditionally overrides it, since a desktop nav has the room to
          just stay put. */}
      <header
        ref={header}
        className={`site-nav fixed top-0 left-0 z-50 w-full transition-all duration-500 lg:translate-y-0 ${
          onBlack ? "over-black" : ""
        } ${
          navHidden ? "-translate-y-full" : "translate-y-0"
        } ${
          scrolled || makeOpen
            ? "nav-blur border-b border-st-border bg-st-bg/80"
            : "bg-transparent"
        }`}
      >
        <nav className="mx-auto flex w-full max-w-[1800px] items-center justify-between px-6 py-5 sm:px-8">
          {/* 76rem: the sections' text column (80rem less 2rem padding a side). */}
          <div className="mx-auto flex w-full max-w-[76rem] items-center justify-between">
          <Link href="/" className="site-name">
            <img src="/assets/startech-mark.svg" alt="" />
            StarTech Innovation
          </Link>

          {/* Desktop */}
          <div className="hidden items-center gap-1 lg:flex">
            <button
              type="button"
              onClick={() => setMakeOpen((open) => !open)}
              aria-expanded={makeOpen}
              aria-controls="make-panel"
              className="site-nav-link"
            >
              {t.nav.make}
              <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 12 12" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="m2 4 4 4 4-4" />
              </svg>
            </button>
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setMakeOpen(false)} className="site-nav-link">
                {t.nav[link.key]}
              </Link>
            ))}
            <ThemeSwitcher className="ml-1" />
            <LanguageSwitcher />
            <div className="ml-2">
              {AI_CHAT_ENABLED ? (
                <button
                  onClick={onAskAi}
                  className="hero-btn-primary group relative overflow-hidden whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-medium tracking-wide text-white transition-all duration-500 xl:text-base"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    <AiIcon className="h-3 w-3 text-white/80 transition-all duration-500 group-hover:text-white" />
                    {t.nav.ask}
                  </span>
                </button>
              ) : (
                <Link
                  href="/#contact"
                  className="hero-btn-primary flex min-h-[44px] items-center whitespace-nowrap px-5 text-[15px] font-medium"
                >
                  {t.nav.bookPreview}
                </Link>
              )}
            </div>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(true)}
            aria-label={t.nav.openMenu}
            className="ml-auto flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-md lg:hidden"
          >
            <span className="block h-px w-4 bg-st-text-muted/60" />
            <span className="block h-px w-4 bg-st-text-muted/60" />
            <span className="block h-px w-4 bg-st-text-muted/60" />
          </button>
          </div>
        </nav>

        <div id="make-panel" hidden={!makeOpen} className="make-panel max-lg:hidden">
          <ul>
            {MAKES.map((make) => (
              <li key={make.id}>
                <b>{make.name}</b>
                <p>{make.line}</p>
                {make.pages.map((page) => (
                  <Link key={page.href} href={page.href} onClick={() => setMakeOpen(false)}>
                    {t.nav[page.id]}
                  </Link>
                ))}
              </li>
            ))}
          </ul>
        </div>
      </header>
    </>
  );
}
