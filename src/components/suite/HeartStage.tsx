import { useCallback, useEffect, useRef, useState } from "react";
import { useTr } from "../../i18n/suiteText";

/**
 * The live heart in the explainer band of /3d, and the heart tracing that
 * runs across the page in step with it. Both read the clock (one beat is
 * 0.8 s of Date.now), so they stay together without talking to each other.
 *
 * The still picture is in the page from the start; the live heart (0.5 MB,
 * public/demos/heart/hero.html) is fetched once the page has finished
 * loading, and not at all for visitors who asked to save data. A sideways
 * drag turns it, up and down still scrolls the page, a tap opens the full
 * one.
 */

/** One beat, in seconds, at 75 a minute. */
const BEAT = 0.8;

/** A normal heart tracing (ECG), drawn from published timings, not a
 *  recording. The same curve as in public/demos/heart/index.html. */
const bump = (t: number, centre: number, height: number, width: number, after = width) =>
  height * Math.exp(-0.5 * ((t - centre) / (t < centre ? width : after)) ** 2);
const trace = (t: number) =>
  bump(t, 0.06, 0.13, 0.019) +
  bump(t, 0.186, -0.1, 0.006) +
  bump(t, 0.209, 1, 0.0095) +
  bump(t, 0.233, -0.22, 0.0085) +
  bump(t, 0.452, 0.28, 0.042, 0.028);

/** One beat as an SVG path, 800 wide (one unit a millisecond) and 100 high. */
const BEAT_PATH = Array.from({ length: 401 }, (_, i) => `${i ? "L" : "M"}${i * 2} ${(74 - trace((i * 2) / 1000) * 62).toFixed(1)}`).join("");

/** The whole beat, faint, with the part from `from` to `to` (seconds) lit. */
export function BeatSlice({ id, from, to }: { id: string; from: number; to: number }) {
  return (
    <svg viewBox="0 0 800 100" preserveAspectRatio="none" aria-hidden="true" className="heart-slice h-14 w-full">
      <clipPath id={`slice-${id}`}>
        <rect x={from * 1000} y="0" width={(to - from) * 1000} height="100" />
      </clipPath>
      <path d={BEAT_PATH} className="heart-slice-all" />
      <path d={BEAT_PATH} clipPath={`url(#slice-${id})`} className="heart-slice-now" />
    </svg>
  );
}

/** The tracing across the page, drawn left to right like a bedside monitor. */
export function HeartTrace({ paused }: { paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    const still = paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let colour = "";
    let frame = 0;
    let seen = true;

    const draw = () => {
      // A whole number of beats across, about 230 px each, so the curve
      // stands still and only the pen moves.
      const beats = Math.max(2, Math.round(w / 230));
      const sweep = beats * BEAT;
      const speed = w / sweep;
      const pen = still ? w : ((Date.now() / 1000) % sweep) * speed;
      const gap = 46;
      const y = (x: number) => h * 0.72 - trace((x / speed) % BEAT) * h * 0.6;
      g.clearRect(0, 0, w, h);
      g.lineWidth = 2;
      g.lineJoin = "round";
      g.strokeStyle = colour;
      const line = (from: number, to: number, alpha: (x: number) => number) => {
        // Short runs, so the line can fade with age.
        for (let a = from; a < to; a += 24) {
          const b = Math.min(to, a + 24);
          g.globalAlpha = alpha((a + b) / 2);
          g.beginPath();
          for (let x = a; x < b; x += 1.5) g.lineTo(x, y(x));
          g.lineTo(b, y(b));
          g.stroke();
        }
      };
      const age = (x: number) => (pen - x + (x > pen ? w : 0)) / w;
      const fade = (x: number) => (still ? 0.55 : 0.12 + 0.78 * (1 - age(x)) ** 1.6);
      line(0, pen, fade);
      if (!still) {
        line(Math.min(w, pen + gap), w, fade);
        g.globalAlpha = 1;
        g.fillStyle = colour;
        g.beginPath();
        g.arc(pen, y(pen), 4, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    };
    const setup = () => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = w * ratio;
      el.height = h * ratio;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      colour = getComputedStyle(el).color;
      draw();
    };
    const loop = () => {
      if (seen) draw();
      frame = requestAnimationFrame(loop);
    };
    const size = new ResizeObserver(setup);
    size.observe(el);
    const theme = new MutationObserver(setup);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const view = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
    });
    view.observe(el);
    setup();
    if (!still) loop();
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      theme.disconnect();
      view.disconnect();
    };
  }, [paused]);

  return <canvas ref={canvas} aria-hidden="true" className="heart-trace block h-full w-full" />;
}

export function LiveHeart({ alt, paused, onPause, onOpen }: { alt: string; paused: boolean; onPause: () => void; onOpen: () => void }) {
  const tr = useTr();
  const [wanted, setWanted] = useState(false);
  const [ready, setReady] = useState(false);
  const frame = useRef<HTMLIFrameElement | null>(null);

  // After the page has loaded, so the heart never delays the words.
  useEffect(() => {
    const saves = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saves) return;
    let id = 0;
    const start = () => {
      id = window.setTimeout(() => setWanted(true), 200);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("load", start);
    };
  }, []);

  // The heart's page (same site) reports here: drawn, and tapped.
  const attach = useCallback(
    (el: HTMLIFrameElement | null) => {
      frame.current = el;
      if (!el) return;
      const drawn = () => setReady(true);
      el.addEventListener("heart-ready", drawn);
      el.addEventListener("heart-open", onOpen);
      return () => {
        el.removeEventListener("heart-ready", drawn);
        el.removeEventListener("heart-open", onOpen);
      };
    },
    [onOpen],
  );

  useEffect(() => {
    const inside = frame.current?.contentWindow as (Window & { PAUSED?: boolean }) | null | undefined;
    if (inside) inside.PAUSED = paused;
  }, [paused, ready]);

  return (
    <div className="relative mx-auto aspect-[640/660] w-full max-w-[640px]">
      <img
        src="/assets/explainers/heart.webp"
        alt={alt}
        width={960}
        height={990}
        fetchPriority="high"
        className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${ready ? "opacity-0" : ""}`}
      />
      {wanted && (
        <iframe
          ref={attach}
          src="/demos/heart/hero.html"
          title={alt}
          tabIndex={-1}
          className={`heart-frame absolute inset-0 h-full w-full border-0 bg-transparent transition-opacity duration-500 ${ready ? "" : "pointer-events-none opacity-0"}`}
        />
      )}
      {ready && (
        <div className="absolute right-0 bottom-0 flex items-center gap-3 text-[13px] text-st-text-muted motion-reduce:hidden">
          <span>{tr("Drag to turn it")}</span>
          <button
            type="button"
            onClick={onPause}
            aria-label={paused ? tr("Play the heartbeat") : tr("Pause the heartbeat")}
            className="heart-pause flex h-11 w-11 items-center justify-center rounded-full border border-st-border text-st-text"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
              {paused ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />}
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
