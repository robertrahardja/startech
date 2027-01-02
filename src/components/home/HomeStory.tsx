import { useCallback, useEffect, useRef, useState } from "react";
import { CLIENT, TESTIMONIAL } from "../../data/testimonials";
import { useI18n } from "../../i18n";
import { useSuite, useTr, useTranslated } from "../../i18n/suiteText";
import { navigate } from "../../lib/navigate";
import { SLOGAN } from "../../lib/site";
import Link from "../solutions/Link";
import { FilmButton, WatchButton } from "../suite/FilmButton";
import { ProductText } from "../suite/ProductText";

const typeset = (text: string) => text.replace(/'/g, "\u2019");

/** A sentence word by word, so each can fly on its own. Japanese and Chinese
 *  have no spaces: their translations mark where a line may break instead. */
function Words({ of }: { of: string }) {
  return typeset(of)
    .split(/([ \u200b])/)
    .map((word, i) =>
      i % 2 ? (
        word
      ) : (
        <span key={i} data-fly={i}>
          {word}
        </span>
      ),
    );
}

/** Moves the words that are in both places from where they were to where they
 *  are now, growing or shrinking on the way. */
function fly(from: HTMLElement, to: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  to.querySelectorAll<HTMLElement>("[data-fly]").forEach((end) => {
    const start = from.querySelector<HTMLElement>(`[data-fly="${end.dataset.fly}"]`);
    if (!start) return;
    const a = start.getBoundingClientRect();
    const b = end.getBoundingClientRect();
    const size = a.width / b.width;
    end.animate(
      // In plain white on the way: the line's glint stays behind.
      [
        { transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${size})`, color: "#eef0fa" },
        { transform: "none", color: "#eef0fa" },
      ],
      { duration: 1300, easing: "cubic-bezier(0.45, 0, 0.1, 1)" },
    );
  });
}

/**
 * The homepage's opening (approved by Robert, 31 Dec 2026): the logo from his
 * business card, opening as the reader scrolls into the four things StarTech
 * makes, then closing again. The words are ordinary text in seven steps; the
 * 3D behind them (home3d/scene.ts) is fetched once the page has loaded.
 *
 * A client's words wait behind one quiet line on the first screen (Robert,
 * 2 Jan 2027: for whoever wants them, never in the way of the products).
 * Opened, the line's words fly to their place in the whole, which takes the
 * slogan's, the light goes down and a small quotation mark takes the
 * logo's place; scrolling on closes it.
 *
 * `mode`: "wait" until the 3D is up (a faint flat logo holds its place),
 * "live" with it, "flat" without (no WebGL, or a visitor saving data), and
 * "lost" if the graphics stop later: the flat logo, but every step keeps its
 * height, so the page does not jump under the reader.
 * Styles: story.css. Always on the card's black, in both themes.
 */
export default function HomeStory() {
  const { t, path, locale } = useI18n();
  // The models' parts open pages in the visitor's language.
  const localise = useRef(path);
  useEffect(() => {
    localise.current = path;
  }, [path]);
  const { HOME, MAKES, KEEPER_FILM } = useSuite();
  const tr = useTr();
  const client = useTranslated(TESTIMONIAL);
  const story = HOME.story;
  const [mode, setMode] = useState<"wait" | "live" | "flat" | "lost">("wait");
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const leaders = useRef<SVGSVGElement>(null);
  const opening = useRef<HTMLDivElement>(null);
  const [quoting, setQuoting] = useState(false);
  /** The same, for the 3D to look at. */
  const isQuoting = useRef(false);

  const showWords = useCallback((open: boolean, by: "hand" | "scroll" = "hand") => {
    const step = opening.current;
    if (!step) return;
    isQuoting.current = open;
    setQuoting(open);
    const [line, words] = [".story-said", ".story-words"].map((c) => step.querySelector<HTMLElement>(c));
    if (!line || !words) return;
    fly(open ? line : words, open ? words : line);
    // The button just pressed is gone, so the keyboard moves to its opposite.
    if (by === "hand") {
      requestAnimationFrame(() => (open ? words.querySelector("button") : line)?.focus({ preventScroll: true }));
    }
  }, []);

  useEffect(() => {
    if (!quoting || !opening.current) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && showWords(false);
    // Scrolled on: the first screen's foot is above the middle of the window.
    const leaving = new IntersectionObserver(([step]) => !step.isIntersecting && showWords(false, "scroll"), {
      rootMargin: "-45% 0px -54% 0px",
    });
    leaving.observe(opening.current);
    window.addEventListener("keydown", onKey);
    return () => {
      leaving.disconnect();
      window.removeEventListener("keydown", onKey);
    };
  }, [quoting, showWords]);

  useEffect(() => {
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (connection?.saveData) {
      setMode("flat");
      return;
    }
    let gone = false;
    let stop: (() => void) | undefined;
    const start = async () => {
      try {
        // The font first: the models have words drawn on them.
        const [{ startStory }] = await Promise.all([
          import("../../home3d/scene"),
          document.fonts.load('500 20px "Outfit"').catch(() => undefined),
        ]);
        if (gone || !root.current || !canvas.current || !leaders.current) return;
        stop = startStory({
          canvas: canvas.current,
          leaders: leaders.current,
          steps: [...root.current.querySelectorAll<HTMLElement>(".story-step")],
          callouts: [...root.current.querySelectorAll<HTMLElement>(".story-call")],
          quoting: () => isQuoting.current,
          go: (href) => navigate(localise.current(href)),
          onLive: () => setMode("live"),
          onLost: () => setMode("lost"),
        });
      } catch {
        if (!gone) setMode("flat");
      }
    };
    if (document.readyState === "complete") void start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      gone = true;
      window.removeEventListener("load", start);
      stop?.();
    };
  }, []);

  return (
    <section id="hero" ref={root} className="story over-black" data-mode={mode}>
      <div className="story-track">
        <div className="story-stage">
          <img src="/assets/startech-mark.svg" alt="" className="story-flat" />
          <canvas ref={canvas} role="img" aria-label={story.logo} />
          <svg ref={leaders} className="story-leaders" aria-hidden="true">
            <path />
          </svg>
        </div>
      </div>

      <div ref={opening} className="story-step story-open" data-quoting={quoting || undefined}>
        <div className="story-intro">
          <h1 lang="en">
            {SLOGAN.split(" ").map((word) => (
              <span key={word}>{word} </span>
            ))}
          </h1>
          <p className="story-sub">{t.brand.tagline}</p>
          <div className="story-acts">
            <span className="story-act">
              <a href="#contact" className="story-go hero-btn-primary">
                {story.primary}
              </a>
            </span>
            <button
              type="button"
              className="story-said"
              lang={locale}
              aria-expanded={quoting}
              aria-controls="client-words"
              onClick={() => showWords(true)}
            >
              <span className="story-key"><Words of={client.last} /></span>{" "}
              <span className="story-by">
                <span>
                  <em data-fly="name">{CLIENT.name}</em>
                  <small>
                    , {CLIENT.company}, {client.country}
                  </small>
                </span>{" "}
                <span className="story-more">
                  <u>{tr("Read more")}</u> <i aria-hidden="true">→</i>
                </span>
              </span>
            </button>
          </div>
        </div>

        <figure id="client-words" className="story-words" lang={locale}>
          <blockquote>
            <p>{typeset(client.before)}</p>
            <p><Words of={client.last} /></p>
          </blockquote>
          <figcaption>
            <em data-fly="name">{CLIENT.name}</em>
            <small>
              {CLIENT.role}, {CLIENT.company}, {client.country}
            </small>
            {locale !== "en" && <small>{tr("Translated from English")}</small>}
          </figcaption>
          <button type="button" className="story-back" onClick={() => showWords(false)}>
            {tr("Close")}
          </button>
        </figure>
      </div>

      <div className="story-step story-stack">
        <div>
          <h2>{t.nav.make}</h2>
          <ul>
            {MAKES.map((make) => (
              <li key={make.id} className="story-call">
                <Link href={make.pages[0].href}>
                  <b>
                    {make.name}
                    <i aria-hidden="true">{"\u00a0"}→</i>
                  </b>
                  <span>{make.line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {MAKES.map((make) => (
        <div key={make.id} className="story-step">
          <div>
            <h2>{make.name}</h2>
            <p className="story-sub">{make.sub}</p>
            <p className="story-note">
              <ProductText>{make.note}</ProductText>
            </p>
            <div className="story-links">
              {make.id === "films" && (
                <WatchButton film={KEEPER_FILM} label={tr("Watch the film")} sub={KEEPER_FILM.title} />
              )}
              {make.pages.map((page) => (
                <Link key={page.href} href={page.href} className="story-link">
                  {t.nav[page.id]}
                  <span aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      ))}

      <div className="story-step story-close">
        <div>
          <h2>{story.closing}</h2>
          <p className="story-sub">{story.person}</p>
          <div className="story-links">
            <a href="#contact" className="story-go hero-btn-primary">
              {story.primary}
            </a>
            <FilmButton />
          </div>
          <p className="story-note">{story.note}</p>
        </div>
      </div>
    </section>
  );
}
