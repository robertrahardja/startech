import { useCallback, useState, type ReactNode } from "react";
import Opening from "../components/suite/Opening";
import { ContactFold } from "../components/suite/ContactFold";
import { DemoDialog, DemoPicture } from "../components/suite/Demo3D";
import { BeatSlice, HeartTrace, LiveHeart } from "../components/suite/HeartStage";
import { ProductText } from "../components/suite/ProductText";
import { Actions, ArrowLink, EnglishPage, PageIntro, Section } from "../components/suite/ui";
import { useSuite, useTr } from "../i18n/suiteText";

/**
 * /3d: every drawing, model and explainer StarTech makes, on one page
 * (Robert, 28 Dec 2026: "build all and offer"; 1 Jan 2027: "merge them but
 * design well. Know the hierarchy from a client's pov", when /explainers
 * moved in). Clients never ask for "3D": they pay to get something made
 * right once, to find the part, and to show how it works (startech_marketing
 * gtm/buyers/3d-cad-clients-2026-12, "What the clients want"). So the page
 * runs in that order, and the opening's three links jump to each part:
 *
 *   Design and manufacture  drawings, circuit boards, force studies
 *   Service and support     spare parts, building models, live maps
 *   Education and training  the beating heart, live on the page with no
 *                           click, then take-apart models, films, cartoons
 *
 * then who checks, how it works, and the contact. Every sample is visible at
 * once (no tabs) and opens in the pop-up player with one press; the demos
 * load only then, and the live heart only after the page has loaded, so the
 * page stays light. Tools are named only in small print: buyers choose by
 * result, not by software. No prices on the site.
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

/** What was measured on the heart, beside the published average (± one
 *  standard deviation) and its source. Figures and units, so not translated. */
const FIGURES: Record<string, { model: string; people: string; source: number }> = {
  full: { model: "98 mL", people: "112 ± 20 mL", source: 1 },
  squeezed: { model: "38 mL", people: "37 ± 10 mL", source: 1 },
  ringLeft: { model: "13 mm", people: "13–17 ± 3 mm", source: 2 },
  ringRight: { model: "22 mm", people: "26 ± 4 mm", source: 2 },
  twist: { model: "13°", people: "10–13°", source: 3 },
  wall: { model: "9.6 mm", people: "8.1 ± 1.1 mm", source: 1 },
};
const SOURCES = [
  { name: "Frontiers in Cardiovascular Medicine 2021", href: "https://doi.org/10.3389/fcvm.2021.697481" },
  { name: "International Journal of Cardiovascular Imaging 2017", href: "https://doi.org/10.1007/s10554-016-1058-y" },
  { name: "Magnetic Resonance in Medicine 2017", href: "https://doi.org/10.1002/mrm.26137" },
];

/** When each step of the beat runs, in seconds. */
const TIMES: Record<string, [number, number]> = { upper: [0, 0.208], lower: [0.208, 0.56], refill: [0.56, 0.8] };

/** One sample: a live demo that opens in the pop-up, or a link to its page. */
interface Sample {
  /** Also the card's id, so old links such as /3d#boards still land on it. */
  id: string;
  label: string;
  title: string;
  sub: string;
  files?: readonly string[];
  /** The demo's page (public/demos/), opened in the pop-up. */
  src?: string;
  /** Replaces the demo's own cover. */
  picture?: string;
  frameTitle?: string;
  cta: string;
  note?: string;
  /** A sample that lives on another page: its link and its picture. */
  href?: string;
  poster?: string;
}

/** A section heading that is always shown (no fade-in): this page's
 *  headings are what a visitor scans to find their way. */
/** The page's three parts, in the order a client meets them. */
const NEEDS = ["make", "service", "explain"] as const;

function Head({ label, title, level = 2, number }: { label: string; title: string; level?: 2 | 3; number?: string }) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <div className="min-w-0">
      <div className="mb-4 flex items-center gap-3">
        <span className="brand-rule h-px w-10 shrink-0" />
        {number && <span className="text-[11px] font-medium tracking-[0.14em] text-st-blue-light tabular-nums">{number}</span>}
        <span className="product-calm text-[11px] font-medium tracking-[0.2em] text-st-text-muted uppercase sm:text-[10px] sm:tracking-[0.22em]">{label}</span>
      </div>
      <H className={`font-display leading-[1.12] tracking-[-0.03em] text-st-text ${level === 2 ? "text-3xl sm:text-4xl md:text-[2.75rem]" : "text-2xl sm:text-3xl"}`} style={{ textWrap: "balance" }}>
        <ProductText>{title}</ProductText>
      </H>
    </div>
  );
}

/** The heading of one of the page's three parts, numbered as in the
 *  opening's index, with its one line beside it. */
function NeedHead({ need, number }: { need: { label: string; title: string; sub: string }; number: string }) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-16">
      <Head label={need.label} title={need.title} number={number} />
      <p className="max-w-xl text-[15px] leading-[1.7] text-st-text-muted sm:text-[16px] lg:pb-1">
        <ProductText>{need.sub}</ProductText>
      </p>
    </div>
  );
}

function MadeWith({ id }: { id: string }) {
  const tr = useTr();
  return (
    <p className="text-[11.5px] leading-[1.5] text-st-text-muted">
      {tr("Made with")} {MADE_WITH[id]}
    </p>
  );
}

/** One sample as a card: its picture, what it is, the files you get, and
 *  one button. The picture opens the demo too. On phones the file list and
 *  tools are left out, so nine cards stay a short scroll. */
function SampleCard({ s }: { s: Sample }) {
  const tr = useTr();
  const [open, setOpen] = useState(false);
  const show = () => setOpen(true);
  return (
    <li id={s.id} className="sample-card card group flex min-w-0 scroll-mt-28 flex-col overflow-hidden rounded-2xl">
      {s.src ? (
        <button type="button" onClick={show} tabIndex={-1} aria-hidden="true" className="block w-full">
          <DemoPicture src={s.src} picture={s.picture} className="aspect-[2/1] sm:aspect-[16/10]" />
        </button>
      ) : (
        <span className="relative block aspect-[2/1] w-full overflow-hidden bg-[var(--st-demo-bg)] sm:aspect-[16/10]">
          <img src={s.poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </span>
      )}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-[11px] font-medium tracking-[0.2em] text-st-gold-light uppercase">{s.label}</p>
        <h3 className="mt-2 font-display text-[1.3rem] leading-snug tracking-[-0.02em] text-st-text">
          <ProductText>{s.title}</ProductText>
        </h3>
        <p className="mt-2 text-[14px] leading-[1.6] text-st-text-muted">
          <ProductText>{s.sub}</ProductText>
        </p>
        {s.files && (
          <div className="mt-4 hidden border-t border-st-border pt-3.5 sm:block">
            <p className="text-[11px] font-medium tracking-[0.18em] text-st-text-muted uppercase">{tr("Files you get")}</p>
            <ul className="mt-2 space-y-1.5 text-[13px] leading-[1.5] text-st-text">
              {s.files.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-st-gold-light" />
                  <span className="min-w-0 [overflow-wrap:anywhere] [text-spacing-trim:space-all]">{f}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-auto pt-5">
          {s.href ? (
            <ArrowLink href={s.href}>{s.cta}</ArrowLink>
          ) : (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <button
                type="button"
                onClick={show}
                aria-haspopup="dialog"
                className="hero-btn-primary relative inline-flex min-h-[44px] items-center justify-center overflow-hidden rounded-xl px-5 py-2.5 text-[13.5px] font-medium tracking-wide text-white"
              >
                <span className="relative z-10">{s.cta}</span>
              </button>
              {s.note && <span className="text-[12px] text-st-text-muted">{s.note}</span>}
            </div>
          )}
          {MADE_WITH[s.id] && (
            <div className="mt-3 hidden sm:block">
              <MadeWith id={s.id} />
            </div>
          )}
        </div>
      </div>
      {open && s.src && <DemoDialog src={s.src} title={s.frameTitle ?? s.title} onClose={() => setOpen(false)} />}
    </li>
  );
}

function Cards({ samples }: { samples: Sample[] }) {
  return (
    <ul className="mt-8 grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
      {samples.map((s) => (
        <SampleCard key={s.id} s={s} />
      ))}
    </ul>
  );
}

function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-st-blue-light underline underline-offset-4">
      {children}
    </a>
  );
}

/**
 * The explainer: the /explainers opening, kept whole as a black band inside
 * "Education and training". The heart beats and turns on the page itself, no click
 * needed; its tracing runs along the foot of the band in step with it.
 */
function HeartBand() {
  const { EXPLAINERS } = useSuite();
  const [open, setOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const show = useCallback(() => setOpen(true), []);
  return (
    <div id="explainers" className="scroll-mt-16">
      <Opening
        className="opening-heart opening-band"
        aside={<LiveHeart alt={EXPLAINERS.alt} paused={paused || open} onPause={() => setPaused((p) => !p)} onOpen={show} />}
        behind={<HeartTrace paused={paused || open} />}
      >
        <div className="mb-5 flex items-center gap-3">
          <span className="brand-rule h-px w-10 shrink-0" />
          <span className="product-calm text-[11px] font-medium tracking-[0.2em] text-st-text-muted uppercase sm:text-[10px] sm:tracking-[0.22em]">{EXPLAINERS.eyebrow}</span>
          <span className="new-tag rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-[0.14em] uppercase sm:text-[10px]">{EXPLAINERS.isNew}</span>
        </div>
        <h3 className="opening-band-title">{EXPLAINERS.headline}</h3>
        <p className="opening-lead">
          <ProductText>{EXPLAINERS.intro}</ProductText>
        </p>
        <div className="opening-actions">
          <button type="button" onClick={show} aria-haspopup="dialog" className="story-go hero-btn-primary">
            {EXPLAINERS.open}
          </button>
          <a href="#contact" className="story-go opening-second">
            {EXPLAINERS.ask}
          </a>
        </div>
        <p className="mt-4 text-[14px] text-[#a9aec6]">{EXPLAINERS.note}</p>
      </Opening>
      {open && <DemoDialog src="/demos/heart/index.html#open" title={EXPLAINERS.headline} onClose={() => setOpen(false)} />}
    </div>
  );
}

/** Under the band: one beat in three steps, what has been checked, and the
 *  figures beside real hearts (folded: the proof, for whoever wants it). */
function HeartDetail() {
  const { EXPLAINERS } = useSuite();
  const { steps, checked } = EXPLAINERS;
  return (
    <>
      <Head label={steps.label} title={steps.title} level={3} />
      <ol className="mt-8 grid grid-cols-1 gap-x-8 gap-y-8 md:grid-cols-3">
        {steps.items.map((s) => (
          <li key={s.id} className="grid min-w-0 grid-cols-[34%_minmax(0,1fr)] items-center gap-x-5 md:block">
            <img
              src={`/assets/explainers/beat-${s.id}.webp`}
              alt=""
              width={624}
              height={928}
              loading="lazy"
              className="h-auto w-full md:mx-auto md:h-[260px] md:w-auto lg:h-[300px]"
            />
            <div className="min-w-0">
              <BeatSlice id={s.id} from={TIMES[s.id][0]} to={TIMES[s.id][1]} />
              <p className="heart-time mt-3 text-[13px] tabular-nums">
                {TIMES[s.id][0].toFixed(2)}–{TIMES[s.id][1].toFixed(2)} s
              </p>
              <h4 className="mt-1 font-display text-xl leading-tight tracking-[-0.02em] text-st-text sm:text-2xl">{s.title}</h4>
              <p className="mt-2 text-[14.5px] leading-[1.65] text-st-text-muted">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
        <p className="heart-status rounded-xl px-5 py-3.5 text-[14.5px] leading-[1.6] text-st-text lg:max-w-2xl">{checked.status}</p>
        <p className="text-[13px] leading-[1.6] text-st-text-muted lg:max-w-sm lg:text-right">{steps.colour}</p>
      </div>
      <details className="who-fold group mt-4 rounded-2xl border border-st-border">
        <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 sm:px-6">
          <span className="min-w-0">
            <span className="block text-[11px] font-medium tracking-[0.2em] text-st-text-muted uppercase">{checked.label}</span>
            <span className="mt-1 block font-display text-xl text-st-text">{checked.title}</span>
          </span>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 shrink-0 text-st-text-muted transition-transform duration-300 group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
          </svg>
        </summary>
        <div className="grid grid-cols-1 gap-8 px-5 pb-6 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <p className="text-[15px] leading-[1.7] text-st-text-muted">{checked.sub}</p>
          <div className="min-w-0">
            <table className="w-full border-collapse text-left text-[14px] sm:text-[15px]">
              <caption className="sr-only">{checked.caption}</caption>
              <thead>
                <tr className="text-[12.5px] text-st-text-muted">
                  <th scope="col" className="py-3 pr-3 font-medium">{checked.columns.measure}</th>
                  <th scope="col" className="py-3 pr-3 font-medium">{checked.columns.model}</th>
                  <th scope="col" className="py-3 font-medium">{checked.columns.people}</th>
                </tr>
              </thead>
              <tbody>
                {checked.rows.map((r) => {
                  const f = FIGURES[r.id];
                  return (
                    <tr key={r.id} className="border-t border-st-border align-top">
                      <th scope="row" className="py-3 pr-3 font-normal text-st-text-muted">
                        {r.measure}
                        {"remark" in r && <span className="block text-[13px] text-st-gold-light">{r.remark}</span>}
                      </th>
                      <td className="py-3 pr-3 font-medium whitespace-nowrap text-st-text tabular-nums">{f.model}</td>
                      <td className="py-3 whitespace-nowrap text-st-text-muted tabular-nums">
                        {f.people} <sup>{f.source}</sup>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="mt-4 border-t border-st-border pt-4 text-[13px] leading-[1.6] text-st-text-muted">{checked.sources}</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-[13px] leading-[1.6] text-st-text-muted">
              {SOURCES.map((s) => (
                <li key={s.href}>
                  <SourceLink href={s.href}>{s.name}</SourceLink>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </details>
      <p className="mt-6 text-[15px] leading-[1.65] text-st-text">{EXPLAINERS.formats}</p>
      <div className="mt-1">
        <MadeWith id="explainers" />
      </div>
    </>
  );
}

export default function ProductExplorerPage() {
  const { EXPLORER, EXPLORER_FORM, ANIMATION, PARTS_DEMO, DRAWING_DEMO, BOARD_DEMO, BUILDING_DEMO, FORCES_DEMO } = useSuite();
  const tr = useTr();
  const phones = tr("Works on phones · sample data");
  const { needs } = EXPLORER;

  const make: Sample[] = [
    { id: "drawings", ...DRAWING_DEMO, src: "/demos/drawing/index.html", frameTitle: tr("Interactive demo: drawing, 3D model and workshop files"), cta: tr("Open the drawing"), note: phones },
    { id: "boards", ...BOARD_DEMO, src: "/demos/board/index.html", frameTitle: tr("Interactive demo: circuit board, schematic to files"), cta: tr("Open the circuit board"), note: phones },
    { id: "forces", ...FORCES_DEMO, src: "/demos/forces/index.html", frameTitle: tr("Interactive demo: force study of a mechanism"), cta: tr("Open the force study"), note: phones },
  ];
  const service: Sample[] = [
    { id: "parts", label: tr("Spare parts"), ...PARTS_DEMO, src: "/demos/parts/index.html", frameTitle: tr("Interactive demo: spare-parts catalogue with work steps"), cta: tr("Open the parts catalogue"), note: phones },
    { id: "buildings", ...BUILDING_DEMO, src: "/demos/building/index.html", frameTitle: tr("Interactive demo: building model with room schedule"), cta: tr("Open the building model"), note: phones },
    { id: "maps", label: EXPLORER.maps.label, title: EXPLORER.maps.title, sub: EXPLORER.maps.sub, href: "/suite/dispatch#demo", poster: "/demos/tracking/poster.webp", cta: EXPLORER.maps.link },
  ];
  const explain: Sample[] = [
    { id: "demo", label: tr("Take-apart 3D"), ...EXPLORER.demo, src: "/demos/motor/index.html", frameTitle: tr("Interactive 3D demo: motor and bracket, 18 parts"), cta: tr("Open the 3D model"), note: tr("Loads about 2 MB · works on phones") },
    { id: "films", label: EXPLORER.films.label, title: EXPLORER.films.title, sub: EXPLORER.films.body, href: "/animation", poster: "/videos/keeper/en-wide.webp", cta: EXPLORER.films.link },
    { id: "cartoons", label: ANIMATION.cartoons.label, title: ANIMATION.cartoons.title, sub: ANIMATION.cartoons.intro, href: "/animation#cartoons", poster: "/videos/after-you/en-wide.webp", cta: tr("See the character cartoons") },
  ];

  return (
    <EnglishPage>
      <PageIntro eyebrow={EXPLORER.eyebrow} title={EXPLORER.headline} intro={EXPLORER.intro} model="3d">
        <Actions primary={{ href: "#contact", label: EXPLORER.cta.button }} />
        {/* The three parts of the page, in the client's order: an even row of
            three at every width, never two and one left over. */}
        <nav aria-label={tr("On this page")} className="need-index mt-7">
          {NEEDS.map((k, i) => (
            <a key={k} href={`#${k}`} className="need-chip">
              <span className="need-chip-top" aria-hidden="true">
                <span className="need-num tabular-nums">{`0${i + 1}`}</span>
                <span className="need-arrow">↓</span>
              </span>
              <span className="need-name">{needs[k].label}</span>
            </a>
          ))}
        </nav>
      </PageIntro>

      <Section id="make" className="scroll-mt-16 !pb-8 sm:!pb-10">
        <NeedHead need={needs.make} number="01" />
        <Cards samples={make} />
        <div className="mt-6">
          <ArrowLink href="/renovation">{tr("For renovation firms: 3D drawings, cutting list and quote")}</ArrowLink>
        </div>
      </Section>

      <Section id="service" className="scroll-mt-16 !py-8 sm:!py-10">
        <NeedHead need={needs.service} number="02" />
        <Cards samples={service} />
      </Section>

      <Section id="explain" className="scroll-mt-16 !pt-8 !pb-10 sm:!pt-10 sm:!pb-12">
        <NeedHead need={needs.explain} number="03" />
      </Section>
      <HeartBand />
      <Section className="!pt-12 !pb-8 sm:!pt-16 sm:!pb-10">
        <HeartDetail />
        <Cards samples={explain} />
      </Section>

      <Section className="!py-10 sm:!py-14">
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
            <ul className="mt-5 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
              {EXPLORER.who.items.map((w) => (
                <li key={w.title}>
                  <h4 className="text-[15px] font-medium text-st-text">{w.title}</h4>
                  <p className="mt-1 text-[13.5px] leading-[1.6] text-st-text-muted">{w.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </details>
      </Section>

      <ContactFold title={EXPLORER.cta.title} sub={EXPLORER.cta.sub} button={EXPLORER.cta.button} copy={EXPLORER_FORM} topic="custom" />

      {/* The credit CC BY 4.0 asks for. Names and licences, in English everywhere. */}
      <div lang="en" className="mx-auto max-w-7xl px-6 pb-14 text-[12.5px] leading-[1.6] text-st-text-muted sm:px-8">
        Heart: <SourceLink href="https://lifesciencedb.jp/bp3d/?lng=en">BodyParts3D</SourceLink>, © The Database Center for Life Science,{" "}
        <SourceLink href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</SourceLink>, modified by StarTech.{" "}
        <SourceLink href="https://github.com/UOA-Heart-Mechanics-Research/biv-me">biv-me</SourceLink>, Apache-2.0.
      </div>
    </EnglishPage>
  );
}
