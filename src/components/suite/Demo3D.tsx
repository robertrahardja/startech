import { useState } from "react";

/**
 * A 3D model from public/demos/<name>/ (our exploded-view viewer, three.js
 * hosted on this site), framed in the page. It loads only when the visitor
 * asks: a cover picture with a button first, so the page stays light.
 * The viewer follows the site theme (public/demos/theme-sync.js); give a
 * posterLight so the cover matches it too.
 */
export function Demo3D({ src, poster, posterLight, title, cta, sub }: { src: string; poster: string; posterLight?: string; title: string; cta: string; sub: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className="explorer-frame relative overflow-hidden rounded-2xl border border-st-border bg-[var(--st-demo-bg)]">
      {on ? (
        <iframe src={src} title={title} className="absolute inset-0 h-full w-full" loading="eager" />
      ) : (
        <button
          type="button"
          onClick={() => setOn(true)}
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
      )}
    </div>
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
