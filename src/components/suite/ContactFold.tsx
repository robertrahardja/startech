import { useEffect, useRef, useState } from "react";
import Contact from "../Contact";
import { ProductText } from "./ProductText";

type ContactProps = Parameters<typeof Contact>[0];

/**
 * The contact call to action for the short pages (/animation, /3d; Robert,
 * 28 Dec 2026: "make it so I dont have to scroll down too much"). A band
 * with one line and one button; the site's usual contact form (Contact)
 * opens below it when the button is pressed, so the page ends a screen
 * sooner. Every "#contact" link on the page (the hero button, the film's
 * end card, the sticky bar) opens it too, and so does arriving with
 * #contact in the address.
 */
export function ContactFold({
  title,
  sub,
  button,
  copy,
  topic,
}: {
  title: string;
  sub: string;
  button: string;
  copy: NonNullable<ContactProps["copy"]>;
  topic: ContactProps["topic"];
}) {
  const [open, setOpen] = useState(false);
  const scrollTo = useRef(false);
  const formArea = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const show = () => {
      scrollTo.current = true;
      setOpen(true);
    };
    if (window.location.hash === "#contact") show();
    const onClick = (e: MouseEvent) => {
      const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!a) return;
      const url = new URL(a.href, window.location.href);
      if (url.hash !== "#contact" || url.pathname !== window.location.pathname) return;
      // Once open, the form's own id="contact" takes the link as usual.
      if (document.getElementById("contact")) return;
      e.preventDefault();
      show();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!open || !scrollTo.current) return;
    scrollTo.current = false;
    // A film pop-up closing gives the page its scrolling back after 220 ms.
    const id = window.setTimeout(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      formArea.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      formArea.current?.querySelector<HTMLInputElement>("input[name=name]")?.focus({ preventScroll: true });
    }, 260);
    return () => window.clearTimeout(id);
  }, [open]);

  return (
    <>
      <section aria-labelledby="contact-fold" className="relative py-6 sm:py-10">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="film-band flex flex-col gap-6 rounded-2xl border border-st-border p-6 sm:p-8 md:flex-row md:items-center md:justify-between md:gap-10">
            <div className="min-w-0 max-w-2xl">
              <h2 id="contact-fold" className="font-display text-2xl leading-tight tracking-[-0.02em] text-st-text sm:text-3xl">
                <ProductText>{title}</ProductText>
              </h2>
              <p className="mt-2 text-[14.5px] leading-[1.65] text-st-text-muted">
                <ProductText>{sub}</ProductText>
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2 md:items-end">
              <button
                type="button"
                onClick={() => {
                  scrollTo.current = !open;
                  setOpen((o) => !o);
                }}
                aria-expanded={open}
                aria-controls="contact-form-area"
                className="hero-btn-primary relative inline-flex min-h-[46px] items-center justify-center gap-2 overflow-hidden rounded-xl px-7 py-3 text-[14px] font-medium tracking-wide text-white"
              >
                <span className="relative z-10">{button}</span>
                <svg viewBox="0 0 24 24" aria-hidden="true" className={`relative z-10 h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                </svg>
              </button>
              <a href="mailto:info@startech-innovation.com" className="inline-flex min-h-[44px] items-center justify-center text-[13px] text-st-text-muted underline-offset-4 hover:text-st-text hover:underline md:justify-end">
                info@startech-innovation.com
              </a>
            </div>
          </div>
        </div>
      </section>
      <div id="contact-form-area" ref={formArea} className="scroll-mt-16">
        {open && <Contact copy={copy} topic={topic} />}
      </div>
    </>
  );
}
