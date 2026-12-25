/**
 * The site's films, played from the site itself (public/videos/<dir>/), not
 * YouTube: nothing third-party loads, the picture fits the screen, and a
 * site language with its own voiced version gets it. A film with `wide`
 * plays landscape on wide screens and portrait on tall ones.
 * Files per language: <lang>-tall.mp4, <lang>-wide.mp4 (if wide),
 * <lang>-tall.webp / <lang>-wide.webp (posters), <lang>.vtt (spoken words).
 */
export interface Film {
  title: string;
  /** Running time shown on the button, m:ss. */
  length: string;
  dir: string;
  /** Languages with their own voiced files; any other plays English. */
  langs: readonly string[];
  wide: boolean;
  /** "Book a preview"-style next step on the end card. */
  next?: { text: string; href: string };
}

const EN = ["en"] as const;

/** "StarTech in one minute" (a00-about), approved by Robert on 25 Dec 2026. */
export const FILM: Film & { showFrom: string } = {
  title: "StarTech in one minute",
  length: "0:58",
  dir: "/videos/a00",
  langs: ["en", "ja", "ko", "zh-Hans", "zh-Hant", "es", "pt"],
  wide: true,
  showFrom: "2026-12-28T09:00:00+08:00",
};

/** The Suite series (approved 30 Nov 2026), keyed like PAGE_VIDEOS. */
export const PAGE_FILMS: Record<string, Film> = {
  suite: { title: "StarTech Suite", length: "1:07", dir: "/videos/p00-suite", langs: ["en", "ja", "ko", "zh-Hans", "zh-Hant", "es", "pt"], wide: false },
  grants: { title: "The EDGE grant", length: "1:04", dir: "/videos/g02-edge", langs: EN, wide: false },
  charities: { title: "Grants for charities", length: "1:10", dir: "/videos/g03-charities", langs: EN, wide: false },
  assist: { title: "StarTech Assist", length: "1:12", dir: "/videos/p01-assist", langs: EN, wide: false },
  care: { title: "StarTech Care", length: "1:05", dir: "/videos/p02-care", langs: EN, wide: false },
  bookings: { title: "StarTech Bookings", length: "1:02", dir: "/videos/p03-bookings", langs: EN, wide: false },
  dispatch: { title: "StarTech Dispatch", length: "1:05", dir: "/videos/p04-dispatch", langs: EN, wide: false },
  fleet: { title: "StarTech Fleet", length: "1:09", dir: "/videos/p05-fleet", langs: EN, wide: false },
  rosters: { title: "StarTech Rosters", length: "1:04", dir: "/videos/p06-rosters", langs: EN, wide: false },
  reports: { title: "StarTech Reports", length: "0:57", dir: "/videos/p07-reports", langs: EN, wide: false },
  sites: { title: "StarTech Sites", length: "0:58", dir: "/videos/p08-sites", langs: EN, wide: false },
};

export function filmSources(film: Film, locale: string) {
  const lang = film.langs.includes(locale) ? locale : "en";
  const d = film.dir;
  return {
    lang,
    tall: `${d}/${lang}-tall.mp4`,
    wide: film.wide ? `${d}/${lang}-wide.mp4` : undefined,
    captions: `${d}/${lang}.vtt`,
    poster: { tall: `${d}/${lang}-tall.webp`, wide: film.wide ? `${d}/${lang}-wide.webp` : undefined },
  };
}

export function isFilmLive(now: Date = new Date()): boolean {
  return now.getTime() >= Date.parse(FILM.showFrom);
}
