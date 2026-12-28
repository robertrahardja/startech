import { useCallback, useEffect, useRef, useState } from "react";
import { type Film, filmSources, FILM, isFilmLive } from "../../data/film";
import { useI18n } from "../../i18n";
import { useTr } from "../../i18n/suiteText";

/**
 * "Watch the film": a button in the hero that opens the one-minute film in a
 * modal player sized to the screen. Landscape on a computer, even in a tall
 * window; on a phone, portrait when held upright (it switches, keeping its
 * place, if the phone is turned). Nothing is downloaded until the button is
 * pressed. Esc, the close button or a click outside the picture closes it,
 * and focus returns to the button. At the end it offers the next step
 * instead of a blank frame.
 */
export function FilmButton() {
  const [live, setLive] = useState(false);
  const tr = useTr();
  const { locale } = useI18n();
  useEffect(() => setLive(import.meta.env.DEV || isFilmLive()), []);
  if (!live) return null;
  return <WatchButton film={FILM} label={tr("Watch the film")} sub={`${tr("StarTech in one minute")} · ${filmSources(FILM, locale).length}`} />;
}

/** A play button that opens `film` in the pop-up player. */
export function WatchButton({ film, label, sub, large = false }: { film: Film; label: string; sub: string; large?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`film-btn group relative flex${large ? " film-btn-lg" : ""} min-h-[44px] items-center justify-center gap-3.5 rounded-xl px-5 py-3 text-left sm:justify-start`}
        aria-haspopup="dialog"
      >
        <span className="film-disc relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="relative z-10 ml-0.5 h-4 w-4 fill-white">
            <path d="M8 5.5v13l10.5-6.5z" />
          </svg>
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-[14px] font-medium tracking-wide text-st-text sm:text-[13px]">{label}</span>
          <span className="mt-0.5 text-[12px] text-st-text-muted sm:text-[11px]">{sub}</span>
        </span>
      </button>
      {open && <FilmDialog film={film} onClose={() => setOpen(false)} />}
    </>
  );
}

/** Landscape on any computer (even in a tall window) and on a turned phone. */
const WIDE = "(min-aspect-ratio: 1/1), (pointer: fine)";

export function FilmDialog({ film, onClose }: { film: Film; onClose: () => void }) {
  const { locale } = useI18n();
  const tr = useTr();
  const src = filmSources(film, locale);
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [wideScreen, setWide] = useState(() => window.matchMedia(WIDE).matches);
  const wide = (wideScreen || Boolean(film.landscapeOnly)) && Boolean(src.wide);
  const [ended, setEnded] = useState(false);
  const [closing, setClosing] = useState(false);

  const close = useCallback(() => {
    if (closing) return;
    video.current?.pause();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setClosing(true);
    window.setTimeout(() => {
      dialog.current?.close();
      onClose();
    }, reduce ? 0 : 220);
  }, [closing, onClose]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    d.showModal();
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const mq = window.matchMedia(WIDE);
    const onTurn = () => setWide(mq.matches);
    mq.addEventListener("change", onTurn);
    return () => {
      html.style.overflow = prev;
      mq.removeEventListener("change", onTurn);
    };
  }, []);

  // Turning the phone swaps the picture; carry on from the same moment.
  const resumeAt = useRef(0);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const t = resumeAt.current;
    const go = () => {
      if (t) v.currentTime = t;
      void v.play().catch(() => {});
    };
    v.addEventListener("loadedmetadata", go, { once: true });
    return () => {
      resumeAt.current = v.currentTime;
      v.removeEventListener("loadedmetadata", go);
    };
  }, [wide]);

  const replay = () => {
    setEnded(false);
    const v = video.current;
    if (v) {
      v.currentTime = 0;
      void v.play();
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-label={film.title}
      className={`film-dialog ${closing ? "is-closing" : ""}`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className={`film-frame ${wide ? "is-wide" : "is-tall"}`}>
        <video
          key={wide ? "wide" : "tall"}
          ref={video}
          className="h-full w-full bg-black object-contain"
          src={wide && src.wide ? src.wide : src.tall}
          poster={wide ? src.poster.wide : src.poster.tall}
          controls
          playsInline
          preload="auto"
          controlsList="nodownload noplaybackrate"
          disablePictureInPicture={false}
          onEnded={() => setEnded(true)}
          onPlay={() => setEnded(false)}
        >
          {src.captions && <track kind="captions" src={src.captions} srcLang={src.lang} label={tr("Captions")} />}
        </video>

        {ended && (
          <div className="film-end absolute inset-0 flex flex-col items-center justify-center gap-5 bg-black/75 p-6 text-center backdrop-blur-sm">
            <p className="font-display text-3xl leading-tight text-st-text sm:text-4xl">Discuss your requirements</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href="#contact"
                onClick={close}
                className="hero-btn-primary relative overflow-hidden rounded-xl px-7 py-3.5 text-[14px] font-medium tracking-wide text-white"
              >
                <span className="relative z-10">Book a preview</span>
              </a>
              <button
                type="button"
                onClick={replay}
                className="hero-btn-secondary relative rounded-xl px-7 py-3.5 text-[14px] font-medium tracking-wide text-st-text-muted hover:text-st-text"
              >
                <span className="relative z-10">Watch again</span>
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={close}
          aria-label={tr("Close the film")}
          className="film-close absolute flex h-11 w-11 items-center justify-center rounded-full"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
    </dialog>
  );
}
