import { useState } from "react";
import { useInView } from "../hooks/useInView";
import { haptic } from "../lib/haptics";
import { useI18n } from "../i18n";
import Link from "./solutions/Link";
import { SOLUTIONS } from "./solutions/solutionsData";
import type { CaseStudy } from "./caseStudiesData";
import { ProductText } from "./suite/ProductText";

/** Full-detail card, every section visible at once — the desktop reading
 *  experience, where the two-column layout gives each case room without
 *  turning the page into a long scroll. */
function CaseCard({ study, index }: { study: CaseStudy; index: number }) {
  const { t } = useI18n();
  const [ref, isInView] = useInView({ threshold: 0.1 });

  return (
    <div
      ref={ref}
      className={`group reveal-scroll relative border-t border-st-border pt-8 transition-all duration-700 ${
        isInView ? "reveal visible" : "reveal"
      }`}
      style={{ transitionDelay: `${index * 90}ms` }}
    >
      {/* Sector / market line */}
      <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-medium tracking-[0.18em] uppercase text-st-text-muted">
        <span className="text-st-blue-light">{study.sector}</span>
        <span className="h-2.5 w-px bg-st-text-muted/30" />
        <span>{study.market}</span>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
        <div>
          <h3 className="font-display text-2xl leading-[1.25] tracking-[-0.02em] text-st-text md:text-3xl">
            {study.title}
          </h3>

          <div className="mt-6 space-y-5">
            <div>
              <div className="label-in mb-1.5 text-[10px] font-medium tracking-[0.16em] uppercase text-st-pink">
                {t.work.before}
              </div>
              <p className="read-in text-sm font-normal leading-[1.75] text-st-text-muted">
                {study.before}
              </p>
            </div>
            <div>
              <div className="label-in mb-1.5 text-[10px] font-medium tracking-[0.16em] uppercase text-st-blue-light">
                {t.work.built}
              </div>
              <p className="read-in text-sm font-normal leading-[1.75] text-st-text-muted">
                {study.built}
              </p>
            </div>
          </div>
        </div>

        {/* Right rail: the number, then the checkable details */}
        <div className="lg:pt-1">
          {/* The result panel: two columns.

              A figure column sized to its content, and a text column beside
              it carrying the label and the caption. A vertical divider marks
              the split, so the two read as related halves of one panel rather
              than a heading stacked over a number.

              The figure column has a minimum width, so a one-character "2"
              and a five-character "7,060" both anchor the same left edge and
              the text column starts at the same place in every card. */}
          <div className="metric-tile relative flex items-stretch gap-5 overflow-hidden rounded-xl border border-st-border bg-st-bg-card p-5 transition-all duration-500">
            <div className="brand-rule absolute inset-x-0 top-0 h-px" />

            <div className="flex min-w-[4.5rem] shrink-0 items-center justify-center">
              <span className="gradient-text font-display text-5xl leading-none tracking-[-0.03em]">
                {study.metric.figure}
              </span>
            </div>

            <div className="w-px shrink-0 bg-st-border" aria-hidden="true" />

            <div className="flex min-w-0 flex-1 flex-col justify-center py-1">
              <div className="text-[10px] font-medium tracking-[0.18em] uppercase text-st-text-muted/70">
                {t.work.result}
              </div>
              <div className="mt-2 text-[12.5px] font-medium leading-[1.55] text-st-text-muted">
                {study.metric.caption}
              </div>
            </div>
          </div>

          <ul className="mt-5 space-y-3">
            {study.detail.map((d, i) => (
              <li key={i} className="flex gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-[7px] h-1 w-1 flex-none rounded-full bg-st-text-muted/50"
                />
                <span className="text-[12.5px] font-normal leading-[1.65] text-st-text-muted/90">
                  {d}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

type CaseTab = "before" | "built" | "result" | "details";
const CASE_TABS: CaseTab[] = ["before", "built", "result", "details"];

/** One company's case study, swiped to on the outer rail. Reading a full
 *  before/built/result/details case top-to-bottom on a phone means passing
 *  three more of these to reach the next section — so within the card only
 *  one section shows at a time, switched with tabs instead of scrolled
 *  past. */
function MobileCaseCard({ study }: { study: CaseStudy }) {
  const { t } = useI18n();
  const [tab, setTab] = useState<CaseTab>("before");

  const tabLabel: Record<CaseTab, string> = {
    before: t.work.before,
    built: t.work.built,
    result: t.work.result,
    details: t.work.details,
  };

  return (
    <div className="card h-full rounded-xl p-6">
      <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-medium tracking-[0.18em] uppercase text-st-text-muted">
        <span className="text-st-blue-light">{study.sector}</span>
        <span className="h-2.5 w-px bg-st-text-muted/30" />
        <span>{study.market}</span>
      </div>

      <h3 className="font-display text-xl leading-[1.3] tracking-[-0.02em] text-st-text">
        {study.title}
      </h3>

      <div
        role="tablist"
        aria-label={t.work.before}
        // Tabs keep at least their longest word (min-w-min) and wrap to a
        // second row when a language's labels cannot share one (pt at 320 px).
        className="mt-5 flex flex-wrap gap-1 rounded-lg bg-st-surface p-1"
      >
        {CASE_TABS.map((key) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => {
              haptic("select");
              setTab(key);
            }}
            className={`min-h-[44px] min-w-min flex-1 rounded-md px-1 py-2 text-[10.5px] font-medium leading-tight tracking-wide transition-colors duration-300 ${
              tab === key
                ? "bg-st-bg-card text-st-text"
                : "text-st-text-muted/70"
            }`}
          >
            {tabLabel[key]}
          </button>
        ))}
      </div>

      <div className="mt-5 min-h-[9.5rem]" role="tabpanel">
        {tab === "before" && (
          <p className="text-[13.5px] font-normal leading-[1.75] text-st-text-muted">
            {study.before}
          </p>
        )}

        {tab === "built" && (
          <p className="text-[13.5px] font-normal leading-[1.75] text-st-text-muted">
            {study.built}
          </p>
        )}

        {tab === "result" && (
          <div className="metric-tile relative flex items-stretch gap-4 overflow-hidden rounded-xl border border-st-border bg-st-bg-card p-4">
            <div className="brand-rule absolute inset-x-0 top-0 h-px" />
            <div className="flex min-w-[4rem] shrink-0 items-center justify-center">
              <span className="gradient-text font-display text-4xl leading-none tracking-[-0.03em]">
                {study.metric.figure}
              </span>
            </div>
            <div className="w-px shrink-0 bg-st-border" aria-hidden="true" />
            <div className="flex min-w-0 flex-1 flex-col justify-center py-1">
              <div className="text-[10px] font-medium tracking-[0.18em] uppercase text-st-text-muted/70">
                {t.work.result}
              </div>
              <div className="mt-2 text-[12px] font-medium leading-[1.55] text-st-text-muted">
                {study.metric.caption}
              </div>
            </div>
          </div>
        )}

        {tab === "details" && (
          <ul className="space-y-3">
            {study.detail.map((d, i) => (
              <li key={i} className="flex gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-[7px] h-1 w-1 flex-none rounded-full bg-st-text-muted/50"
                />
                <span className="text-[12.5px] font-normal leading-[1.65] text-st-text-muted/90">
                  {d}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/** The cases one under another, each internally tabbed (see
 *  MobileCaseCard). Mobile/tablet only; lg: shows the full CaseCard list
 *  instead, where there is room to read everything at once.
 *
 *  This was a sideways swipe rail. The homepage now carries the cases as
 *  proof under StarTech Suite, and a rail leaves two of the three cases
 *  past the screen edge, where a visitor who does not swipe never sees
 *  them (and the 8-width text check flags them). */
function MobileCaseList({ cases }: { cases: CaseStudy[] }) {
  return (
    <div className="space-y-3 lg:hidden">
      {cases.map((study) => (
        <MobileCaseCard key={study.title} study={study} />
      ))}
    </div>
  );
}

/**
 * `header` replaces the section's eyebrow, title and lead: the homepage
 * shows the cases as proof of build skill behind StarTech Suite.
 */
export default function CaseStudies({
  header,
}: {
  header?: { eyebrow: string; title: string; sub: string };
}) {
  const { t } = useI18n();
  const [ref, isInView] = useInView({ threshold: 0.1 });
  const head = header ?? { eyebrow: t.work.eyebrow, title: t.work.title, sub: t.work.sub };

  return (
    <section id="work" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div
          ref={ref}
          className={`mb-16 max-w-2xl ${isInView ? "reveal visible" : "reveal"}`}
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="brand-rule h-px w-10" />
            <span className="text-[10px] font-medium tracking-[0.22em] uppercase text-st-text-muted">
              <ProductText>{head.eyebrow}</ProductText>
            </span>
          </div>
          <h2 className="font-display text-3xl leading-[1.2] tracking-[-0.03em] text-st-text sm:text-4xl md:text-5xl">
            <ProductText>{head.title}</ProductText>
          </h2>
          <p className="mt-5 text-[14px] font-normal leading-[1.7] text-st-text-muted/70">
            <ProductText>{head.sub}</ProductText>
          </p>
        </div>

        <MobileCaseList cases={t.work.cases} />

        <div className="hidden lg:block lg:space-y-14">
          {t.work.cases.map((study, i) => (
            <CaseCard key={study.title} study={study} index={i} />
          ))}
        </div>

        {/* The demos are not client work, so they sit outside the case list:
            a way to see something run, not a fourth case. */}
        <div className="mt-14 flex flex-col items-start gap-4 rounded-xl border border-st-border bg-st-bg-card p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:p-7">
          <p className="max-w-xl text-[14px] font-normal leading-[1.7] text-st-text-muted">
            {t.work.demosLine.replace("{count}", String(SOLUTIONS.length))}
          </p>
          <Link
            href="/solutions"
            className="hero-btn-secondary relative inline-flex min-h-[44px] shrink-0 items-center overflow-hidden rounded-xl px-6 text-[13px] font-normal tracking-wide text-st-text-muted transition-all duration-500 hover:text-st-text"
          >
            <span className="relative z-10">{t.work.demosLink} →</span>
          </Link>
        </div>

        <p className="mt-12 max-w-2xl border-t border-st-border pt-8 text-[12.5px] font-normal leading-[1.7] text-st-text-muted/80">
          {t.work.disclaimer}
        </p>
      </div>
    </section>
  );
}
