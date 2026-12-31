import { useInView } from "../../hooks/useInView";
import DemoSection from "../demos/DemoSection";
import Link from "./Link";
import type { Solution } from "./solutionsData";
import { Actions, Breadcrumb, PageIntro, SectionHead } from "../suite/ui";

/* ─── Main Solution Page ───────────────────────────────────────────────── */
export default function SolutionPage({
  solution,
}: {
  solution: Solution;
  /** Passed by the app shell; the spreadsheet CTA links to the contact form instead. */
  onAskAi?: () => void;
}) {
  return (
    <>
      <PageIntro
        model="demos"
        detail={solution.icon}
        compact
        breadcrumb={<Breadcrumb href="/solutions" parent="Working demos" current={solution.title} />}
        title={solution.title}
        intro={solution.tagline}
      >
        <Actions primary={{ href: "#try-it", label: "Try the demo" }} secondary={{ href: "/solutions", label: "See all demos" }} />
      </PageIntro>

      {/* ── Try It Demo: the page, not a section of it ── */}
      <DemoSection slug={solution.slug} title={solution.title} />

      {/* ── Key Features ── */}
      <FeaturesSection features={solution.features} />

      {/* ── CTA ── */}
      <CtaSection />
    </>
  );
}

/* ─── Features Section ─────────────────────────────────────────────────── */
function FeaturesSection({ features }: { features: string[] }) {
  const [ref, isInView] = useInView({ threshold: 0.1 });

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <SectionHead
          className="mb-8 sm:mb-10"
          label="Features"
          title="What it does"
          sub="What this demo shows. In your system, it works on your own data and rules."
        />

        <div
          ref={ref}
          className={`grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 ${isInView ? "reveal visible" : "reveal"}`}
        >
          {features.map((feature, i) => (
            <div
              key={i}
              className="flex items-start gap-3 rounded-lg border border-st-border bg-st-bg-card/50 p-4"
              style={{ transitionDelay: `${i * 50}ms` }}
            >
              <svg
                className="mt-0.5 h-4 w-4 shrink-0 text-st-gold-light/60"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
              <span className="text-[13px] font-normal leading-relaxed text-st-text-muted">
                {feature}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── CTA Section ──────────────────────────────────────────────────────────
 * The demo runs on sample data; the next step is the spreadsheet offer, not
 * a subscription.
 */
function CtaSection() {
  const [ref, isInView] = useInView({ threshold: 0.15 });

  return (
    <section className="py-20 sm:py-28">
      <div
        ref={ref}
        className={`mx-auto max-w-7xl px-6 sm:px-8 ${isInView ? "reveal visible" : "reveal"}`}
      >
        <h2 className="mb-4 text-3xl tracking-[-0.03em] text-st-text sm:text-4xl md:text-5xl">
          Want this in your own system?
        </h2>
        <p className="mb-8 max-w-2xl text-sm font-normal leading-relaxed text-st-text-muted sm:text-base">
          This demo runs on sample data. Send us one spreadsheet you would like
          to replace, and we will show it working as a system. Free, and no
          commitment.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a
            href="/#contact"
            className="hero-btn-primary relative overflow-hidden rounded-xl px-8 py-3.5 text-sm font-normal tracking-wide text-st-text transition-all duration-500"
          >
            <span className="relative z-10">Send us a spreadsheet</span>
          </a>
          <Link
            href="/solutions"
            className="hero-btn-secondary relative overflow-hidden rounded-xl px-8 py-3.5 text-sm font-normal tracking-wide text-st-text-muted transition-all duration-500 hover:text-st-text"
          >
            <span className="relative z-10">See all demos</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
