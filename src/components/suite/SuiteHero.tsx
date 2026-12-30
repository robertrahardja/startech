import { FilmButton } from "./FilmButton";
import type { CSSProperties } from "react";
import Link from "../solutions/Link";
import { useSuite, useTr } from "../../i18n/suiteText";
import { ProductText } from "./ProductText";
import LightMesh from "../LightMesh";

/** The four facts under the hero's buttons: light numerals on a hairline. */
const FACTS = [
  { figure: "8", label: "proven modules" },
  { figure: "Any", label: "size of organisation" },
  { figure: "7", label: "site languages" },
  { figure: "1", label: "person, first call to support" },
];

/**
 * The homepage's opening: the headline Robert chose on 29 Nov 2026, the
 * supporting line, "Book a preview" and "How a custom build works" (custom
 * software first, Robert 22 Dec 2026). On large
 * screens the business card sits beside it: you deal with one person.
 */
/** Where the headline's gradient half starts: after its first comma
 *  (", " in English, "、" in Japanese, "，" in Chinese); the whole line when it
 *  has none (Korean), never after a stray first character. */
function accentFrom(headline: string): number {
  const at = [", ", "、", "，"]
    .map((sep) => [headline.indexOf(sep), sep.length] as const)
    .filter(([i]) => i >= 0)
    .sort((a, b) => a[0] - b[0])[0];
  return at ? at[0] + at[1] : 0;
}

export default function SuiteHero() {
  const { HOME, EXPLAINERS, STATUS } = useSuite();
  const tr = useTr();
  const hero = HOME.hero;
  // "Business software, | shaped to how you work.": the second half in the
  // brand gradient.
  const cut = accentFrom(hero.headline);

  return (
    <section
      id="hero"
      className="relative flex min-h-[min(92vh,60rem)] items-center overflow-hidden px-6 pt-24 pb-16 sm:px-8 sm:pt-28 sm:pb-20"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]" aria-hidden="true">
        <div className="glow-breathe absolute -top-40 -left-20 h-[620px] w-[900px] rounded-full bg-st-blue/[0.13] blur-[150px]" />
        <div
          className="glow-breathe absolute bottom-0 right-0 h-[420px] w-[560px] rounded-full bg-st-pink/[0.05] blur-[130px]"
          style={{ animationDelay: "3s" }}
        />
      </div>
      <LightMesh />

      {/* 76rem: the sections' 80rem column less its 2rem padding each side, so
          the hero's left edge meets theirs at every width. */}
      <div className="relative z-10 mx-auto w-full max-w-[76rem]">
        {/* The lockup at size, desktop only; the header logo covers phones. */}
        <div className="mb-14 hidden items-center gap-6 animate-fade-in lg:flex">
          <div
            className="logo-3d h-24 w-28 shrink-0"
            style={{ "--mark-mask": "url(/assets/startech-mark.svg)" } as CSSProperties}
          >
            <img src="/assets/startech-mark.svg" alt="" aria-hidden="true" className="h-full w-full object-contain" />
          </div>
          <div>
            <div className="font-display text-5xl leading-none tracking-[-0.02em] text-st-text">StarTech</div>
            <div className="mt-2.5 text-[11px] font-medium tracking-[0.42em] uppercase text-st-text-muted">
              Innovation
            </div>
          </div>
        </div>

        <div className="grid w-full items-center gap-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] xl:grid-cols-[minmax(0,1fr)_28rem] xl:gap-12">
          <div className="min-w-0">
            {/* What is new: the 3D explainers (the beating heart), and the
                animation launch (Keeper; Robert: "Make it a big deal that we do
                animation too now"), both 30 Dec 2026. */}
            <ul className="mb-6 flex flex-col items-start gap-2 animate-fade-in sm:mb-7">
              {[
                { href: "/explainers", text: EXPLAINERS.announce },
                { href: "/animation", text: tr("Animated films: watch “Keeper”, the first cinematic short") },
              ].map((item) => (
                <li key={item.href} className="max-w-full">
                  <Link href={item.href} className="announce-pill group inline-flex max-w-full items-center gap-2.5 rounded-2xl py-1.5 pr-3.5 pl-1.5 text-[13px] leading-snug text-st-text sm:rounded-full sm:py-1 sm:pl-1">
                    <span className="new-tag shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-medium tracking-[0.14em] uppercase">{tr("New")}</span>
                    <span className="min-w-0">{item.text}</span>
                    <span aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-0.5">→</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mb-6 flex items-center gap-3 animate-fade-in sm:mb-8">
              <span className="brand-rule h-px w-8 shrink-0 sm:w-10" />
              <span className="product-calm text-[11px] font-medium tracking-[0.18em] uppercase text-st-text-muted sm:text-[10px] sm:tracking-[0.22em]">
                <ProductText>{hero.eyebrow}</ProductText>
              </span>
            </div>

            <h1
              className="animate-fade-in max-w-4xl font-display text-[2.75rem] leading-[1.04] tracking-[-0.03em] text-st-text sm:text-6xl lg:text-7xl"
              style={{ textWrap: "balance" }}
            >
              {hero.headline.slice(0, cut)}
              <span className="gradient-text italic">{hero.headline.slice(cut)}</span>
            </h1>

            <p
              className="mt-6 max-w-2xl text-[16px] leading-[1.65] text-st-text-muted animate-fade-in-up sm:mt-8 sm:text-[17px] sm:leading-[1.7]"
              style={{ animationDelay: "0.05s" }}
            >
              <ProductText>{hero.sub}</ProductText>
            </p>

            <div
              className="mt-8 flex flex-col gap-3 animate-fade-in-up sm:mt-10 sm:flex-row sm:flex-wrap"
              style={{ animationDelay: "0.09s" }}
            >
              <a
                href="#contact"
                className="hero-btn-primary group relative overflow-hidden rounded-xl px-8 py-4 text-center text-[15px] font-medium tracking-wide text-white active:scale-[0.97] sm:text-[13px]"
              >
                <span className="relative z-10 flex items-center justify-center gap-2.5">
                  {hero.primary}
                  <svg
                    className="h-3.5 w-3.5 text-white/80 transition-transform duration-500 group-hover:translate-x-0.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                  </svg>
                </span>
              </a>
              <Link
                href="/custom"
                className="hero-btn-secondary relative flex min-h-[44px] items-center justify-center overflow-hidden rounded-xl px-8 py-4 text-center text-[15px] font-medium tracking-wide text-st-text-muted transition-colors duration-500 hover:text-st-text sm:text-[13px]"
              >
                <span className="relative z-10">{hero.secondary}</span>
              </Link>
              <FilmButton />
            </div>

            <p
              className="mt-5 max-w-xl text-[13px] leading-[1.6] text-st-text-muted animate-fade-in"
              style={{ animationDelay: "0.12s" }}
            >
              <ProductText>{`${hero.note} ${STATUS.short}`}</ProductText>
            </p>

            <ul
              className="mt-11 grid max-w-3xl grid-cols-2 gap-x-6 gap-y-7 border-t border-st-border pt-7 animate-fade-in sm:mt-14 sm:grid-cols-4 sm:gap-x-8"
              style={{ animationDelay: "0.18s" }}
            >
              {FACTS.map((fact, i) => (
                <li key={fact.label} className="figure-in min-w-0" style={{ animationDelay: `${0.24 + i * 0.04}s` }}>
                  <span className="block font-display text-[2rem] leading-none tracking-[-0.02em] text-st-text md:text-3xl">
                    {fact.figure}
                  </span>
                  <span className="mt-2 block text-[11px] font-medium leading-snug tracking-[0.12em] uppercase text-st-text-muted sm:text-[10px] sm:tracking-[0.14em]">
                    {fact.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* The business card: who you deal with, from start to finish. */}
          <div className="hidden lg:block">
            <div className="hero-card card-tilt mx-auto w-full max-w-md p-9">
              <div className="flex items-start justify-between gap-6">
                <img src="/assets/startech-logo-full.svg" alt="" className="h-16 w-auto" />
                <span className="brand-rule mt-2 h-px w-12" />
              </div>
              <div className="mt-10">
                <div className="font-display text-3xl leading-tight tracking-[-0.02em] text-st-text">Robert Rahardja</div>
                <div className="mt-1.5 text-[13px] tracking-wide text-st-text-muted">{tr("Managing Director")}</div>
              </div>
              <div className="mt-8 gradient-text font-display text-xl leading-snug tracking-[-0.01em]">
                <ProductText>{hero.cardPromise}</ProductText>
              </div>
              <dl className="mt-10 space-y-2.5 border-t border-st-border pt-6 text-[12.5px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-st-text-muted">{tr("Singapore")}</dt>
                  <dd className="text-st-text-muted/80">UEN 202110461R</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-st-text-muted">{tr("Working in")}</dt>
                  <dd className="text-st-text-muted/80">EN &middot; 中文 &middot; MS &middot; ID</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
