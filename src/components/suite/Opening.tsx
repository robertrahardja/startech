import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ModelName } from "../../home3d/models";
import { useI18n } from "../../i18n";
import { navigate } from "../../lib/navigate";

/**
 * The first screen of every page but the homepage: the homepage's black, blue
 * light and white ruler line, with the page's words on the left and one live
 * model made for the page on the right (home3d/models). The model is fetched
 * once the words are up. `aside` puts a picture or film in its place.
 *
 * `mode`: "wait" until the model is up, "live" with it, and "flat" without
 * (no WebGL, or a visitor saving data): a still picture of the same model.
 * Styles: opening.css. Always black, in both themes, like the homepage.
 */
export default function Opening({
  model,
  detail,
  aside,
  behind,
  compact = false,
  className = "",
  children,
}: {
  model?: ModelName;
  /** What the model should pick out, for a model that serves several pages. */
  detail?: string;
  aside?: ReactNode;
  /** Drawn across the whole opening, behind the words. */
  behind?: ReactNode;
  /** Shorter, for a page whose first section should show at once. */
  compact?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const [mode, setMode] = useState<"wait" | "live" | "flat">("wait");
  const canvas = useRef<HTMLCanvasElement>(null);
  // The model's parts open pages in the visitor's language.
  const { path } = useI18n();
  const localise = useRef(path);
  useEffect(() => {
    localise.current = path;
  }, [path]);

  useEffect(() => {
    if (!model) return;
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (connection?.saveData) {
      setMode("flat");
      return;
    }
    let gone = false;
    let stop: (() => void) | undefined;
    const start = async () => {
      try {
        const [{ startStage }, { MODELS }] = await Promise.all([
          import("../../home3d/stage"),
          import("../../home3d/models"),
        ]);
        // The font too: the models have words drawn on them.
        const [make] = await Promise.all([MODELS[model](), document.fonts.load('500 20px "Outfit"').catch(() => undefined)]);
        if (gone || !canvas.current) return;
        stop = startStage({
          canvas: canvas.current,
          model: make(detail),
          go: (href) => navigate(href.startsWith("#") ? href : localise.current(href)),
          onLive: () => setMode("live"),
          onLost: () => setMode("flat"),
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
  }, [model, detail]);

  return (
    <section className={`opening over-black ${compact ? "opening-compact" : ""} ${className}`} data-mode={mode}>
      <div className="opening-wave" aria-hidden="true" />
      {aside && <div className="opening-ruler" aria-hidden="true" />}
      {behind && <div className="opening-behind">{behind}</div>}
      {model && (
        <div className="opening-stage" aria-hidden="true">
          {mode === "flat" && <img src={`/assets/models/${model}.webp`} alt="" />}
          <canvas ref={canvas} />
        </div>
      )}
      <div className="opening-grid">
        <div className="opening-words">{children}</div>
        {aside && <div className="opening-aside">{aside}</div>}
      </div>
    </section>
  );
}
