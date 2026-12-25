import { useState } from "react";
import Contact from "../components/Contact";
import { WatchButton } from "../components/suite/FilmButton";
import { EnglishPage, PageActions, PageIntro, Reveal, Section, SectionHead, Bullets } from "../components/suite/ui";
import { EXPLORER, EXPLORER_FORM } from "../data/explorer";

/**
 * /3d: the 3D product explorer service (Robert, 25 Dec 2026: "offer this
 * also as a service to build. Wow the client"). The live demo is the pitch:
 * a real CAD assembly in our own viewer (public/demos/motor/, three.js
 * hosted on this site), framed here. It loads only when the visitor asks,
 * so the page stays light. No prices on the site.
 */
export default function ProductExplorerPage() {
  return (
    <EnglishPage>
      <PageIntro
        eyebrow={EXPLORER.eyebrow}
        title={EXPLORER.headline}
        intro={EXPLORER.intro}
        aside={
          <a href="#demo" className="explorer-hero group relative block" aria-label="Try the live 3D demo">
            <img src="/demos/motor/poster.webp" alt="An exploded 3D view of a motor on a bracket, with numbered parts" className="relative z-10 w-full" />
            <span className="absolute bottom-2 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-st-border bg-black/60 px-4 py-1.5 text-[12px] tracking-wide text-st-text-muted backdrop-blur transition-colors group-hover:text-st-text">
              Live 3D model below
            </span>
          </a>
        }
      >
        <PageActions secondary={{ href: "#demo", label: "Try the live demo" }} />
      </PageIntro>

      <Section id="demo">
        <SectionHead label="Live demo" title={EXPLORER.demo.title} sub={EXPLORER.demo.sub} />
        <Reveal className="mt-10">
          <Demo />
        </Reveal>
        <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-[13px] text-st-text-muted">
          {EXPLORER.demo.tips.map((t) => (
            <li key={t} className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-st-gold-light" aria-hidden="true" />
              {t}
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <SectionHead label="What you get" title={EXPLORER.get.title} />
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
          <WatchButton film={EXPLORER.film} label="Watch an explainer film" sub="StarTech in one minute · made the same way" />
        </Reveal>
      </Section>

      <Section>
        <SectionHead label="Who it is for" title={EXPLORER.who.title} sub={EXPLORER.who.sub} />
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
        <SectionHead label="How it works" title={EXPLORER.how.title} />
        <ol className="mt-10 grid grid-cols-1 gap-3 md:grid-cols-4">
          {EXPLORER.how.steps.map((s, i) => (
            <Reveal as="li" key={s.title} className="border-t border-st-border pt-5">
              <span className="text-[11px] font-medium tracking-[0.2em] text-st-gold-light">STEP {i + 1}</span>
              <h3 className="mt-3 font-display text-2xl text-st-text">{s.title}</h3>
              <p className="mt-2 text-[14px] leading-[1.65] text-st-text-muted">{s.body}</p>
            </Reveal>
          ))}
        </ol>
        <Reveal className="mt-12 max-w-3xl rounded-2xl border border-st-border p-6 sm:p-8">
          <h3 className="font-display text-2xl text-st-text">{EXPLORER.privacy.title}</h3>
          <p className="mt-3 text-[15px] leading-[1.7] text-st-text-muted">{EXPLORER.privacy.body}</p>
        </Reveal>
      </Section>

      <Contact copy={EXPLORER_FORM} topic="custom" />
    </EnglishPage>
  );
}

/** The viewer loads on request: a poster with a button, then the iframe. */
function Demo() {
  const [on, setOn] = useState(false);
  return (
    <div className="explorer-frame relative overflow-hidden rounded-2xl border border-st-border bg-[#07070c]">
      {on ? (
        <iframe
          src="/demos/motor/index.html"
          title="Interactive 3D demo: motor and bracket, 18 parts"
          className="absolute inset-0 h-full w-full"
          loading="eager"
        />
      ) : (
        <button
          type="button"
          onClick={() => setOn(true)}
          className="group absolute inset-0 flex h-full w-full flex-col items-center justify-center gap-6 text-center"
        >
          <img src="/demos/motor/poster.webp" alt="" className="absolute inset-0 h-full w-full object-contain opacity-60 transition-opacity duration-500 group-hover:opacity-80" />
          <span className="film-disc relative flex h-16 w-16 items-center justify-center rounded-full">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="relative z-10 h-6 w-6 fill-none stroke-white" strokeWidth={1.8}>
              <path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Zm0 0v18M4 7.5l8 4.5 8-4.5" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="relative">
            <span className="block font-display text-3xl text-st-text">Open the 3D model</span>
            <span className="mt-1 block text-[13px] text-st-text-muted">Loads about 4 MB · works on phones</span>
          </span>
        </button>
      )}
    </div>
  );
}
