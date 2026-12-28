import { useState, useEffect, useRef } from "react";
import AiIcon from "./AiIcon";
import Link from "./solutions/Link";
import { AI_CHAT_ENABLED } from "../lib/features";
import { useI18n } from "../i18n";
import LanguageSwitcher, { LanguageRow } from "./LanguageSwitcher";
import ThemeSwitcher, { ThemeRow } from "./ThemeSwitcher";

interface NavProps {
  onAskAi: () => void;
}

/** Keyed rather than literal, so the labels follow the active language. */
const NAV_LINKS = [
  { key: "suite", href: "/suite" },
  { key: "industries", href: "/#industries" },
  { key: "grants", href: "/grants" },
  { key: "3d", href: "/3d" },
  { key: "animation", href: "/animation" },
  { key: "custom", href: "/custom" },
  { key: "contact", href: "/#contact" },
] as const;

export default function Nav({ onAskAi }: NavProps) {
  const { t } = useI18n();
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

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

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
          <div className="flex items-center justify-end px-6 py-5">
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
          <div className="flex flex-1 flex-col items-center justify-center gap-7 overflow-y-auto py-4">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="mb-4 flex items-center justify-center"
            >
              <img
                src="/assets/startech-logo-full.svg"
                alt="StarTech Innovation"
                className="logo-for-dark h-32 w-auto"
              />
              <img
                src="/assets/startech-logo-light.svg"
                alt="StarTech Innovation"
                className="logo-for-light h-32 w-auto"
              />
            </Link>
            <p className="-mt-4 mb-2 max-w-[18rem] px-6 text-center text-[13px] leading-[1.5] text-st-text-muted [word-break:auto-phrase]">
              {t.brand.tagline}
            </p>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="font-display text-2xl text-st-text transition-colors duration-300 hover:text-st-text-muted"
              >
                {t.nav[link.key]}
              </Link>
            ))}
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
                className="hero-btn-primary group relative overflow-hidden rounded-xl px-8 py-3.5 text-[15px] font-medium tracking-wide text-white transition-all duration-500"
              >
                <span className="relative z-10">{t.nav.bookPreview}</span>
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
          just stay put. The full link row starts at lg (1024 px): six links
          and the button don't fit narrower (28 Dec 2026, with "3D and CAD").
          With "Animation" added the same day, seven links fit at 1024-1279
          only without "Contact" there; "Book a preview" beside it goes to
          the same form, and the menu and footer keep the link. */}
      <header
        className={`fixed top-0 left-0 z-50 w-full transition-all duration-500 lg:translate-y-0 ${
          navHidden ? "-translate-y-full" : "translate-y-0"
        } ${
          scrolled
            ? "nav-blur border-b border-st-border bg-st-bg/80"
            : "bg-transparent"
        }`}
      >
        <nav className="mx-auto flex w-full max-w-[1800px] items-center justify-between px-6 py-5 sm:px-8">
          {/* 76rem: the sections' text column (80rem less 2rem padding a side). */}
          <div className="mx-auto flex w-full max-w-[76rem] items-center justify-between">
          <Link
            href="/"
            className="flex min-h-[44px] min-w-[44px] items-center gap-4"
          >
            <img
              src="/assets/startech-logo-full.svg"
              alt="StarTech Innovation"
              className="logo-for-dark h-7 w-auto opacity-90 transition-opacity duration-300 hover:opacity-100 lg:h-9"
            />
            <img
              src="/assets/startech-logo-light.svg"
              alt="StarTech Innovation"
              className="logo-for-light h-7 w-auto opacity-90 transition-opacity duration-300 hover:opacity-100 lg:h-9"
            />
            {/* The tagline beside the logo, where the bar has room for it. */}
            <span className="hidden max-w-[13rem] border-l border-st-border pl-4 text-[12px] leading-[1.35] text-st-text-muted [word-break:auto-phrase] 2xl:block">
              {t.brand.tagline}
            </span>
          </Link>

          {/* Desktop */}
          <div className="hidden items-center gap-1 lg:flex">
            <div className="nav-shimmer-wrap flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`nav-shimmer-link whitespace-nowrap rounded-md px-1.5 py-2 text-sm font-normal tracking-wide transition-colors duration-300 xl:px-3 xl:text-base 2xl:px-4${link.key === "contact" ? " hidden xl:inline-block" : ""}`}
                >
                  {t.nav[link.key]}
                </Link>
              ))}
            </div>
            <ThemeSwitcher className="ml-1" />
            <LanguageSwitcher />
            <div className="ask-us-glow relative ml-2 rounded-xl">
              {AI_CHAT_ENABLED ? (
                <button
                  onClick={onAskAi}
                  className="hero-btn-primary group relative overflow-hidden whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-medium tracking-wide text-white transition-all duration-500 xl:text-base"
                >
                  <span className="ask-us-text-shimmer relative z-10 flex items-center gap-2">
                    <AiIcon className="h-3 w-3 text-white/80 transition-all duration-500 group-hover:text-white" />
                    {t.nav.ask}
                  </span>
                </button>
              ) : (
                <Link
                  href="/#contact"
                  className="hero-btn-primary group relative flex items-center overflow-hidden whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-medium tracking-wide text-white transition-all duration-500 xl:text-base"
                >
                  <span className="relative z-10">{t.nav.bookPreview}</span>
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
      </header>
    </>
  );
}
