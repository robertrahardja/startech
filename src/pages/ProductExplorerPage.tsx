import { Demo3D, DemoTips } from "../components/suite/Demo3D";
import Contact from "../components/Contact";
import { WatchButton } from "../components/suite/FilmButton";
import { ArrowLink, EnglishPage, PageActions, PageIntro, Reveal, Section, SectionHead, Bullets } from "../components/suite/ui";
import { filmSources } from "../data/film";
import { useI18n } from "../i18n";
import { useSuite, useTr } from "../i18n/suiteText";

/**
 * /3d: 3D, CAD and animation. One page for every kind of drawing, model and
 * film StarTech makes, grouped by what the client gets (Robert, 28 Dec
 * 2026: "1 ok 2 ok 3 build all and offer"). Each group has a live sample
 * from public/demos/, which loads only when the visitor opens it, so the
 * page stays light. The tools are named only in small print: buyers choose
 * by result, not by software. No prices on the site.
 */

/** The tools behind each sample. Product names, so never translated. */
const MADE_WITH: Record<string, string> = {
  drawings: "build123d · ezdxf · three.js",
  demo: "build123d · three.js",
  parts: "build123d · three.js",
  boards: "KiCad · three.js",
  buildings: "ArchLang · IfcOpenShell · three.js",
  forces: "build123d · MuJoCo · three.js · TanStack Charts",
  films: "Blender · Manim · HyperFrames",
  maps: "MapLibre · OpenFreeMap",
};

interface DemoBlock {
  id: string;
  label: string;
  title: string;
  sub: string;
  tips: readonly string[];
  files?: string[];
  src: string;
  frameTitle: string;
  cta: string;
  note: string;
}

function MadeWith({ id }: { id: string }) {
  const tr = useTr();
  return (
    <p className="text-[12px] text-st-text-muted">
      {tr("Made with")} {MADE_WITH[id]}
    </p>
  );
}

function DemoSection({ block }: { block: DemoBlock }) {
  const tr = useTr();
  const dir = block.src.replace(/index\.html$/, "");
  return (
    <Section id={block.id}>
      <SectionHead label={block.label} title={block.title} sub={block.sub} />
      <Reveal className="mt-10">
        <Demo3D src={block.src} poster={`${dir}poster.webp`} posterLight={`${dir}poster-light.webp`} title={block.frameTitle} cta={block.cta} sub={block.note} />
      </Reveal>
      <DemoTips items={block.tips} />
      {block.files && (
        <div className="mt-8 grid grid-cols-1 gap-6 border-t border-st-border pt-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div className="min-w-0">
            <h3 className="text-[12px] font-medium tracking-[0.2em] text-st-gold-light uppercase">{tr("Files you get")}</h3>
            <Bullets items={block.files} className="mt-3" />
          </div>
          <MadeWith id={block.id} />
        </div>
      )}
    </Section>
  );
}

export default function ProductExplorerPage() {
  const { EXPLORER, EXPLORER_FORM, PARTS_DEMO, PLACES_FILM, HUB_FILM, DRAWING_DEMO, BOARD_DEMO, BUILDING_DEMO, FORCES_DEMO } = useSuite();
  const tr = useTr();
  const { locale } = useI18n();
  const phones = tr("Works on phones · sample data");

  const demos: DemoBlock[] = [
    { id: "drawings", ...DRAWING_DEMO, src: "/demos/drawing/index.html", frameTitle: tr("Interactive demo: drawing, 3D model and workshop files"), cta: tr("Open the drawing"), note: phones },
    { id: "demo", label: tr("Take-apart 3D"), ...EXPLORER.demo, src: "/demos/motor/index.html", frameTitle: tr("Interactive 3D demo: motor and bracket, 18 parts"), cta: tr("Open the 3D model"), note: tr("Loads about 2 MB · works on phones") },
    { id: "parts", label: tr("Spare parts"), ...PARTS_DEMO, src: "/demos/parts/index.html", frameTitle: tr("Interactive demo: spare-parts catalogue with work steps"), cta: tr("Open the parts catalogue"), note: phones },
    { id: "boards", ...BOARD_DEMO, src: "/demos/board/index.html", frameTitle: tr("Interactive demo: circuit board, schematic to files"), cta: tr("Open the circuit board"), note: phones },
    { id: "buildings", ...BUILDING_DEMO, src: "/demos/building/index.html", frameTitle: tr("Interactive demo: building model with room schedule"), cta: tr("Open the building model"), note: phones },
    { id: "forces", ...FORCES_DEMO, src: "/demos/forces/index.html", frameTitle: tr("Interactive demo: force study of a mechanism"), cta: tr("Open the force study"), note: phones },
  ];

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
        <PageActions secondary={{ href: "#makes", label: tr("See what StarTech makes") }} />
      </PageIntro>

      <Section id="makes">
        <SectionHead label={tr("Live samples")} title={EXPLORER.index.title} sub={EXPLORER.index.sub} />
        <ol className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {EXPLORER.index.items.map((item, i) => (
            <Reveal as="li" key={item.id}>
              <a href={`#${item.id}`} className="card flex h-full flex-col rounded-2xl p-5 transition-colors hover:border-st-gold-light/60 sm:p-6">
                <span className="font-display text-4xl leading-none text-st-gold-light/80">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-5 font-display text-2xl leading-tight tracking-[-0.01em] text-st-text">{item.title}</h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-st-text-muted">{item.body}</p>
              </a>
            </Reveal>
          ))}
        </ol>
      </Section>

      {demos.map((block) => (
        <DemoSection key={block.id} block={block} />
      ))}

      <Section id="films">
        <div className="film-band grid grid-cols-1 items-center gap-8 rounded-2xl border border-st-border p-7 sm:p-10 md:grid-cols-[minmax(0,1fr)_auto] md:gap-14">
          <div className="min-w-0">
            <SectionHead label={PLACES_FILM.label} title={PLACES_FILM.title} sub={PLACES_FILM.sub} />
            <Bullets items={PLACES_FILM.points} className="mt-6" />
            <div className="mt-6">
              <MadeWith id="films" />
            </div>
          </div>
          <Reveal className="flex flex-col gap-4">
            <WatchButton film={HUB_FILM} label={tr("Watch the sample film")} sub={`${tr("A community hub, in 3D")} · ${filmSources(HUB_FILM, locale).length}`} large />
            <WatchButton film={EXPLORER.film} label={tr("Watch an explainer film")} sub={tr("StarTech in one minute · made the same way")} />
          </Reveal>
        </div>
      </Section>

      <Section id="maps">
        <SectionHead label={tr("Live maps")} title={EXPLORER.maps.title} sub={EXPLORER.maps.sub} />
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <ArrowLink href="/suite/dispatch#demo">{EXPLORER.maps.link}</ArrowLink>
          <MadeWith id="maps" />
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
        <div className="mt-12 grid grid-cols-1 gap-3 md:grid-cols-2">
          {[EXPLORER.engineer, EXPLORER.privacy].map((card) => (
            <Reveal key={card.title} className="rounded-2xl border border-st-border p-6 sm:p-8">
              <h3 className="font-display text-2xl text-st-text">{card.title}</h3>
              <p className="mt-3 text-[15px] leading-[1.7] text-st-text-muted">{card.body}</p>
            </Reveal>
          ))}
        </div>
        <div className="mt-8">
          <ArrowLink href="/renovation">{tr("For renovation firms: 3D drawings, cutting list and quote")}</ArrowLink>
        </div>
      </Section>

      <Contact copy={EXPLORER_FORM} topic="custom" />
    </EnglishPage>
  );
}
