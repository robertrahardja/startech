import { useMemo } from "react";
import * as animation from "../data/animation";
import * as demos from "../data/demos";
import * as explorer from "../data/explorer";
import * as film from "../data/film";
import * as explainers from "../data/explainers";
import * as suite from "../data/suite";
import * as videos from "../data/videos";
import { useI18n, type SuiteDictionary } from "./index";
import { translateDeep } from "./translateDeep";

/**
 * The main pages in every language. Their copy is written once, in English,
 * in data/suite.ts, explorer.ts, demos.ts, film.ts, videos.ts, animation.ts and explainers.ts; each language has a
 * dictionary from every English sentence to its translation
 * (src/i18n/suite/<locale>.json).
 * A sentence missing from a dictionary stays English, so a page can never
 * break or go blank over a missing line.
 *
 * Components read the data through useSuite() instead of importing it, and
 * wrap any English they write themselves in tr("...").
 * scripts/suite-strings.mjs collects every sentence (the data and every
 * tr("...") call) into src/i18n/suite/strings.en.json for translators, and
 * test/suite-i18n.test.mjs checks each dictionary covers it.
 */

export { SKIP_KEYS, translateDeep } from "./translateDeep";

const DATA = { ...suite, ...explorer, ...demos, ...film, ...videos, ...animation, ...explainers };
type Data = typeof DATA;

/** Translated copies, built once per language. */
const CACHE = new WeakMap<SuiteDictionary, Data>();

function translated(dict: SuiteDictionary): Data {
  let data = CACHE.get(dict);
  if (!data) {
    const out: Record<string, unknown> = {};
    for (const [name, v] of Object.entries(DATA)) {
      out[name] = typeof v === "function" ? v : translateDeep(v, dict);
    }
    // The lookups return the translated objects.
    const d = out as Data;
    out.getModule = (slug: string) => d.MODULES.find((m) => m.slug === slug);
    out.getIndustry = (slug: string) => d.INDUSTRIES.find((i) => i.slug === slug);
    data = d;
    CACHE.set(dict, data);
  }
  return data;
}

/** The Suite and explorer data in the visitor's language. */
export function useSuite(): Data {
  const { suite: dict } = useI18n();
  return dict ? translated(dict) : DATA;
}

/** Translates one English sentence a component writes itself. */
export function useTr(): (english: string) => string {
  const { suite: dict } = useI18n();
  return useMemo(() => (dict ? (s: string) => dict[s] ?? s : (s: string) => s), [dict]);
}

/** A translated copy of one object passed in as a prop (a module, an industry). */
export function useTranslated<T>(value: T): T {
  const { suite: dict } = useI18n();
  return useMemo(() => (dict ? translateDeep(value, dict) : value), [value, dict]);
}
