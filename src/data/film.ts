/**
 * "StarTech in one minute" (a00-about), approved by Robert on 25 Dec 2026.
 * Played from the site itself (public/videos/a00/), not YouTube: nothing
 * third-party loads, the picture fits the screen, and each site language
 * gets its own voiced version. Landscape on wide screens, portrait on tall.
 * Files: <lang>-wide.mp4, <lang>-tall.mp4, <lang>.vtt (spoken words).
 */
export const FILM = {
  title: "StarTech in one minute",
  length: "0:58",
  dir: "/videos/a00",
  /** Site languages with their own voiced version; others play English. */
  langs: ["en", "ja", "ko", "zh-Hans", "zh-Hant", "es", "pt"] as const,
  /** The button shows from this moment (the film's social release). */
  showFrom: "2026-12-28T09:00:00+08:00",
};

export function filmSources(locale: string) {
  const lang = (FILM.langs as readonly string[]).includes(locale) ? locale : "en";
  return {
    lang,
    wide: `${FILM.dir}/${lang}-wide.mp4`,
    tall: `${FILM.dir}/${lang}-tall.mp4`,
    captions: `${FILM.dir}/${lang}.vtt`,
    poster: { wide: `${FILM.dir}/${lang}-wide.webp`, tall: `${FILM.dir}/${lang}-tall.webp` },
  };
}

export function isFilmLive(now: Date = new Date()): boolean {
  return now.getTime() >= Date.parse(FILM.showFrom);
}
