/**
 * The site's films, played from the site itself (public/videos/<dir>/), not
 * YouTube: nothing third-party loads, the picture fits the screen, and a
 * site language with its own voiced version gets it. A language listed in
 * `wideLangs` plays landscape on wide screens and portrait on tall ones.
 * Files per language: <lang>-tall.mp4, <lang>-wide.mp4 (if wide),
 * <lang>-tall.webp / <lang>-wide.webp (posters), <lang>.vtt (spoken words;
 * none for a wordless film).
 */
export interface Film {
  title: string;
  dir: string;
  /** Languages with their own voiced files; any other plays English. */
  langs: readonly string[];
  /** Languages that also have a 16:9 version; others play portrait everywhere. */
  wideLangs: readonly string[];
  /** No spoken words: no captions file and no captions track. */
  wordless?: boolean;
  /** Only a 16:9 version: plays landscape everywhere, letterboxed on an
   *  upright phone (no tall file). */
  landscapeOnly?: boolean;
  /** "Book a preview"-style next step on the end card. */
  next?: { text: string; href: string };
}

const ALL = ["en", "ja", "ko", "zh-Hans", "zh-Hant", "es", "pt"] as const;

/** "StarTech in one minute" (a00-about), approved by Robert on 25 Dec 2026. */
export const FILM: Film & { showFrom: string } = {
  title: "StarTech in one minute",
  dir: "/videos/a00",
  langs: ALL,
  wideLangs: ALL,
  showFrom: "2026-12-28T09:00:00+08:00",
};

/** The wordless 3D sample on /3d (28 Dec 2026): one version for every
 *  language, since it has no words but the address on its end card. */
export const HUB_FILM: Film = {
  title: "A community hub, in 3D",
  dir: "/videos/hub-sample",
  langs: ["en"],
  wideLangs: ["en"],
  wordless: true,
};

/** The 3D demos reel on /animation (28 Dec 2026, also an Instagram Reel):
 *  wordless, music only, so one version serves every language. */
export const DEMOS_FILM: Film = {
  title: "Products, taken apart",
  dir: "/videos/3d-demos",
  langs: ["en"],
  wideLangs: ["en"],
  wordless: true,
};

/** "After you" (28 Dec 2026), the first character cartoon shown in public,
 *  approved by Robert ("mark it for schools children explanations etc"):
 *  wordless, music only, 16:9 only, with the house end card appended by
 *  startech_marketing gtm/channels/video/cartoons/after-you/endcard.py. */
export const CARTOON_FILM: Film = {
  title: "After you: a sample cartoon for schools, children's programmes and explainers",
  dir: "/videos/after-you",
  langs: ["en"],
  wideLangs: ["en"],
  wordless: true,
  landscapeOnly: true,
};

/** "Keeper" (30 Dec 2026), the first cinematic story short, in an anime
 *  style; the hero of /animation (Robert: "Make it a big deal that we do
 *  animation too now"). Wordless, music only, 16:9 for now; a portrait cut
 *  follows. Rendered in startech_3d cinematic-short/keeper. */
export const KEEPER_FILM: Film = {
  title: "Keeper",
  dir: "/videos/keeper",
  langs: ["en"],
  wideLangs: ["en"],
  wordless: true,
  landscapeOnly: true,
};

/** "Paper plane" (1 Jan 2027), the first anime film with a person as its
 *  lead; the anime section of /animation. Wordless, our own music, 16:9 only.
 *  Film: startech_characters examples/rooftop; music: startech_marketing
 *  gtm/channels/video/anime/score.py. */
export const PLANE_FILM: Film = {
  title: "Paper plane",
  dir: "/videos/paper-plane",
  langs: ["en"],
  wideLangs: ["en"],
  wordless: true,
  landscapeOnly: true,
};

/** The Suite series (approved 30 Nov 2026), keyed like PAGE_VIDEOS. */
export const PAGE_FILMS: Record<string, Film> = {
  suite: { title: "StarTech Suite", dir: "/videos/p00-suite", langs: ALL, wideLangs: ALL },
  grants: { title: "The EDGE grant", dir: "/videos/g02-edge", langs: ALL, wideLangs: ALL },
  charities: { title: "Grants for charities", dir: "/videos/g03-charities", langs: ALL, wideLangs: ALL },
  assist: { title: "StarTech Assist", dir: "/videos/p01-assist", langs: ALL, wideLangs: ALL },
  care: { title: "StarTech Care", dir: "/videos/p02-care", langs: ALL, wideLangs: ALL },
  bookings: { title: "StarTech Bookings", dir: "/videos/p03-bookings", langs: ALL, wideLangs: ALL },
  dispatch: { title: "StarTech Dispatch", dir: "/videos/p04-dispatch", langs: ALL, wideLangs: ALL },
  fleet: { title: "StarTech Fleet", dir: "/videos/p05-fleet", langs: ALL, wideLangs: ALL },
  rosters: { title: "StarTech Rosters", dir: "/videos/p06-rosters", langs: ALL, wideLangs: ALL },
  reports: { title: "StarTech Reports", dir: "/videos/p07-reports", langs: ALL, wideLangs: ALL },
  sites: { title: "StarTech Sites", dir: "/videos/p08-sites", langs: ALL, wideLangs: ALL },
};

/** Running time of each voiced version, m:ss rounded down, as printed by
 *  scripts/film-lengths.mjs from the files (a test checks them). The voiced
 *  versions run longer than English: up to half a minute in Japanese. */
const FILM_LENGTHS: Record<string, Record<string, string>> = {
  "/videos/3d-demos": { en: "0:29" },
  "/videos/after-you": { en: "0:21" },
  "/videos/a00": { en: "0:56", es: "0:57", ja: "1:03", ko: "0:55", pt: "0:58", "zh-Hans": "0:55", "zh-Hant": "0:55" },
  "/videos/g02-edge": { en: "1:04", es: "1:11", ja: "1:32", ko: "1:21", pt: "1:12", "zh-Hans": "1:14", "zh-Hant": "1:13" },
  "/videos/g03-charities": { en: "1:10", es: "1:20", ja: "1:36", ko: "1:23", pt: "1:23", "zh-Hans": "1:17", "zh-Hant": "1:17" },
  "/videos/hub-sample": { en: "0:53" },
  "/videos/keeper": { en: "0:49" },
  "/videos/paper-plane": { en: "0:21" },
  "/videos/p00-suite": { en: "1:01", es: "1:09", ja: "1:20", ko: "1:15", pt: "1:07", "zh-Hans": "1:05", "zh-Hant": "1:06" },
  "/videos/p01-assist": { en: "0:57", es: "1:05", ja: "1:13", ko: "1:06", pt: "1:06", "zh-Hans": "1:03", "zh-Hant": "1:04" },
  "/videos/p02-care": { en: "0:59", es: "1:04", ja: "1:18", ko: "1:08", pt: "1:06", "zh-Hans": "1:05", "zh-Hant": "1:01" },
  "/videos/p03-bookings": { en: "0:53", es: "1:01", ja: "1:06", ko: "0:59", pt: "1:00", "zh-Hans": "0:54", "zh-Hant": "0:56" },
  "/videos/p04-dispatch": { en: "0:55", es: "1:04", ja: "1:13", ko: "1:06", pt: "1:05", "zh-Hans": "1:00", "zh-Hant": "1:02" },
  "/videos/p05-fleet": { en: "0:59", es: "1:04", ja: "1:15", ko: "1:02", pt: "1:05", "zh-Hans": "1:01", "zh-Hant": "1:03" },
  "/videos/p06-rosters": { en: "1:04", es: "1:09", ja: "1:18", ko: "1:14", pt: "1:10", "zh-Hans": "1:06", "zh-Hant": "1:08" },
  "/videos/p07-reports": { en: "0:50", es: "0:56", ja: "1:06", ko: "1:00", pt: "0:57", "zh-Hans": "0:55", "zh-Hant": "0:57" },
  "/videos/p08-sites": { en: "0:49", es: "0:53", ja: "1:03", ko: "0:56", pt: "0:53", "zh-Hans": "0:52", "zh-Hant": "0:53" },
};

export function filmSources(film: Film, locale: string) {
  const lang = film.langs.includes(locale) ? locale : "en";
  const d = film.dir;
  return {
    lang,
    /** Shown on the play button. */
    length: FILM_LENGTHS[d][lang],
    tall: film.landscapeOnly ? `${d}/${lang}-wide.mp4` : `${d}/${lang}-tall.mp4`,
    wide: film.wideLangs.includes(lang) ? `${d}/${lang}-wide.mp4` : undefined,
    captions: film.wordless ? undefined : `${d}/${lang}.vtt`,
    poster: { tall: film.landscapeOnly ? `${d}/${lang}-wide.webp` : `${d}/${lang}-tall.webp`, wide: film.wideLangs.includes(lang) ? `${d}/${lang}-wide.webp` : undefined },
  };
}

export function isFilmLive(now: Date = new Date()): boolean {
  return now.getTime() >= Date.parse(FILM.showFrom);
}
