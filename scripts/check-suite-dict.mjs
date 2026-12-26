// Checks one language's dictionary for the main pages against the English
// sentence list (src/i18n/suite/strings.en.json, from suite-strings.mjs).
//
//   node scripts/check-suite-dict.mjs ja        (prints problems; exit 1 if any)
//
// Also used by test/suite-i18n.test.mjs for all six languages.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const DIR = new URL("../src/i18n/suite/", import.meta.url);
export const LANGS = ["ja", "ko", "zh-Hans", "zh-Hant", "es", "pt"];
const PRODUCT_NAMES = [
  "StarTech Suite",
  "StarTech Innovation",
  ...["Assist", "Care", "Bookings", "Dispatch", "Fleet", "Rosters", "Reports", "Sites"].map((n) => `StarTech ${n}`),
];

export function checkDictionary(lang) {
  const english = JSON.parse(readFileSync(new URL("strings.en.json", DIR), "utf8"));
  const where = JSON.parse(readFileSync(new URL("strings.en.where.json", DIR), "utf8"));
  const dict = JSON.parse(readFileSync(new URL(`${lang}.json`, DIR), "utf8"));
  const problems = [];
  const known = new Set(english);
  for (const k of Object.keys(dict)) if (!known.has(k)) problems.push(`not an English sentence (stale or altered key): ${JSON.stringify(k)}`);
  for (const en of english) {
    const tr = dict[en];
    if (typeof tr !== "string" || !tr.trim()) {
      problems.push(`missing: ${JSON.stringify(en)}`);
      continue;
    }
    const marks = (s) => [...s.matchAll(/\{([A-Za-z]+)\}/g)].map((m) => m[0]).sort().join(" ");
    if (marks(en) !== marks(tr)) problems.push(`product marks differ (keep {Name} exactly): ${JSON.stringify(en)} -> ${JSON.stringify(tr)}`);
    for (const name of PRODUCT_NAMES) {
      const count = (s) => s.split(name).length - 1;
      if (count(en) && count(tr) < count(en)) problems.push(`keep "${name}" in Latin letters: ${JSON.stringify(tr)}`);
    }
    const holders = (s) => [...s.matchAll(/%[a-z]+%/g)].map((m) => m[0]).sort().join(" ");
    if (holders(en) !== holders(tr)) problems.push(`placeholder lost (keep %name%): ${JSON.stringify(tr)}`);
    if (/\$\s?\d|S\$|US\$|SGD\s?\d/.test(tr) && !/\$\s?\d|S\$|US\$|SGD/.test(en)) problems.push(`dollar amount added: ${JSON.stringify(tr)}`);
    if (/startech-innovation\.com/.test(en) && !/startech-innovation\.com/.test(tr)) problems.push(`keep the web address: ${JSON.stringify(tr)}`);
    if (en === en.trim() && tr !== tr.trim()) problems.push(`stray spaces at the ends: ${JSON.stringify(tr)}`);
  }
  // A highlighted key phrase must appear word for word in the translation of
  // the sentence it highlights (src/data/keyPhrases.ts).
  for (const [phrase, at] of Object.entries(where)) {
    if (!at.startsWith("key phrase")) continue;
    const sentences = english.filter((s) => s !== phrase && s.includes(phrase));
    for (const s of sentences) {
      if (dict[phrase] && dict[s] && !dict[s].includes(dict[phrase])) {
        problems.push(`key phrase not found word for word in its sentence: ${JSON.stringify(dict[phrase])} not in ${JSON.stringify(dict[s])}`);
      }
    }
  }
  return { problems, total: english.length, done: english.filter((e) => typeof dict[e] === "string" && dict[e].trim()).length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const lang = process.argv[2];
  if (!LANGS.includes(lang)) {
    console.error(`usage: node scripts/check-suite-dict.mjs <${LANGS.join("|")}>`);
    process.exit(2);
  }
  const { problems, total, done } = checkDictionary(lang);
  for (const p of problems.slice(0, 60)) console.log("-", p);
  if (problems.length > 60) console.log(`... and ${problems.length - 60} more`);
  console.log(`${lang}: ${done}/${total} translated, ${problems.length} problems`);
  process.exit(problems.length ? 1 : 0);
}
