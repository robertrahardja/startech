import Contact from "../components/Contact";
import { Demo3D, DemoTips } from "../components/suite/Demo3D";
import { ArrowLink, Bullets, EnglishPage, PageActions, PageIntro, Reveal, Section, SectionHead } from "../components/suite/ui";
import { useSuite, useTr } from "../i18n/suiteText";

/**
 * /renovation: 3D drawings, cutting list and quote from one floor plan, with
 * a change log the homeowner signs (released 28 Dec 2026). The live demo is
 * public/demos/renovation/, framed like the /3d motor. No prices on the site:
 * the demo's quote shows quantities, and the firm's own rates set the prices.
 */
export default function RenovationPage() {
  const { RENOVATION: r, RENOVATION_FORM } = useSuite();
  const tr = useTr();
  return (
    <EnglishPage>
      <PageIntro
        eyebrow={r.eyebrow}
        title={r.headline}
        intro={r.intro}
        aside={
          <a href="#demo" className="explorer-hero group relative flex flex-col items-center" aria-label={tr("Try the live demo")}>
            <img src="/demos/renovation/poster.webp" alt={tr("A sample kitchen plan with cabinets, shown in plan and in 3D")} className="for-dark relative z-10 w-full" />
            <img src="/demos/renovation/poster-light.webp" alt={tr("A sample kitchen plan with cabinets, shown in plan and in 3D")} className="for-light relative z-10 w-full" />
            <span className="relative z-20 mt-3 whitespace-nowrap rounded-full border border-st-border bg-st-bg/70 px-4 py-1.5 text-[12px] tracking-wide text-st-text-muted backdrop-blur transition-colors group-hover:text-st-text">
              {tr("Live demo below")}
            </span>
          </a>
        }
      >
        <PageActions secondary={{ href: "#demo", label: tr("Try the live demo") }} />
      </PageIntro>

      <Section id="demo">
        <SectionHead label={tr("Live demo")} title={r.demo.title} sub={r.demo.sub} />
        <Reveal className="mt-10">
          <Demo3D
            src="/demos/renovation/index.html"
            poster="/demos/renovation/poster.webp"
            posterLight="/demos/renovation/poster-light.webp"
            title={tr("Interactive demo: kitchen cabinets, cutting list, quote and change log")}
            cta={tr("Open the demo")}
            sub={tr("Works on phones · sample data")}
          />
        </Reveal>
        <DemoTips items={r.demo.tips} />
      </Section>

      <Section>
        <SectionHead label={tr("What you get")} title={r.get.title} />
        <div className="mt-10 grid grid-cols-1 gap-3 lg:grid-cols-3">
          {r.get.items.map((item, i) => (
            <Reveal as="article" key={item.title} className="card flex flex-col rounded-2xl p-6 sm:p-8">
              <span className="font-display text-5xl leading-none text-st-gold-light/80">0{i + 1}</span>
              <h3 className="mt-6 font-display text-3xl leading-tight tracking-[-0.02em] text-st-text">{item.title}</h3>
              <p className="mt-3 text-[15px] leading-[1.7] text-st-text-muted">{item.body}</p>
              <Bullets items={item.points} className="mt-5" />
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <Reveal className="max-w-3xl rounded-2xl border border-st-border p-6 sm:p-10">
          <h2 className="font-display text-3xl leading-[1.2] tracking-[-0.02em] text-st-text">{r.why.title}</h2>
          <p className="mt-4 text-[16px] leading-[1.7] text-st-text-muted">{r.why.body}</p>
        </Reveal>
      </Section>

      <Section>
        <SectionHead label={tr("Who it is for")} title={r.who.title} />
        <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {r.who.items.map((w) => (
            <Reveal as="li" key={w.title} className="card rounded-xl p-5 sm:p-6">
              <h3 className="font-display text-xl text-st-text">{w.title}</h3>
              <p className="mt-2 text-[13.5px] leading-[1.6] text-st-text-muted">{w.body}</p>
            </Reveal>
          ))}
        </ul>
      </Section>

      <Section>
        <SectionHead label={tr("How it works")} title={r.how.title} />
        <ol className="mt-10 grid grid-cols-1 gap-3 md:grid-cols-4">
          {r.how.steps.map((s, i) => (
            <Reveal as="li" key={s.title} className="border-t border-st-border pt-5">
              <span className="text-[11px] font-medium tracking-[0.2em] text-st-gold-light">{tr("STEP %n%").replace("%n%", String(i + 1))}</span>
              <h3 className="mt-3 font-display text-2xl text-st-text">{s.title}</h3>
              <p className="mt-2 text-[14px] leading-[1.65] text-st-text-muted">{s.body}</p>
            </Reveal>
          ))}
        </ol>
        <div className="mt-10">
          <ArrowLink href="/3d">{tr("3D, CAD and animation: drawings, models and films")}</ArrowLink>
        </div>
      </Section>

      <Contact copy={RENOVATION_FORM} topic="custom" />
    </EnglishPage>
  );
}

