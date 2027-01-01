import { useEffect, useRef, useState } from "react";
import { useI18n } from "../../i18n";
import { useSuite, useTr } from "../../i18n/suiteText";
import { navigate } from "../../lib/navigate";
import { SLOGAN } from "../../lib/site";
import Link from "../solutions/Link";
import { FilmButton, WatchButton } from "../suite/FilmButton";
import { ProductText } from "../suite/ProductText";

/**
 * The homepage's opening (approved by Robert, 31 Dec 2026): the logo from his
 * business card, opening as the reader scrolls into the four things StarTech
 * makes, then closing again. The words are ordinary text in seven steps; the
 * 3D behind them (home3d/scene.ts) is fetched once the page has loaded.
 *
 * `mode`: "wait" until the 3D is up (a faint flat logo holds its place),
 * "live" with it, "flat" without (no WebGL, or a visitor saving data), and
 * "lost" if the graphics stop later: the flat logo, but every step keeps its
 * height, so the page does not jump under the reader.
 * Styles: story.css. Always on the card's black, in both themes.
 */
export default function HomeStory() {
  const { t, path } = useI18n();
  // The models' parts open pages in the visitor's language.
  const localise = useRef(path);
  useEffect(() => {
    localise.current = path;
  }, [path]);
  const { HOME, MAKES, KEEPER_FILM } = useSuite();
  const tr = useTr();
  const story = HOME.story;
  const [mode, setMode] = useState<"wait" | "live" | "flat" | "lost">("wait");
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const leaders = useRef<SVGSVGElement>(null);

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

      <div className="story-step story-open">
        <div>
          <h1 lang="en">
            {SLOGAN.split(" ").map((word) => (
              <span key={word}>{word} </span>
            ))}
          </h1>
          <p className="story-sub">{t.brand.tagline}</p>
          <a href="#contact" className="story-go hero-btn-primary">
            {story.primary}
          </a>
        </div>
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
