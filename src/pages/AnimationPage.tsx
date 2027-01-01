import { useState, type ReactNode } from "react";
import { AnimeTurn } from "../components/suite/AnimeTurn";
import Opening from "../components/suite/Opening";
import { ContactFold } from "../components/suite/ContactFold";
import { FilmDialog } from "../components/suite/FilmButton";
import { ProductText } from "../components/suite/ProductText";
import { Actions, ArrowLink, EnglishPage } from "../components/suite/ui";
import type { AnimationCard, AnimationFilmKey } from "../data/animation";
import { filmSources, type Film } from "../data/film";
import { ANIMATION_KEY } from "../data/keyPhrases";
import { useI18n } from "../i18n";
import { useSuite, useTr } from "../i18n/suiteText";

/**
 * /animation: animation and films (data/animation.ts). Built to be short:
 * about 1.5 screens on a computer and 2.5 on a phone. One large film in the
 * hero, a compact grid of the other films, the character cartoons (one
 * letterboxed still, a heading with one phrase in the logo's colours, three
 * quiet uses), one row of what clients can commission, one contact band. Every film opens in the site's pop-up
 * player (FilmDialog) and only when pressed: nothing plays or downloads
 * before that. The films stay on a dark "cinema" ground in both themes,
 * since they are made on black.
 */

/** The tools behind the films. Product names, so never translated. */
const MADE_WITH = "Blender · Manim · HyperFrames";

function useFilms(): Record<AnimationFilmKey, Film> {
  const { HUB_FILM, DEMOS_FILM, FILM, CARTOON_FILM, KEEPER_FILM, PLANE_FILM } = useSuite();
  return { hub: HUB_FILM, demos: DEMOS_FILM, about: FILM, cartoon: CARTOON_FILM, keeper: KEEPER_FILM, plane: PLANE_FILM };
}

/** The small ruled label used above headings across the site. */
function Label({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="brand-rule h-px w-10 shrink-0" />
      <span className="product-calm text-[11px] font-medium tracking-[0.2em] text-st-text-muted uppercase sm:text-[10px] sm:tracking-[0.22em]">{children}</span>
    </div>
  );
}

function PlayDisc({ large = false }: { large?: boolean }) {
  return (
    <span className={`film-disc relative flex shrink-0 items-center justify-center rounded-full ${large ? "h-12 w-12 sm:h-20 sm:w-20" : "h-11 w-11"}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className={`relative z-10 ml-0.5 fill-white ${large ? "h-5 w-5 sm:h-7 sm:w-7" : "h-4 w-4"}`}>
        <path d="M8 5.5v13l10.5-6.5z" />
      </svg>
    </span>
  );
}

/** A film's poster as a button; the pop-up player opens on press. */
function FilmPoster({ film, title, meta, large = false }: { film: Film; title: string; meta: string; large?: boolean }) {
  const [open, setOpen] = useState(false);
  const { locale } = useI18n();
  const tr = useTr();
  const src = filmSources(film, locale);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`${tr("Play the film")}: ${title} (${src.length})`}
        className={`film-poster group relative block aspect-video w-full overflow-hidden text-left ${large ? "rounded-2xl" : "rounded-xl"}`}
      >
        <img src={src.poster.wide ?? src.poster.tall} alt="" aria-hidden="true" loading={large ? "eager" : "lazy"} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
        <span aria-hidden="true" className="film-poster-shade absolute inset-0" />
        <span className="absolute inset-0 flex items-center justify-center">
          <PlayDisc large={large} />
        </span>
        {large && (
          <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-3 sm:p-6">
            <span className="min-w-0">
              <span className="block font-display text-lg leading-tight text-white sm:text-2xl">{title}</span>
              <span className="mt-1 hidden text-[12.5px] text-white/75 lg:block">{meta}</span>
            </span>
            <span className="shrink-0 rounded-full border border-white/20 bg-black/40 px-2.5 py-1 text-[12px] tabular-nums text-white/90 backdrop-blur">{src.length}</span>
          </span>
        )}
        {!large && (
          <span className="absolute right-2.5 bottom-2.5 rounded-full bg-black/55 px-2 py-0.5 text-[11.5px] tabular-nums text-white/90 backdrop-blur">{src.length}</span>
        )}
      </button>
      {open && <FilmDialog film={film} onClose={() => setOpen(false)} />}
    </>
  );
}

function FilmCard({ card, films }: { card: AnimationCard; films: Record<AnimationFilmKey, Film> }) {
  const { ANIMATION } = useSuite();
  if (!card.film) {
    // A film still in production: a quiet placeholder, no invented frames.
    return (
      <li className="col-span-2 lg:col-span-1">
        <div className="film-soon relative flex aspect-[3/1] w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-xl lg:aspect-video">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 text-white/70" fill="none" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinejoin="round" d="M3.5 9.5h17v10a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-10Z" />
            <path strokeLinejoin="round" d="m3.3 9.4-.6-3a1 1 0 0 1 .8-1.2l14.7-2.8a1 1 0 0 1 1.2.8l.5 2.9L3.3 9.4Z" />
            <path strokeLinecap="round" d="m7.6 4.7 2.1 3.1M12.4 3.8l2.1 3.1" />
          </svg>
          <span className="rounded-full border border-white/20 px-3 py-1 text-[11px] font-medium tracking-[0.18em] text-white/80 uppercase">{ANIMATION.films.soon}</span>
        </div>
        <p className="mt-3 text-[15px] leading-snug text-st-text">{card.title}</p>
        <p className="mt-0.5 text-[12.5px] text-st-text-muted">
          {card.kind} · {ANIMATION.films.soonNote}
        </p>
      </li>
    );
  }
  return (
    <li>
      <FilmPoster film={films[card.film]} title={card.title} meta={card.kind} />
      <p className="mt-3 text-[15px] leading-snug text-st-text">{card.title}</p>
      <p className="mt-0.5 text-[12.5px] text-st-text-muted">{card.kind}</p>
    </li>
  );
}

/** Line icons for what clients can commission (24 px grid, 1.5 stroke). */
const ICONS: Record<string, ReactNode> = {
  film: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="1.5" />
      <path d="M7.5 5v14M16.5 5v14M3.5 9.5h4M3.5 14.5h4M16.5 9.5h4M16.5 14.5h4" />
    </>
  ),
  product: (
    <>
      <path strokeLinejoin="round" d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z" />
      <path strokeLinejoin="round" d="m4 7.5 8 4.5 8-4.5M12 12v9" />
    </>
  ),
  story: (
    <>
      <path strokeLinejoin="round" d="M3.5 10h17v9a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-9Z" />
      <path strokeLinejoin="round" d="m3.3 9.9-.6-3a1 1 0 0 1 .8-1.2l14.7-2.8a1 1 0 0 1 1.2.8l.5 2.9L3.3 9.9Z" />
      <path strokeLinecap="round" d="m7.6 5.2 2.1 3.1M12.4 4.3l2.1 3.1" />
    </>
  ),
  wall: (
    <>
      <rect x="2.5" y="4" width="19" height="12" rx="1" />
      <path d="M8.8 4v12M15.2 4v12M2.5 10h19M7 20h10M12 16v4" />
    </>
  ),
  motion: (
    <>
      <path strokeLinecap="round" d="M3 17c3-8 6-8 9 0s6 8 9 0" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.5 4.5 18.3 6.7 20.5 7.5 18.3 8.3 17.5 10.5 16.7 8.3 14.5 7.5 16.7 6.7Z" />
    </>
  ),
  place: (
    <>
      <path strokeLinejoin="round" d="M4 20V9l6-4v15M10 20V5l10 4v11" />
      <path strokeLinecap="round" d="M2.5 20h19M13 11h4M13 14.5h4M6.5 12h1M6.5 15.5h1" />
    </>
  ),
};

/** Line icons for the cartoon uses: a few loose strokes, drawn in the logo's violet. */
const USE_ICONS: Record<string, ReactNode> = {
  school: (
    <>
      <path d="M3 9.5 12 5l9 4.5-9 4.5-9-4.5Z" />
      <path d="M7 11.6v4.1c0 1.2 2.2 2.6 5 2.6s5-1.4 5-2.6v-4.1M21 9.5v5" />
    </>
  ),
  campaign: (
    <>
      <path d="M4 10v4l3 .4L17 19V5L7 9.6 4 10Z" />
      <path d="m7.5 14.6 1.3 4.6M20 9.5c.8.7.8 4.3 0 5" />
    </>
  ),
  mascot: (
    <>
      <circle cx="12" cy="12.5" r="6.5" />
      <path d="M7.6 7.7 6 4.8M16.4 7.7 18 4.8M9.6 11.8v.4M14.4 11.8v.4M9.8 15.1c1.3 1 3.1 1 4.4 0" />
    </>
  ),
};

/** The heading with its accent phrase in the logo's colours (if the
 *  translation keeps the phrase word for word; otherwise plain). */
function Accented({ text, accent }: { text: string; accent: string }) {
  const at = text.indexOf(accent);
  if (!accent || at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <em className="gradient-text not-italic">{accent}</em>
      {text.slice(at + accent.length)}
    </>
  );
}

/**
 * Character cartoons: the "After you" still as a wide, letterboxed panel
 * that opens the film, beside a serif heading and three quiet uses. Shown
 * without any fade-in; the only motion is the play disc's slow breath and a
 * gold light along the panel's edge on hover.
 */
function Cartoons({ film }: { film: Film }) {
  const { ANIMATION } = useSuite();
  const tr = useTr();
  const { locale } = useI18n();
  const [open, setOpen] = useState(false);
  const c = ANIMATION.cartoons;
  const src = filmSources(film, locale);
  return (
    <section id="cartoons" className="relative py-6 sm:py-8">
      <div className="mx-auto grid max-w-7xl items-center gap-5 px-6 sm:gap-7 sm:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
        <div className="min-w-0 lg:order-2">
          <Label>{c.label}</Label>
          <h2 className="mt-3 font-display text-[1.85rem] leading-[1.12] tracking-[-0.03em] text-st-text sm:text-[2.6rem]" style={{ textWrap: "balance" }}>
            <Accented text={c.title} accent={tr(ANIMATION_KEY.cartoons)} />
          </h2>
          <p className="mt-3 text-[15px] leading-[1.6] text-st-text-muted">{c.intro}</p>
          <ul className="mt-4 divide-y divide-st-border border-y border-st-border">
            {c.uses.map((u) => (
              <li key={u.icon} className="flex items-center gap-4 py-2.5 sm:items-start">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="cartoon-use-icon h-6 w-6 shrink-0 sm:mt-0.5" fill="none" stroke="currentColor" strokeWidth={1.35} strokeLinecap="round" strokeLinejoin="round">
                  {USE_ICONS[u.icon]}
                </svg>
                <div className="min-w-0">
                  <h3 className="text-[14px] leading-snug font-medium text-st-text">{u.title}</h3>
                  <p className="mt-0.5 hidden text-[13px] leading-[1.5] text-st-text-muted sm:block">{u.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <figure className="min-w-0 lg:order-1">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            aria-label={`${tr("Play the film")}: ${film.title} (${src.length})`}
            className="cartoon-frame group relative block aspect-[2.2/1] w-full overflow-hidden rounded-2xl text-left"
          >
            <img
              src={src.poster.wide}
              alt={c.alt}
              loading="lazy"
              className="absolute inset-x-0 top-[7%] bottom-[7%] h-[86%] w-full object-cover object-[50%_46%] transition-transform duration-[1200ms] ease-out group-hover:scale-[1.02]"
            />
            <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
              <PlayDisc />
            </span>
          </button>
          <figcaption className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <span className="font-display text-xl text-st-text">{c.film.title}</span>
            <span className="text-[12.5px] text-st-text-muted">
              {c.film.kind} · {src.length}
            </span>
          </figcaption>
          {open && <FilmDialog film={film} onClose={() => setOpen(false)} />}
        </figure>
      </div>
    </section>
  );
}

/**
 * Anime: the film as a wide screen and, standing in front of its edge, the
 * film's character, which turns when dragged. On a phone the character stands
 * below the film.
 */
function Anime({ film }: { film: Film }) {
  const { ANIMATION } = useSuite();
  const tr = useTr();
  const { locale } = useI18n();
  const [open, setOpen] = useState(false);
  const a = ANIMATION.anime;
  const src = filmSources(film, locale);
  return (
    <section id="anime" className="anime relative py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <Label>{a.label}</Label>
        <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-14">
          <h2 className="font-display text-[1.85rem] leading-[1.12] tracking-[-0.03em] text-st-text sm:text-[2.6rem]" style={{ textWrap: "balance" }}>
            <Accented text={a.title} accent={tr(ANIMATION_KEY.anime)} />
          </h2>
          <p className="text-[15px] leading-[1.6] text-st-text-muted lg:pb-1.5">{a.intro}</p>
        </div>
        <div className="anime-set">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            aria-label={`${tr("Play the film")}: ${a.film.title} (${src.length})`}
            className="anime-film film-poster group"
          >
            <img src={src.poster.wide} alt={a.alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.02]" />
            <span aria-hidden="true" className="anime-film-shade absolute inset-0" />
            <span className="absolute inset-x-0 bottom-0 flex items-center gap-3.5 p-3.5 sm:gap-5 sm:p-7">
              <PlayDisc />
              <span className="min-w-0">
                <span className="block font-display text-lg leading-tight text-white sm:text-2xl">{a.film.title}</span>
                <span className="mt-0.5 block text-[12.5px] text-white/80">
                  {a.film.kind} · {src.length}
                </span>
              </span>
            </span>
          </button>
          <AnimeTurn label={a.turnLabel} hint={a.turnHint} />
        </div>
      </div>
      {open && <FilmDialog film={film} onClose={() => setOpen(false)} />}
    </section>
  );
}

export default function AnimationPage() {
  const { ANIMATION, ANIMATION_FORM } = useSuite();
  const tr = useTr();
  const films = useFilms();

  return (
    <EnglishPage>
      {/* The line, and one large film beside it. */}
      <Opening
        className="opening-film"
        aside={
          <div className="film-stage relative min-w-0">
            <FilmPoster film={films.keeper} title={ANIMATION.hero.title} meta={`${ANIMATION.hero.kind} · ${ANIMATION.hero.line}`} large />
          </div>
        }
      >
        <div className="mb-5 flex items-center gap-3">
          <Label>{ANIMATION.eyebrow}</Label>
          <span className="new-tag rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-[0.14em] uppercase sm:text-[10px]">{ANIMATION.isNew}</span>
        </div>
        <h1>{ANIMATION.headline}</h1>
        <p className="opening-lead">
          <ProductText>{ANIMATION.intro}</ProductText>
        </p>
        <Actions primary={{ href: "#contact", label: ANIMATION.cta.button }} secondary={{ href: "#films", label: ANIMATION.films.label }} />
      </Opening>

      <Anime film={films.plane} />

      {/* The other films. */}
      <section id="films" className="relative py-6 sm:py-8">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <Label>{ANIMATION.films.label}</Label>
          <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 lg:grid-cols-3">
            {ANIMATION.films.cards.map((card) => (
              <FilmCard key={card.title} card={card} films={films} />
            ))}
          </ul>
        </div>
      </section>

      <Cartoons film={films.cartoon} />

      {/* What clients can commission: one row, no paragraphs. */}
      <section id="commission" className="relative py-6 sm:py-8">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-10">
            <div className="shrink-0">
              <Label>{ANIMATION.commission.label}</Label>
            </div>
            <p className="max-w-3xl text-[14.5px] leading-[1.65] text-st-text-muted">
              <ProductText mark={tr(ANIMATION_KEY.commission)}>{ANIMATION.commission.sub}</ProductText>
            </p>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
            {ANIMATION.commission.items.map((item) => (
              <li key={item.icon} className="card commission-item flex items-center gap-3 rounded-xl p-3 sm:block sm:p-4">
                <span className="commission-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={1.5}>
                    {ICONS[item.icon]}
                  </svg>
                </span>
                <h3 className="text-[13.5px] leading-snug font-medium text-st-text sm:mt-2.5 sm:text-[14px]">{item.title}</h3>
                <p className="mt-1 hidden text-[12.5px] leading-[1.45] text-st-text-muted sm:block">{item.body}</p>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-col gap-1 md:flex-row md:items-center md:justify-between md:gap-8">
            <ArrowLink href="/3d">{ANIMATION.threeD}</ArrowLink>
            <p className="text-[11.5px] leading-[1.5] text-st-text-muted md:max-w-md md:text-right">
              {tr("Made with")} {MADE_WITH}. {ANIMATION.creditKeeper} {ANIMATION.credit} {ANIMATION.creditAnime}
            </p>
          </div>
        </div>
      </section>

      <ContactFold title={ANIMATION.cta.title} sub={ANIMATION.cta.sub} button={ANIMATION.cta.button} copy={ANIMATION_FORM} topic="custom" />
    </EnglishPage>
  );
}
