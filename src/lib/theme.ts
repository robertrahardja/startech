import { useEffect, useState } from "react";

/**
 * Light and dark themes.
 *
 * The work is done by the small script in index.html, which runs before the
 * first paint and exposes window.__stTheme. This module is the React side:
 * read the visitor's choice and change it.
 *
 * "system" means follow the device setting, and is the default: most phones
 * and offices are set to light, and the visitor never has to find a switch.
 */
export type ThemePref = "system" | "light" | "dark";
export type Theme = "light" | "dark";

type ThemeApi = {
  pref: () => ThemePref;
  resolved: () => Theme;
  set: (v: ThemePref) => void;
  apply: () => Theme;
};

declare global {
  interface Window {
    __stTheme?: ThemeApi;
  }
}

const api = (): ThemeApi | undefined =>
  typeof window === "undefined" ? undefined : window.__stTheme;

/** Change theme. The page changes as one (no element fades on its own), with
 * a short cross-fade where the browser supports view transitions. */
export function setTheme(pref: ThemePref) {
  const a = api();
  if (!a) return;
  const root = document.documentElement;
  const change = () => {
    root.classList.add("theme-switching");
    a.set(pref);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
  };
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (doc.startViewTransition && !calm) doc.startViewTransition(change);
  else change();
}

/** The visitor's choice and the theme in use, kept current. */
export function useTheme(): { pref: ThemePref; theme: Theme } {
  const read = () => ({ pref: api()?.pref() ?? "system", theme: api()?.resolved() ?? "dark" });
  const [state, setState] = useState<{ pref: ThemePref; theme: Theme }>(read);
  useEffect(() => {
    const on = () => setState(read());
    on();
    window.addEventListener("st-theme", on);
    return () => window.removeEventListener("st-theme", on);
  }, []);
  return state;
}
