import { useState, type CSSProperties } from "react";
import { haptic } from "../../lib/haptics";
import Link from "../solutions/Link";
// English originals, only as keys for the highlighted phrases; what is shown
// comes from useSuite(), in the visitor's language.
import {
  FAQ as FAQ_EN,
  HOW_STARTECH_WORKS as HOW_EN,
  WAYS_TO_BUY as WAYS_EN,
  type ModuleSlug,
} from "../../data/suite";
import { useSuite, useTr } from "../../i18n/suiteText";
import { TESTIMONIALS } from "../../data/testimonials";
import { FAQ_KEY, HOW_KEY, MODULE_KEY, WAY_KEY } from "../../data/keyPhrases";
import { useReadingZone } from "../../hooks/useReadingZone";
import { NoProductLinks, ProductText } from "./ProductText";
import { ArrowLink, Reveal, Section, SectionHead } from "./ui";

/**
 * The sections the Suite pages share: the eight parts, the three ways to buy,
 * the industry tiles, the grants band, how StarTech works and the FAQ.
 * Every word and price comes from data/suite.ts.
 */

const ICON_PATHS: Record<ModuleSlug, string> = {
  assist:
    "M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z",
  care: "M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z",
  bookings:
    "M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5",
  dispatch:
    "M15 10.5a3 3 0 11-6 0 3 3 0 016 0z M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z",
  fleet:
    "M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12",
  rosters:
    "M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z",
  reports:
    "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z",
  sites:
    "M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418",
};

/** The part's icon, drawn in the heroicons outline style the site uses. */
export function ModuleIcon({ slug, className = "h-5 w-5" }: { slug: ModuleSlug; className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d={ICON_PATHS[slug]} />
    </svg>
  );
}

/**
 * The eight parts as cards. The whole card opens the part's page through a
 * stretched link on its title (.stretched-link covers the card), so product
 * names in the card text can be links of their own without nesting anchors.
 */
export function ModuleCards() {
  const { MODULES, HOME } = useSuite();
  const tr = useTr();
  return (
    <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {MODULES.map((m) => (
        <Reveal as="li" key={m.slug} className="min-w-0">
          <div className="card stretched-card group flex h-full flex-col rounded-xl p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="icon-tile flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-st-surface text-st-text-muted transition-colors duration-300 group-hover:text-st-text">
                <ModuleIcon slug={m.slug} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col items-start break-words">
                <h3 className="font-display text-2xl leading-none tracking-[-0.02em] text-st-text">
                  <Link href={`/suite/${m.slug}`} className="stretched-link">
                    {m.name}
                  </Link>
                </h3>
                <span className="mt-1.5 text-[11px] font-medium leading-snug tracking-[0.12em] uppercase text-st-text-muted/80">
                  {m.category}
                </span>
                {m.addOn && (
                  <span className="mt-2 rounded-full border border-st-border px-2.5 py-0.5 text-[11px] tracking-wide text-st-text-muted">
                    {HOME.modules.addOn}
                  </span>
                )}
              </div>
            </div>
            <p className="mt-4 flex-1 text-[13.5px] leading-[1.65] text-st-text-muted">
              <ProductText mark={tr(MODULE_KEY[m.slug])}>{m.card}</ProductText>
            </p>
            <div className="mt-5 flex items-end justify-between gap-3 border-t border-st-border pt-4">
              <span className="min-w-0 text-[13px] leading-[1.4] text-st-text">
                <ProductText>{m.priceHint}</ProductText>
              </span>
              <span aria-hidden="true" className="text-st-text-muted transition-transform duration-300 group-hover:translate-x-0.5">
                →
              </span>
            </div>
          </div>
        </Reveal>
      ))}
    </ul>
  );
}

/** Ready, Customised, Custom build. */
export function WaysToBuy({ id, showMore = true }: { id?: string; showMore?: boolean }) {
  const { HOME, WAYS_TO_BUY } = useSuite();
  const tr = useTr();
  return (
    <Section id={id}>
      <SectionHead label={HOME.ways.eyebrow} title={HOME.ways.title} />
      <ol className="mt-10 grid grid-cols-1 gap-3 md:grid-cols-3">
        {WAYS_TO_BUY.map((way, i) => (
          <Reveal as="li" key={way.name} className="card flex flex-col rounded-2xl p-6 sm:p-8">
            <span className="gradient-text font-display text-lg">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-3 font-display text-3xl leading-tight tracking-[-0.02em] text-st-text md:text-[1.75rem] lg:text-3xl"><ProductText>{way.name}</ProductText></h3>
            <p className="mt-3 flex-1 text-[14.5px] leading-[1.7] text-st-text-muted"><ProductText mark={tr(WAY_KEY[WAYS_EN[i].name])}>{way.body}</ProductText></p>
            <p className="mt-6 border-t border-st-border pt-4 text-[13px] leading-[1.6] text-st-gold-light/90">
              <ProductText>{way.price}</ProductText>
            </p>
          </Reveal>
        ))}
      </ol>
      {showMore && (
        <div className="mt-6">
          <ArrowLink href="/custom">{HOME.ways.more}</ArrowLink>
        </div>
      )}
    </Section>
  );
}

/** The four industry pages, as tiles. */
export function IndustryTiles() {
  const { HOME, INDUSTRIES } = useSuite();
  return (
    <Section id="industries">
      <SectionHead label={HOME.industries.eyebrow} title={HOME.industries.title} sub={HOME.industries.sub} />
      <ul className="mt-10 grid grid-cols-1 gap-3 md:grid-cols-2">
        {INDUSTRIES.map((industry) => (
          <Reveal as="li" key={industry.slug} className="min-w-0">
            <div className="card stretched-card group flex h-full flex-col rounded-2xl p-6 sm:p-8">
              <h3 className="font-display text-[1.75rem] leading-[1.2] tracking-[-0.02em] text-st-text">
                <Link href={`/industries/${industry.slug}`} className="stretched-link">
                  {industry.name}
                </Link>
              </h3>
              <p className="mt-3 flex-1 text-[14.5px] leading-[1.65] text-st-text-muted">
                <ProductText>{industry.tile}</ProductText>
              </p>
              <div className="mt-6 grid grid-cols-1 gap-1 border-t border-st-border pt-4 text-[13px] leading-[1.5]">
                <span className="text-st-text-muted">
                  <ProductText>{industry.tileModules}</ProductText>
                </span>
                <span className="flex items-end justify-between gap-3">
                  <span className="min-w-0 text-st-gold-light/90">
                    <ProductText>{industry.tilePrice}</ProductText>
                  </span>
                  <span aria-hidden="true" className="text-st-text-muted transition-transform duration-300 group-hover:translate-x-0.5">
                    →
                  </span>
                </span>
              </div>
            </div>
          </Reveal>
        ))}
      </ul>
      <p className="mt-6 text-[14px] leading-[1.7] text-st-text-muted">
        <ProductText>{HOME.industries.other}</ProductText>{" "}
        <a href="#contact" className="inline-flex min-h-[44px] items-center text-st-blue-light underline-offset-4 hover:underline">
          {HOME.story.primary}
        </a>
      </p>
    </Section>
  );
}

/**
 * One line and a link: grants have their own page, and the homepage, read
 * from every country, makes no grant claims (Robert, 28 Dec 2026). The id
 * keeps old /#grants links landing here.
 */
export function GrantsBand() {
  const { HOME } = useSuite();
  return (
    <section id="grants" className="relative py-4 sm:py-6">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <Reveal className="flex flex-col gap-1 border-y border-st-border py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
          <p className="py-2 text-[14px] leading-[1.6] text-st-text-muted">{HOME.grants.line}</p>
          <div className="shrink-0">
            <ArrowLink href="/grants">{HOME.grants.link}</ArrowLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** What clients say, in the exact words they approved (English on every
 *  language's page). */
export function Testimonials() {
  const { HOME } = useSuite();
  return (
    <Section id="testimonials">
      <SectionHead label={HOME.testimonials.eyebrow} title={HOME.testimonials.title} />
      {TESTIMONIALS.map((t) => (
        <Reveal key={t.name} className="card mt-10 rounded-2xl p-6 sm:p-10">
          <figure lang="en">
            <blockquote className="max-w-4xl font-display text-xl leading-[1.5] tracking-[-0.01em] text-st-text sm:text-2xl">
              “{t.quote}”
            </blockquote>
            <figcaption className="mt-6 border-t border-st-border pt-5 text-[14.5px] leading-[1.6] text-st-text-muted">
              <span className="block font-medium text-st-text">{t.name}</span>
              {t.role}, {t.company}
            </figcaption>
          </figure>
        </Reveal>
      ))}
    </Section>
  );
}

/** One person, data in Singapore, an agreed go-live date; then the steps. */
export function HowItWorks({ id }: { id?: string }) {
  const { HOME, HOW_STARTECH_WORKS } = useSuite();
  const tr = useTr();
  return (
    <Section id={id}>
      <SectionHead label={HOME.how.eyebrow} title={HOME.how.title} />
      <ul className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
        {HOW_STARTECH_WORKS.map((point, i) => (
          <Reveal as="li" key={point.lead} className="border-t border-st-border pt-6">
            <h3 className="font-display text-2xl leading-[1.25] tracking-[-0.02em] text-st-text"><ProductText>{point.lead}</ProductText></h3>
            <p className="mt-3 text-[14.5px] leading-[1.7] text-st-text-muted"><ProductText mark={HOW_KEY[HOW_EN[i].lead] && tr(HOW_KEY[HOW_EN[i].lead])}>{point.detail}</ProductText></p>
          </Reveal>
        ))}
      </ul>
      <Reveal className="card mt-10 rounded-2xl p-6 sm:p-8">
        <Steps />
      </Reveal>
    </Section>
  );
}

/** The five steps, joined by one line that draws itself when read. */
function Steps() {
  const { HOW_STEPS } = useSuite();
  const [ref, lit] = useReadingZone<HTMLOListElement>(0);
  return (
    <ol ref={ref} className={`steps grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5${lit ? " lit" : ""}`}>
      {HOW_STEPS.map((step, i) => (
        <li key={step.lead} className="step min-w-0" style={{ "--i": i } as CSSProperties}>
          <div className="step-num mb-2 text-[11px] font-medium tracking-[0.2em]">
            {String(i + 1).padStart(2, "0")}
          </div>
          <h3 className="text-[15px] font-medium text-st-text"><ProductText>{step.lead}</ProductText></h3>
          <p className="mt-1.5 text-[13.5px] leading-[1.6] text-st-text-muted"><ProductText>{step.detail}</ProductText></p>
        </li>
      ))}
    </ol>
  );
}

/** Questions and straight answers; one open at a time. */
export function Faq() {
  const { HOME, FAQ } = useSuite();
  const tr = useTr();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <Section id="faq">
      <SectionHead label={HOME.faq.eyebrow} title={HOME.faq.title} />
      <div className="mt-10 max-w-4xl space-y-3">
        {FAQ.map((item, i) => {
          const isOpen = open === i;
          const panel = `faq-answer-${i}`;
          return (
            <div
              key={item.q}
              className={`overflow-hidden rounded-xl border transition-colors duration-[400ms] ${
                isOpen ? "border-st-border-hover bg-st-bg-card" : "border-st-border"
              }`}
            >
              <h3>
                <button
                  type="button"
                  onClick={() => {
                    haptic("select");
                    setOpen(isOpen ? null : i);
                  }}
                  aria-expanded={isOpen}
                  aria-controls={panel}
                  className="flex min-h-[44px] w-full items-start gap-4 px-5 py-5 text-left sm:px-6"
                >
                  <span
                    className={`min-w-0 flex-1 font-display text-lg leading-[1.35] tracking-[-0.01em] sm:text-xl ${
                      isOpen ? "text-st-text" : "text-st-text-muted"
                    }`}
                  >
                    <NoProductLinks>
                      <ProductText>{item.q}</ProductText>
                    </NoProductLinks>
                  </span>
                  <span aria-hidden="true" className="mt-1 flex h-6 w-6 flex-none items-center justify-center">
                    <svg
                      className={`h-3.5 w-3.5 text-st-text-muted transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                  </span>
                </button>
              </h3>
              <div
                id={panel}
                aria-hidden={!isOpen}
                className={`grid transition-all duration-500 ease-out ${
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="border-t border-st-border/60 mx-5 pb-6 pt-5 text-[15px] leading-[1.75] text-st-text-muted sm:mx-6">
                    <ProductText mark={FAQ_KEY[FAQ_EN[i].q] && tr(FAQ_KEY[FAQ_EN[i].q])}>{item.a}</ProductText>
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
