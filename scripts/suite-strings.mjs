// Collects every English sentence the main pages show, for the translation
// dictionaries in src/i18n/suite/<locale>.json (see src/i18n/suiteText.tsx):
// the data files (suite, explorer, demos, film, videos, animation, explainers), every tr("...") a component
// writes, the title and description sentences in lib/pageMeta, and the
// highlighted key phrases.
//
//   node --import ./scripts/test-hooks.mjs scripts/suite-strings.mjs
//
// Writes src/i18n/suite/strings.en.json (the list the tests check each
// dictionary against) and src/i18n/suite/strings.en.where.json (each
// sentence with where it is used, for translators).
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as suite from "../src/data/suite.ts";
import * as animation from "../src/data/animation.ts";
import * as demos from "../src/data/demos.ts";
import * as explorer from "../src/data/explorer.ts";
import * as film from "../src/data/film.ts";
import * as explainers from "../src/data/explainers.ts";
import * as videos from "../src/data/videos.ts";
import { TESTIMONIAL } from "../src/data/testimonials.ts";
import * as keys from "../src/data/keyPhrases.ts";
import { META_STRINGS } from "../src/lib/pageMeta.ts";
import { collectStrings } from "../src/i18n/translateDeep.ts";

const out = new Map();
for (const [name, v] of Object.entries({ ...suite, ...explorer, ...demos, ...film, ...videos, ...animation, ...explainers, TESTIMONIAL })) {
  if (typeof v !== "function") collectStrings(v, name, out);
}

const files = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.(tsx?|mjs)$/.test(f) ? [p] : [];
  });
for (const file of files("src")) {
  for (const m of readFileSync(file, "utf8").matchAll(/\btr\("((?:[^"\\]|\\.)*)"\)/g)) {
    const s = JSON.parse(`"${m[1]}"`);
    // tr("...") in a comment is the placeholder in the documentation.
    if (s === "...") continue;
    if (!out.has(s)) out.set(s, `tr() in ${file}`);
  }
}
META_STRINGS.forEach((s, i) => out.has(s) || out.set(s, `pageMeta META_STRINGS[${i}]`));
for (const [name, table] of Object.entries(keys)) {
  for (const [k, phrase] of Object.entries(table)) {
    if (!out.has(phrase)) out.set(phrase, `key phrase ${name}.${k} (must appear word for word in the translation of its sentence)`);
  }
}

const list = [...out.keys()];
writeFileSync("src/i18n/suite/strings.en.json", JSON.stringify(list, null, 1) + "\n");
writeFileSync(
  "src/i18n/suite/strings.en.where.json",
  JSON.stringify(Object.fromEntries([...out].map(([s, at]) => [s, at])), null, 1) + "\n",
);
const words = list.join(" ").split(/\s+/).length;
console.log(`${list.length} sentences, ${words} words`);
