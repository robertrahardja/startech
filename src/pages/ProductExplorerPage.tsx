import { Demo3D, DemoTips } from "../components/suite/Demo3D";
import Contact from "../components/Contact";
import { WatchButton } from "../components/suite/FilmButton";
import { ArrowLink, EnglishPage, PageActions, PageIntro, Reveal, Section, SectionHead, Bullets } from "../components/suite/ui";
import { filmSources } from "../data/film";
import { useI18n } from "../i18n";
import { useSuite, useTr } from "../i18n/suiteText";

/**
 * /3d: the 3D product explorer service (Robert, 25 Dec 2026: "offer this
 * also as a service to build. Wow the client"). The live demo is the pitch:
 * a real CAD assembly in our own viewer (public/demos/motor/, three.js
 * hosted on this site), framed here. It loads only when the visitor asks,
 * so the page stays light. No prices on the site.
 */
export default function ProductExplorerPage() {
  const { EXPLORER, EXPLORER_FORM, PARTS_DEMO, PLACES_FILM, HUB_FILM } = useSuite();
  const tr = useTr();
  const { locale } = useI18n();
  return (
    <EnglishPage>
      <PageIntro
        eyebrow={EXPLORER.eyebrow}
        title={EXPLORER.headline}
        intro={EXPLORER.intro}
        aside={
          <a href="#demo" className="explorer-hero group relative flex flex-col items-center" aria-label={tr("Try the live 3D demo")}>
            <img src="/demos/motor/poster.webp" alt={tr("An exploded 3D view of a motor on a bracket, with numbered parts")} className="for-dark relative z-10 w-full" />
            <img src="/demos/motor/poster-light.webp" alt={tr("An exploded 3D view of a motor on a bracket, with numbered parts")} className="for-light relative z-10 w-full" />
            <span className="relative z-20 mt-3 whitespace-nowrap rounded-full border border-st-border bg-st-bg/70 px-4 py-1.5 text-[12px] tracking-wide text-st-text-muted backdrop-blur transition-colors group-hover:text-st-text">
              {tr("Live 3D model below")}
            </span>
          </a>
        }
      >
        <PageActions secondary={{ href: "#demo", label: tr("Try the live demo") }} />
      </PageIntro>

      <Section id="demo">
        <SectionHead label={tr("Live demo")} title={EXPLORER.demo.title} sub={EXPLORER.demo.sub} />
        <Reveal className="mt-10">
          <Demo3D src="/demos/motor/index.html" poster="/demos/motor/poster.webp" posterLight="/demos/motor/poster-light.webp" title={tr("Interactive 3D demo: motor and bracket, 18 parts")} cta={tr("Open the 3D model")} sub={tr("Loads about 2 MB · works on phones")} />
        </Reveal>
        <DemoTips items={EXPLORER.demo.tips} />
      </Section>

      <Section id="parts">
        <SectionHead label={tr("Spare parts")} title={PARTS_DEMO.title} sub={PARTS_DEMO.sub} />
        <Reveal className="mt-10">
          <Demo3D src="/demos/parts/index.html" poster="/demos/parts/poster.webp" posterLight="/demos/parts/poster-light.webp" title={tr("Interactive demo: spare-parts catalogue with work steps")} cta={tr("Open the parts catalogue")} sub={tr("Works on phones · sample data")} />
        </Reveal>
        <DemoTips items={PARTS_DEMO.tips} />
      </Section>

      <Section>
        <SectionHead label={tr("What you get")} title={EXPLORER.get.title} />
        <div className="mt-10 grid grid-cols-1 gap-3 lg:grid-cols-3">
          {EXPLORER.get.items.map((item, i) => (
            <Reveal as="article" key={item.title} className="card flex flex-col rounded-2xl p-6 sm:p-8">
              <span className="font-display text-5xl leading-none text-st-gold-light/80">0{i + 1}</span>
              <h3 className="mt-6 font-display text-3xl leading-tight tracking-[-0.02em] text-st-text">{item.title}</h3>
              <p className="mt-3 text-[15px] leading-[1.7] text-st-text-muted">{item.body}</p>
              <Bullets items={item.points} className="mt-5" />
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-8">
          <WatchButton film={EXPLORER.film} label={tr("Watch an explainer film")} sub={tr("StarTech in one minute · made the same way")} />
        </Reveal>
      </Section>

      <Section id="films">
        <div className="film-band grid grid-cols-1 items-center gap-8 rounded-2xl border border-st-border p-7 sm:p-10 md:grid-cols-[minmax(0,1fr)_auto] md:gap-14">
          <div className="min-w-0">
            <SectionHead label={tr("3D films")} title={PLACES_FILM.title} sub={PLACES_FILM.sub} />
            <Bullets items={PLACES_FILM.points} className="mt-6" />
          </div>
          <Reveal>
            <WatchButton film={HUB_FILM} label={tr("Watch the sample film")} sub={`${tr("A community hub, in 3D")} · ${filmSources(HUB_FILM, locale).length}`} large />
          </Reveal>
        </div>
      </Section>

      <Section>
        <SectionHead label={tr("Who it is for")} title={EXPLORER.who.title} sub={EXPLORER.who.sub} />
        <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {EXPLORER.who.items.map((w) => (
            <Reveal as="li" key={w.title} className="card rounded-xl p-5 sm:p-6">
              <h3 className="font-display text-xl text-st-text">{w.title}</h3>
              <p className="mt-2 text-[13.5px] leading-[1.6] text-st-text-muted">{w.body}</p>
            </Reveal>
          ))}
        </ul>
      </Section>

      <Section>
        <SectionHead label={tr("How it works")} title={EXPLORER.how.title} />
        <ol className="mt-10 grid grid-cols-1 gap-3 md:grid-cols-4">
          {EXPLORER.how.steps.map((s, i) => (
            <Reveal as="li" key={s.title} className="border-t border-st-border pt-5">
              <span className="text-[11px] font-medium tracking-[0.2em] text-st-gold-light">{tr("STEP %n%").replace("%n%", String(i + 1))}</span>
              <h3 className="mt-3 font-display text-2xl text-st-text">{s.title}</h3>
              <p className="mt-2 text-[14px] leading-[1.65] text-st-text-muted">{s.body}</p>
            </Reveal>
          ))}
        </ol>
        <Reveal className="mt-12 max-w-3xl rounded-2xl border border-st-border p-6 sm:p-8">
          <h3 className="font-display text-2xl text-st-text">{EXPLORER.privacy.title}</h3>
          <p className="mt-3 text-[15px] leading-[1.7] text-st-text-muted">{EXPLORER.privacy.body}</p>
        </Reveal>
        <div className="mt-8">
          <ArrowLink href="/renovation">{tr("For renovation firms: 3D drawings, cutting list and quote")}</ArrowLink>
        </div>
      </Section>

      <Contact copy={EXPLORER_FORM} topic="custom" />
    </EnglishPage>
  );
}
