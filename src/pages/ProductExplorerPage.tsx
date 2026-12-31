import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { DemoDialog, DemoPicture, DemoTips } from "../components/suite/Demo3D";
import { ContactFold } from "../components/suite/ContactFold";
import { ArrowLink, Bullets, EnglishPage, PageActions, PageIntro, Section } from "../components/suite/ui";
import { ProductText } from "../components/suite/ProductText";
import { useSuite, useTr } from "../i18n/suiteText";

/**
 * /3d: 3D. One page for every kind of drawing and model StarTech
 * makes, grouped by what the client gets (Robert, 28 Dec 2026: "1 ok 2 ok 3
 * build all and offer"). Short since the same day ("make it so I dont have
 * to scroll down too much"): the live samples sit in the hero as small
 * covers, each opening its demo in a pop-up; the detail of each (what it
 * shows, how to use it, the files you get) is one tab below; the films
 * moved to /animation. The seventh sample, the heart, has its own page too
 * (/explainers), which this page is the way to (Robert, 31 Dec 2026). The demos load only when opened, so the page stays
 * light. Tools are named only in small print: buyers choose by result, not
 * by software. No prices on the site.
 */

/** The tools behind each sample. Product names, so never translated. */
const MADE_WITH: Record<string, string> = {
  drawings: "build123d · ezdxf · three.js",
  demo: "build123d · three.js",
  parts: "build123d · three.js",
  boards: "KiCad · three.js",
  buildings: "ArchLang · IfcOpenShell · three.js",
  forces: "build123d · MuJoCo · three.js · TanStack Charts",
  explainers: "Blender · BodyParts3D (CC BY 4.0) · three.js",
  maps: "MapLibre · OpenFreeMap",
};

interface DemoBlock {
  /** Also the panel's id, so old links such as /3d#boards still land on it. */
  id: string;
  label: string;
  title: string;
  sub: string;
  tips: readonly string[];
  files?: string[];
  src: string;
  /** Replaces the demo's own cover on its tab. */
  picture?: string;
  frameTitle: string;
  cta: string;
  note: string;
  /** A page of its own, for the sample that has one. */
  more?: string;
}

/** A section heading that is always shown (no fade-in): this page's
 *  headings are what a visitor scans to find their way. */
function Head({ label, title }: { label: string; title: string }) {
  return (
    <div className="max-w-3xl">
      <div className="mb-4 flex items-center gap-3">
        <span className="brand-rule h-px w-10 shrink-0" />
        <span className="product-calm text-[11px] font-medium tracking-[0.2em] text-st-text-muted uppercase sm:text-[10px] sm:tracking-[0.22em]">{label}</span>
      </div>
      <h2 className="font-display text-3xl leading-[1.15] tracking-[-0.03em] text-st-text sm:text-4xl">
        <ProductText>{title}</ProductText>
      </h2>
    </div>
  );
}

function MadeWith({ id }: { id: string }) {
  const tr = useTr();
  return (
    <p className="text-[12px] text-st-text-muted">
      {tr("Made with")} {MADE_WITH[id]}
    </p>
  );
}

/** One demo's detail, with a button that opens it. */
function DemoPanel({ block, selected }: { block: DemoBlock; selected: boolean }) {
  const tr = useTr();
  const [open, setOpen] = useState(false);
  return (
    <div id={block.id} role="tabpanel" aria-labelledby={`tab-${block.id}`} hidden={!selected} tabIndex={0} className="scroll-mt-28 pt-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:gap-12">
        <div className="min-w-0">
          <h3 className="font-display text-2xl leading-tight tracking-[-0.02em] text-st-text sm:text-3xl">
            <ProductText>{block.title}</ProductText>
          </h3>
          <p className="mt-3 text-[15px] leading-[1.7] text-st-text-muted">
            <ProductText>{block.sub}</ProductText>
          </p>
          <DemoTips items={block.tips} />
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-haspopup="dialog"
              className="hero-btn-primary relative inline-flex min-h-[46px] items-center justify-center overflow-hidden rounded-xl px-6 py-3 text-[14px] font-medium tracking-wide text-white sm:text-[13px]"
            >
              <span className="relative z-10">{block.cta}</span>
            </button>
            <span className="text-[12.5px] text-st-text-muted">{block.note}</span>
          </div>
          {block.more && (
            <div className="mt-3">
              <ArrowLink href={`/${block.id}`}>{block.more}</ArrowLink>
            </div>
          )}
        </div>
        {block.files && (
          <div className="min-w-0 border-t border-st-border pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-10">
            <h4 className="text-[12px] font-medium tracking-[0.2em] text-st-gold-light uppercase">{tr("Files you get")}</h4>
            <Bullets items={block.files} className="mt-3" />
            <div className="mt-5">
              <MadeWith id={block.id} />
            </div>
          </div>
        )}
      </div>
      {open && <DemoDialog src={block.src} title={block.frameTitle} onClose={() => setOpen(false)} />}
    </div>
  );
}

/** The samples' details, one tab each; arrow keys move between tabs. */
function DemoTabs({ demos }: { demos: DemoBlock[] }) {
  const [current, setCurrent] = useState(demos[0].id);
  const [jump, setJump] = useState<{ to: string } | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // A link to /3d#forces (or a hash change) opens that tab and shows it.
  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.slice(1);
      if (!demos.some((d) => d.id === id)) return;
      setCurrent(id);
      setJump({ to: id });
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [demos]);

  // Once the tab is on the page: a hidden one cannot be scrolled to.
  useEffect(() => {
    if (jump) document.getElementById(jump.to)?.scrollIntoView({ block: "start" });
  }, [jump]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = demos.findIndex((d) => d.id === current);
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: demos.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const j = (next + demos.length) % demos.length;
    setCurrent(demos[j].id);
    tabs.current[j]?.focus();
  };

  return (
    <>
      <div role="tablist" aria-orientation="horizontal" onKeyDown={onKey} className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-7">
        {demos.map((d, i) => (
          <button
            key={d.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            id={`tab-${d.id}`}
            type="button"
            role="tab"
            aria-selected={current === d.id}
            aria-controls={d.id}
            tabIndex={current === d.id ? 0 : -1}
            onClick={() => setCurrent(d.id)}
            className="demo-tab group overflow-hidden rounded-xl border text-left"
          >
            <DemoPicture src={d.src} picture={d.picture} />
            <span className="flex min-h-[44px] items-center px-3 text-[14px] leading-snug">{d.label}</span>
          </button>
        ))}
      </div>
      {demos.map((d) => (
        <DemoPanel key={d.id} block={d} selected={current === d.id} />
      ))}
    </>
  );
}

export default function ProductExplorerPage() {
  const { EXPLORER, EXPLORER_FORM, EXPLAINERS, PARTS_DEMO, DRAWING_DEMO, BOARD_DEMO, BUILDING_DEMO, FORCES_DEMO } = useSuite();
  const tr = useTr();
  const phones = tr("Works on phones · sample data");

  const demos: DemoBlock[] = [
    { id: "drawings", ...DRAWING_DEMO, src: "/demos/drawing/index.html", frameTitle: tr("Interactive demo: drawing, 3D model and workshop files"), cta: tr("Open the drawing"), note: phones },
    { id: "demo", label: tr("Take-apart 3D"), ...EXPLORER.demo, src: "/demos/motor/index.html", frameTitle: tr("Interactive 3D demo: motor and bracket, 18 parts"), cta: tr("Open the 3D model"), note: tr("Loads about 2 MB · works on phones") },
    { id: "parts", label: tr("Spare parts"), ...PARTS_DEMO, src: "/demos/parts/index.html", frameTitle: tr("Interactive demo: spare-parts catalogue with work steps"), cta: tr("Open the parts catalogue"), note: phones },
    { id: "boards", ...BOARD_DEMO, src: "/demos/board/index.html", frameTitle: tr("Interactive demo: circuit board, schematic to files"), cta: tr("Open the circuit board"), note: phones },
    { id: "buildings", ...BUILDING_DEMO, src: "/demos/building/index.html", frameTitle: tr("Interactive demo: building model with room schedule"), cta: tr("Open the building model"), note: phones },
    { id: "forces", ...FORCES_DEMO, src: "/demos/forces/index.html", frameTitle: tr("Interactive demo: force study of a mechanism"), cta: tr("Open the force study"), note: phones },
    { id: "explainers", ...EXPLAINERS.sample, src: "/demos/heart/index.html", picture: "/assets/explainers/heart.webp", frameTitle: tr("Interactive 3D demo: a beating heart that opens"), cta: EXPLAINERS.open, note: tr("Loads about 2 MB · works on phones") },
  ];

  return (
    <EnglishPage>
      <PageIntro
        eyebrow={EXPLORER.eyebrow}
        title={EXPLORER.headline}
        intro={EXPLORER.intro}
        model="3d"
      >
        <PageActions secondary={{ href: "#samples", label: tr("See what StarTech makes") }} />
      </PageIntro>

      <Section id="samples" className="!pt-6 sm:!pt-10">
        <Head label={tr("Live samples")} title={EXPLORER.samples.title} />
        <DemoTabs demos={demos} />
      </Section>

      <Section className="!py-8 sm:!py-10">
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <li id="films" className="card flex flex-col rounded-2xl p-6">
            <h3 className="font-display text-xl text-st-text">{EXPLORER.films.title}</h3>
            <p className="mt-2 flex-1 text-[14px] leading-[1.6] text-st-text-muted">{EXPLORER.films.body}</p>
            <div className="mt-2">
              <ArrowLink href="/animation">{EXPLORER.films.link}</ArrowLink>
            </div>
          </li>
          <li id="maps" className="card flex flex-col rounded-2xl p-6">
            <h3 className="font-display text-xl text-st-text">{EXPLORER.maps.title}</h3>
            <p className="mt-2 flex-1 text-[14px] leading-[1.6] text-st-text-muted">
              <ProductText>{EXPLORER.maps.sub}</ProductText>
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4">
              <ArrowLink href="/suite/dispatch#demo">{EXPLORER.maps.link}</ArrowLink>
              <MadeWith id="maps" />
            </div>
          </li>
        </ul>
      </Section>

      <Section className="!py-8 sm:!py-12">
        <Head label={tr("How it works")} title={EXPLORER.how.title} />
        <ol className="mt-8 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {EXPLORER.how.steps.map((s, i) => (
            <li key={s.title} className="border-t border-st-border pt-4">
              <span className="text-[11px] font-medium tracking-[0.2em] text-st-gold-light">{tr("STEP %n%").replace("%n%", String(i + 1))}</span>
              <h3 className="mt-2 font-display text-xl text-st-text">{s.title}</h3>
              <p className="mt-1.5 text-[14px] leading-[1.6] text-st-text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-2">
          {[EXPLORER.engineer, EXPLORER.privacy].map((card) => (
            <div key={card.title} className="rounded-2xl border border-st-border p-5 sm:p-6">
              <h3 className="font-display text-xl text-st-text">{card.title}</h3>
              <p className="mt-2 text-[14px] leading-[1.65] text-st-text-muted">{card.body}</p>
            </div>
          ))}
        </div>
        <details className="who-fold group mt-3 rounded-2xl border border-st-border">
          <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 sm:px-6">
            <span className="min-w-0">
              <span className="block text-[11px] font-medium tracking-[0.2em] text-st-text-muted uppercase">{tr("Who it is for")}</span>
              <span className="mt-1 block font-display text-xl text-st-text">{EXPLORER.who.title}</span>
            </span>
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 shrink-0 text-st-text-muted transition-transform duration-300 group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <div className="px-5 pb-6 sm:px-6">
            <p className="text-[14px] leading-[1.65] text-st-text-muted">{EXPLORER.who.sub}</p>
            <ul className="mt-5 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              {EXPLORER.who.items.map((w) => (
                <li key={w.title}>
                  <h4 className="text-[15px] font-medium text-st-text">{w.title}</h4>
                  <p className="mt-1 text-[13.5px] leading-[1.6] text-st-text-muted">{w.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </details>
        <div className="mt-5">
          <ArrowLink href="/renovation">{tr("For renovation firms: 3D drawings, cutting list and quote")}</ArrowLink>
        </div>
      </Section>

      <ContactFold title={EXPLORER.cta.title} sub={EXPLORER.cta.sub} button={EXPLORER.cta.button} copy={EXPLORER_FORM} topic="custom" />
    </EnglishPage>
  );
}
