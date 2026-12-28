import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { useTr } from "../../i18n/suiteText";

/**
 * A demo from public/demos/<name>/ (our exploded-view viewer, three.js and
 * the map hosted on this site). The page shows a cover picture with a
 * button, so it stays light; the button opens the demo in a pop-up. On a
 * computer the pop-up is always landscape (16:9), as large as the window
 * allows, even in a tall window; on a phone or tablet it fills the screen
 * (demos with side panels are cramped inside the page). Esc, the close
 * button or a click outside closes it, and focus returns to the button. The
 * viewer follows the site theme (public/demos/theme-sync.js); give a
 * posterLight so the cover matches it too.
 */
export function Demo3D({ src, poster, posterLight, title, cta, sub }: { src: string; poster: string; posterLight?: string; title: string; cta: string; sub: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="explorer-frame relative overflow-hidden rounded-2xl border border-st-border bg-[var(--st-demo-bg)]">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="group absolute inset-0 flex h-full w-full flex-col items-center justify-center gap-6 text-center"
      >
        <img src={poster} alt="" aria-hidden="true" className={`${posterLight ? "for-dark " : ""}absolute inset-0 h-full w-full object-contain opacity-60 transition-opacity duration-500 group-hover:opacity-80`} />
        {posterLight && (
          <img src={posterLight} alt="" aria-hidden="true" className="for-light absolute inset-0 h-full w-full object-contain opacity-70 transition-opacity duration-500 group-hover:opacity-90" />
        )}
        <span className="film-disc relative flex h-16 w-16 items-center justify-center rounded-full">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="relative z-10 h-6 w-6 fill-none stroke-white" strokeWidth={1.8}>
            <path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Zm0 0v18M4 7.5l8 4.5 8-4.5" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="relative">
          <span className="block font-display text-3xl text-st-text">{cta}</span>
          <span className="mt-1 block text-[13px] text-st-text-muted">{sub}</span>
        </span>
      </button>
      {open && <DemoDialog src={src} title={title} onClose={() => setOpen(false)} />}
    </div>
  );
}

/**
 * A small cover for one demo, for a grid of them (the /3d hero): the
 * picture and a short label; pressing it opens the same pop-up as Demo3D.
 */
export function DemoTile({ src, label, title }: { src: string; label: string; title: string }) {
  const [open, setOpen] = useState(false);
  const dir = src.replace(/index\.html$/, "");
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={title}
        className="demo-tile group flex h-full w-full flex-col overflow-hidden rounded-xl border border-st-border text-left"
      >
        <span className="relative block aspect-[4/3] w-full overflow-hidden bg-[var(--st-demo-bg)]">
          <img src={`${dir}poster.webp`} alt="" loading="eager" className="for-dark absolute inset-0 h-full w-full object-contain p-1.5 transition-transform duration-500 group-hover:scale-[1.05]" />
          <img src={`${dir}poster-light.webp`} alt="" loading="eager" className="for-light absolute inset-0 h-full w-full object-contain p-1.5 transition-transform duration-500 group-hover:scale-[1.05]" />
          <span aria-hidden="true" className="demo-tile-open absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M9 7h8v8" />
            </svg>
          </span>
        </span>
        <span className="flex min-h-[40px] flex-1 items-center px-3 py-2 text-[12.5px] leading-snug text-st-text">{label}</span>
      </button>
      {open && <DemoDialog src={src} title={title} onClose={() => setOpen(false)} />}
    </>
  );
}

export function DemoDialog({ src, title, onClose }: { src: string; title: string; onClose: () => void }) {
  const tr = useTr();
  const dialog = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);

  const close = useCallback(() => {
    if (closing) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setClosing(true);
    window.setTimeout(() => {
      dialog.current?.close();
      onClose();
    }, reduce ? 0 : 220);
  }, [closing, onClose]);

  // A layout effect, so the page scrolls again the moment the pop-up goes,
  // even while a heavy demo is still shutting down.
  useLayoutEffect(() => {
    const d = dialog.current;
    if (!d) return;
    d.showModal();
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, []);

  // Esc pressed while the demo has the keyboard goes to the demo's page, not
  // to the dialog: listen there too (same origin).
  const escInDemo = (e: React.SyntheticEvent<HTMLIFrameElement>) => {
    e.currentTarget.contentWindow?.addEventListener("keydown", (k) => {
      if (k.key === "Escape" && !k.defaultPrevented) close();
    });
  };

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      className={`demo-dialog ${closing ? "is-closing" : ""}`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="demo-panel">
        <div className="demo-bar">
          <p className="min-w-0 truncate text-[13px] text-st-text-muted" title={title}>{title}</p>
          <button type="button" onClick={close} aria-label={tr("Close the demo")} className="demo-close flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <iframe src={src} title={title} className="demo-frame w-full" loading="eager" onLoad={escInDemo} />
      </div>
    </dialog>
  );
}

/** The short "how to use it" hints under a demo. */
export function DemoTips({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-[13px] text-st-text-muted">
      {items.map((t) => (
        <li key={t} className="flex items-center gap-2">
          <span className="h-1 w-1 rounded-full bg-st-gold-light" aria-hidden="true" />
          {t}
        </li>
      ))}
    </ul>
  );
}
