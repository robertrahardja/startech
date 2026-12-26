import { createContext, useContext, useEffect, useMemo } from "react";
import type { ReactNode } from "react";
import { en } from "./en";
import type { Messages } from "./en";
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_META,
  localePath,
  parseLocalePath,
  type Locale,
} from "./locales";

const SITE = "https://startech-innovation.com";

/**
 * Catalogue loaders.
 *
 * All seven used to be imported statically, so every visitor downloaded
 * roughly 160KB of translations to read one language. Each non-English
 * catalogue is now its own chunk, fetched before the first render by
 * loadCatalogue() below — the locale is known from the URL at startup, so
 * there is no loading state and no flash of English.
 *
 * English stays static: it is the default, and the app must be able to render
 * without waiting on a network request.
 */
const LOADERS: Record<Exclude<Locale, "en">, () => Promise<Messages>> = {
  ja: () => import("./ja").then((m) => m.ja),
  ko: () => import("./ko").then((m) => m.ko),
  "zh-Hans": () => import("./zh-Hans").then((m) => m.zhHans),
  "zh-Hant": () => import("./zh-Hant").then((m) => m.zhHant),
  es: () => import("./es").then((m) => m.es),
  pt: () => import("./pt").then((m) => m.pt),
};

/** Catalogues resolved so far. English is always available. */
const CATALOGUES: Partial<Record<Locale, Messages>> = { en };

/**
 * The main pages' copy (StarTech Suite, the modules, industries, grants,
 * custom work, 3D) lives in data/suite.ts and data/explorer.ts, in English.
 * Each language has a dictionary from every English sentence to its
 * translation (src/i18n/suite/<locale>.json, built from
 * suite/strings.en.json); i18n/suiteText.tsx applies it. Loaded with the
 * catalogue, as its own chunk.
 */
export type SuiteDictionary = Record<string, string>;
const SUITE_LOADERS: Record<Exclude<Locale, "en">, () => Promise<SuiteDictionary>> = {
  ja: () => import("./suite/ja.json").then((m) => m.default),
  ko: () => import("./suite/ko.json").then((m) => m.default),
  "zh-Hans": () => import("./suite/zh-Hans.json").then((m) => m.default),
  "zh-Hant": () => import("./suite/zh-Hant.json").then((m) => m.default),
  es: () => import("./suite/es.json").then((m) => m.default),
  pt: () => import("./suite/pt.json").then((m) => m.default),
};
const SUITE_DICTS: Partial<Record<Locale, SuiteDictionary>> = {};

/** The locale's dictionary, if loaded (null for English). */
export function suiteDictionary(locale: Locale): SuiteDictionary | null {
  return SUITE_DICTS[locale] ?? null;
}

/**
 * Resolves one locale's strings, caching the result. Call before rendering:
 * the provider reads synchronously and falls back to English if a catalogue
 * is somehow missing, which would otherwise show English under a translated
 * URL.
 */
export async function loadCatalogue(locale: Locale): Promise<void> {
  if (locale === "en") return;
  const key = locale as Exclude<Locale, "en">;
  await Promise.all([
    CATALOGUES[locale]
      ? undefined
      : LOADERS[key]?.().then(
          (m) => void (CATALOGUES[locale] = m),
          // A failed chunk should degrade to English, not a blank page.
          () => undefined,
        ),
    SUITE_DICTS[locale]
      ? undefined
      : SUITE_LOADERS[key]?.().then(
          (d) => void (SUITE_DICTS[locale] = d),
          // Without it the main pages show in English, with a note saying so.
          () => undefined,
        ),
  ]);
}

interface I18nValue {
  locale: Locale;
  /** The strings for the active locale. */
  t: Messages;
  /** The main pages' copy, English sentence to translation; null in English
   *  or if the language's dictionary did not load. */
  suite: SuiteDictionary | null;
  /** Rewrites a path into the active locale. */
  path: (to: string) => string;
}

const I18nContext = createContext<I18nValue>({
  locale: DEFAULT_LOCALE,
  t: en,
  suite: null,
  path: (to) => to,
});

export function I18nProvider({
  locale,
  englishOnly = false,
  children,
}: {
  locale: Locale;
  /** The page is written in English only: announce no translations of it. */
  englishOnly?: boolean;
  children: ReactNode;
}) {
  // Screen readers and search engines both need the document to declare which
  // language it is actually in, not the language it was built in.
  useEffect(() => {
    document.documentElement.lang = LOCALE_META[locale].htmlLang;
  }, [locale]);

  // hreflang tells search engines that these URLs are the same page in
  // different languages, so they rank the right one per audience instead of
  // treating the set as duplicate content. Rebuilt on navigation because the
  // route beneath the locale changes too.
  useEffect(() => {
    const managed = document.querySelectorAll("link[data-i18n-alt]");
    managed.forEach((el) => el.remove());

    const { path } = parseLocalePath(window.location.pathname);

    const add = (hrefLang: string, href: string) => {
      const link = document.createElement("link");
      link.rel = "alternate";
      link.hreflang = hrefLang;
      link.href = href;
      link.setAttribute("data-i18n-alt", "");
      document.head.appendChild(link);
    };

    // A page written in English only has no translations to announce; its
    // locale-prefixed copies name the English URL as canonical instead
    // (worker/locale-markup.ts).
    for (const code of englishOnly ? [DEFAULT_LOCALE] : LOCALES) {
      add(LOCALE_META[code].htmlLang, SITE + localePath(code, path));
    }
    // The fallback for any language we do not publish.
    add("x-default", SITE + localePath(DEFAULT_LOCALE, path));
  }, [locale, englishOnly]);

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      t: CATALOGUES[locale] ?? en,
      suite: SUITE_DICTS[locale] ?? null,
      path: (to: string) => localePath(locale, to),
    }),
    [locale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** Strings and locale-aware paths for the current language. */
export function useI18n(): I18nValue {
  return useContext(I18nContext);
}

/**
 * Gives everything inside it the English strings, while keeping the page's
 * locale and locale-prefixed links. For content written in English only so
 * far: a reused component (the case studies, the contact form) then speaks
 * the same language as the page around it, while the nav and footer stay in
 * the visitor's language.
 */
export function EnglishStrings({ children }: { children: ReactNode }) {
  const parent = useContext(I18nContext);
  const value = useMemo<I18nValue>(() => ({ ...parent, t: en, suite: null }), [parent]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
