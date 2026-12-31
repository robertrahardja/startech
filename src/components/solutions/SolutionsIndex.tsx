import { useInView } from "../../hooks/useInView";
import { AI_CHAT_ENABLED } from "../../lib/features";
import { Actions, PageIntro, SectionHead } from "../suite/ui";
import { SOLUTION_ICONS } from "./icons";
import Link from "./Link";
import { SOLUTIONS } from "./solutionsData";
import type { Solution } from "./solutionsData";

/* ─── Solutions Index Page ─────────────────────────────────────────────── */
export default function SolutionsIndex({ onAskAi }: { onAskAi: () => void }) {
  return (
    <>
      <PageIntro
        model="demos"
        eyebrow="Sample data"
        title="Working demos"
        intro="Each demo runs on sample data, so you can see it work before you talk to us. Any of them can become part of a system built around your own business."
      >
        <Actions primary={{ href: "#demos", label: "Pick a demo" }} secondary={{ href: "/#contact", label: "Talk to us" }} />
      </PageIntro>

      {/* Demos */}
      <DemoGrid />

      {/* Bottom CTA */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <h2 className="mb-4 text-3xl tracking-[-0.03em] text-st-text sm:text-4xl md:text-5xl">
            Don't see your process here?
          </h2>
          <p className="mb-8 max-w-2xl text-sm font-normal leading-relaxed text-st-text-muted sm:text-base">
            Send us one spreadsheet you would like to replace, and we will show
            it working as a system. Free, and no commitment.
          </p>
          <button
            onClick={AI_CHAT_ENABLED ? onAskAi : () => { window.location.href = "/#contact"; }}
            className="hero-btn-primary relative overflow-hidden rounded-xl px-8 py-3.5 text-sm font-normal tracking-wide text-st-text transition-all duration-500"
          >
            <span className="relative z-10">
              {AI_CHAT_ENABLED ? "Talk to Our AI Advisor" : "Talk to us"}
            </span>
          </button>
        </div>
      </section>
    </>
  );
}

/* ─── Demo Grid ────────────────────────────────────────────────────────── */
function DemoGrid() {
  return (
    <section id="demos" className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <SectionHead
          className="mb-10 sm:mb-12"
          label="Try one"
          title="Pick a demo, see it run"
          sub="Open any card to try it with sample data."
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SOLUTIONS.map((solution, i) => (
            <SolutionCard key={solution.slug} solution={solution} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Solution Card ────────────────────────────────────────────────────── */
function SolutionCard({
  solution,
  index,
}: {
  solution: Solution;
  index: number;
}) {
  const [ref, isInView] = useInView({ threshold: 0.1 });

  return (
    <Link href={`/solutions/${solution.slug}`}>
      <div
        ref={ref}
        className={`card group h-full rounded-xl p-5 sm:p-6 ${isInView ? "reveal visible" : "reveal"}`}
        style={{ transitionDelay: `${index * 60}ms` }}
      >
        <div className="flex h-full flex-col">
          {/* Icon */}
          <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-st-surface text-st-text-muted transition-colors duration-300 group-hover:text-st-text">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d={SOLUTION_ICONS[solution.icon]} />
            </svg>
          </div>

          {/* Title */}
          <h3 className="mb-2 text-sm font-medium tracking-wide text-st-text md:text-base">
            {solution.title}
          </h3>

          {/* Tagline */}
          <p className="mb-4 flex-1 text-[13px] font-normal leading-relaxed text-st-text-muted">
            {solution.tagline}
          </p>

          {/* View arrow */}
          <div className="flex items-center justify-end border-t border-st-border pt-4">
            <span className="text-[10px] font-medium tracking-[0.15em] uppercase text-st-text-muted/40 transition-colors duration-300 group-hover:text-st-gold-light/60">
              Try the demo
              <svg
                className="ml-1 inline h-3 w-3"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
