import { useCallback, useState, type ReactNode } from "react";
import LightMesh from "../components/LightMesh";
import { ContactFold } from "../components/suite/ContactFold";
import { DemoDialog } from "../components/suite/Demo3D";
import { BeatSlice, HeartTrace, LiveHeart } from "../components/suite/HeartStage";
import { ProductText } from "../components/suite/ProductText";
import { EnglishPage, Section } from "../components/suite/ui";
import { useSuite } from "../i18n/suiteText";

/**
 * /explainers: 3D explainers, with one live sample, a beating heart that
 * opens. The heart and its tracing are the page: the tracing runs the full
 * width of the first screen in step with the heart, and comes back in the
 * three steps below, each with its own part of the beat lit.
 */

/** What was measured on the model, beside the published average (± one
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

function Head({ label, title }: { label: string; title: string }) {
  return (
    <div className="max-w-3xl">
      <div className="mb-4 flex items-center gap-3">
        <span className="brand-rule h-px w-10 shrink-0" />
        <span className="product-calm text-[11px] font-medium tracking-[0.2em] text-st-text-muted uppercase sm:text-[10px] sm:tracking-[0.22em]">{label}</span>
      </div>
      <h2 className="font-display text-3xl leading-[1.15] tracking-[-0.03em] text-st-text sm:text-4xl md:text-5xl" style={{ textWrap: "balance" }}>
        {title}
      </h2>
    </div>
  );
}

function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-st-blue-light underline underline-offset-4">
      {children}
    </a>
  );
}

export default function ExplainersPage() {
  const { EXPLAINERS, EXPLAINERS_FORM } = useSuite();
  const [open, setOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const show = useCallback(() => setOpen(true), []);
  const { steps, checked, uses, expert } = EXPLAINERS;

  return (
    <EnglishPage>
      <section className="relative overflow-hidden pt-28 pb-10 sm:pt-32 sm:pb-14">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="heart-glow absolute top-[12%] right-[-6%] h-[560px] w-[720px] rounded-full blur-[150px]" />
        </div>
        <LightMesh variant="intro" />
        <div className="pointer-events-none absolute inset-x-0 bottom-[86px] h-[120px] sm:bottom-[72px] sm:h-[150px]">
          <HeartTrace paused={paused || open} />
        </div>
        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
          <div className="min-w-0 lg:pb-48">
            <div className="flex items-center gap-3">
              <span className="brand-rule h-px w-10 shrink-0" />
              <span className="product-calm text-[11px] font-medium tracking-[0.2em] text-st-text-muted uppercase sm:text-[10px] sm:tracking-[0.22em]">{EXPLAINERS.eyebrow}</span>
              <span className="new-tag rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-[0.14em] uppercase sm:text-[10px]">{EXPLAINERS.isNew}</span>
            </div>
            <h1
              className="mt-5 font-display text-[2.75rem] leading-[1.06] tracking-[-0.03em] text-st-text sm:text-6xl xl:text-7xl"
              style={{ textWrap: "balance" }}
            >
              {EXPLAINERS.headline}
            </h1>
            <p className="mt-5 max-w-xl text-[16px] leading-[1.65] text-st-text-muted sm:text-[17px]">
              <ProductText>{EXPLAINERS.intro}</ProductText>
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={show}
                aria-haspopup="dialog"
                className="hero-btn-primary relative inline-flex min-h-[48px] items-center justify-center overflow-hidden rounded-xl px-7 py-3 text-[15px] font-medium tracking-wide text-white sm:text-[14px]"
              >
                <span className="relative z-10">{EXPLAINERS.open}</span>
              </button>
              <a
                href="#contact"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-st-border px-6 py-3 text-[15px] font-medium tracking-wide text-st-text-muted transition-colors duration-300 hover:border-st-border-hover hover:text-st-text sm:text-[14px]"
              >
                {EXPLAINERS.ask}
              </a>
            </div>
            <p className="mt-4 text-[13px] text-st-text-muted">{EXPLAINERS.note}</p>
          </div>
          <LiveHeart alt={EXPLAINERS.alt} paused={paused || open} onPause={() => setPaused((p) => !p)} onOpen={show} />
        </div>
      </section>

      <Section id="inside">
        <Head label={steps.label} title={steps.title} />
        <ol className="mt-8 grid grid-cols-1 gap-x-8 gap-y-8 md:mt-10 md:grid-cols-3">
          {steps.items.map((s) => (
            <li key={s.id} className="grid min-w-0 grid-cols-[38%_minmax(0,1fr)] items-center gap-x-5 md:block">
              <img
                src={`/assets/explainers/beat-${s.id}.webp`}
                alt=""
                width={624}
                height={928}
                loading="lazy"
                className="h-auto w-full md:mx-auto md:h-[330px] md:w-auto lg:h-[400px]"
              />
              <div className="min-w-0">
              <BeatSlice id={s.id} from={TIMES[s.id][0]} to={TIMES[s.id][1]} />
              <p className="heart-time mt-3 text-[13px] tabular-nums">
                {TIMES[s.id][0].toFixed(2)}–{TIMES[s.id][1].toFixed(2)} s
              </p>
              <h3 className="mt-1 font-display text-2xl leading-tight tracking-[-0.02em] text-st-text">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.65] text-st-text-muted">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-[13px] text-st-text-muted">{steps.colour}</p>
      </Section>

      <Section id="checked" className="!pt-6 sm:!pt-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="min-w-0">
            <Head label={checked.label} title={checked.title} />
            <p className="mt-5 text-[15px] leading-[1.7] text-st-text-muted sm:text-[16px]">{checked.sub}</p>
            <p className="heart-status mt-6 rounded-xl px-5 py-4 text-[15px] leading-[1.6] text-st-text">{checked.status}</p>
          </div>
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
                      <th scope="row" className="py-3.5 pr-3 font-normal text-st-text-muted">
                        {r.measure}
                        {"remark" in r && <span className="block text-[13px] text-st-gold-light">{r.remark}</span>}
                      </th>
                      <td className="py-3.5 pr-3 font-medium whitespace-nowrap text-st-text tabular-nums">{f.model}</td>
                      <td className="py-3.5 whitespace-nowrap text-st-text-muted tabular-nums">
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
      </Section>

      <Section id="uses" className="!pt-6 sm:!pt-8">
        <Head label={uses.label} title={uses.title} />
        <ul className="mt-10 grid grid-cols-1 gap-x-8 gap-y-7 md:grid-cols-3">
          {uses.items.map((u) => (
            <li key={u.title} className="border-t border-st-border pt-5">
              <h3 className="font-display text-2xl leading-tight tracking-[-0.02em] text-st-text">{u.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.65] text-st-text-muted">{u.body}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-[15px] leading-[1.65] text-st-text">{uses.formats}</p>
        <div className="mt-12 rounded-2xl border border-st-border p-6 sm:p-9">
          <h3 className="font-display text-2xl leading-tight tracking-[-0.02em] text-st-text sm:text-3xl">{expert.title}</h3>
          <p className="mt-3 max-w-3xl text-[15px] leading-[1.7] text-st-text-muted sm:text-[16px]">{expert.body}</p>
        </div>
      </Section>

      <ContactFold title={EXPLAINERS.cta.title} sub={EXPLAINERS.cta.sub} button={EXPLAINERS.cta.button} copy={EXPLAINERS_FORM} topic="custom" />

      {/* The credit CC BY 4.0 asks for. Names and licences, in English everywhere. */}
      <div lang="en" className="mx-auto max-w-7xl px-6 pb-14 text-[12.5px] leading-[1.6] text-st-text-muted sm:px-8">
        <SourceLink href="https://lifesciencedb.jp/bp3d/?lng=en">BodyParts3D</SourceLink>, © The Database Center for Life Science,{" "}
        <SourceLink href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</SourceLink>, modified by StarTech.{" "}
        <SourceLink href="https://github.com/UOA-Heart-Mechanics-Research/biv-me">biv-me</SourceLink>, Apache-2.0.
      </div>

      {open && <DemoDialog src="/demos/heart/index.html#open" title={EXPLAINERS.headline} onClose={() => setOpen(false)} />}
    </EnglishPage>
  );
}
