/**
 * The dictionary walk behind i18n/suiteText.tsx, kept free of React so
 * scripts/suite-strings.mjs and the tests can use the same rules.
 */

export type Dictionary = Record<string, string>;

/** Fields that hold identifiers, links or settings, never words. Skipped
 *  only when they hold a string or a list: HOME.modules is a block of text
 *  under the same name as a bundle's list of module ids. */
export const SKIP_KEYS = new Set([
  "slug",
  "href",
  "id",
  "dir",
  "langs",
  "wideLangs",
  "module",
  "modules",
  "related",
  "industry",
  "bundle",
  "showFrom",
  "youtubeId",
  "icon",
  "film",
]);

const skipped = (key: string, value: unknown) =>
  SKIP_KEYS.has(key) && (typeof value !== "object" || value === null || Array.isArray(value));

/** A copy of `value` with every sentence translated, skipping SKIP_KEYS. */
export function translateDeep<T>(value: T, dict: Dictionary): T {
  const walk = (v: unknown): unknown => {
    if (typeof v === "string") return dict[v] ?? v;
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") {
      const out: Record<string, unknown> = {};
      for (const [k, x] of Object.entries(v)) out[k] = skipped(k, x) ? x : walk(x);
      return out;
    }
    return v;
  };
  return walk(value) as T;
}

/** Every sentence in `value` (the strings translateDeep would look up), with where it was found. */
export function collectStrings(value: unknown, at: string, out: Map<string, string>): void {
  if (typeof value === "string") {
    if (!out.has(value)) out.set(value, at);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => collectStrings(v, `${at}[${i}]`, out));
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) if (!skipped(k, v)) collectStrings(v, `${at}.${k}`, out);
  }
}
