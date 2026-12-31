#!/usr/bin/env node
/**
 * Renders each locale's translated pages in a browser and reports any visible
 * text that is still English.
 *
 * The homepage and the StarTech Suite pages are translated by dictionary
 * (src/i18n/suite/, 26 Dec 2026); their English sentences come from
 * src/i18n/suite/strings.en.json, and a sentence the language's dictionary
 * keeps in English on purpose (a product name) is not reported. A page whose
 * dictionary did not load says so ([data-english-only]) and is skipped.
 *
 * The other two guards read the catalogues; this one reads the page. It exists
 * because the catalogues can be complete and correct while a component still
 * renders a hardcoded English literal that never passes through them — which is
 * how "Ask us", "Before" and the footer links shipped untranslated.
 *
 * Needs a server on :4321, so it is deliberately NOT part of `check:i18n`:
 *   npm run build && npm run preview -- --port 4321 &
 *   npm run check:rendered
 *
 * Set CHROME_PATH to override the browser binary.
 */
import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const outdir = mkdtempSync(join(tmpdir(), "scan-"));
await build({ entryPoints: ["src/i18n/en.ts"], outdir, format: "esm", logLevel: "silent" });
const en = Object.values(await import(join(outdir, "en.js")))[0];

// Every string in the catalogue, however deeply nested (functions skipped).
const values = [];
JSON.stringify(en, (_, v) => (typeof v === "string" && values.push(v), v));

// Legitimately identical in every language: the legal entity, its registration
// number, the founder's name, and bare figures.
const SHARED = /^(StarTech|UEN |Robert Rahardja|[\d\s.,+%-]+)/;
const worthChecking = (v) => v.length >= 6 && !SHARED.test(v);
const needles = [...new Set(values)].filter(worthChecking);

// The main pages' sentences, per language: only those its dictionary translates.
const SUITE_EN = JSON.parse(readFileSync("src/i18n/suite/strings.en.json", "utf8"));
const suiteNeedles = (loc) => {
  const dict = JSON.parse(readFileSync(`src/i18n/suite/${loc}.json`, "utf8"));
  return SUITE_EN.filter((v) => worthChecking(v) && (dict[v] ?? v) !== v && !needles.includes(v));
};

// Whole-string containment is not enough: English "Contact" is a substring
// of Spanish "Contacto", which reported a leak that was not there. So a
// string counts only where no letter touches it on either side, anywhere on
// the page (checking only the first place it appears missed a standalone
// copy further down).
const standalone = (n) => new RegExp(`(?<!\\p{L})${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\p{L})`, "u");

// Proper nouns that legitimately appear in Latin script on every locale's page.
const PROPER_NOUNS = ["Enterprise Singapore", "Charities Capability Fund"];

// Uses the Chromium already on this machine rather than pinning a download:
// the playwright package and the installed browser builds drift apart, and a
// version mismatch fails with a download prompt rather than a useful result.
// English words that are also the right word in that language.
const SAME_WORD = { es: ["Marketing"], pt: ["Marketing"] };

const CHROME = process.env.CHROME_PATH ?? "/usr/bin/chromium";

const browser = await chromium.launch({ executablePath: CHROME });
const page = await browser.newPage();
let bad = 0;

const ROUTES = ["/", "/flyer", "/charities", "/suite", "/suite/fleet", "/suite/dispatch", "/suite/assist", "/suite/sites", "/industries/schools", "/grants", "/custom", "/3d", "/animation", "/explainers", "/renovation"];

// LOCALES=ja,ko checks only those (to run several at once).
const LOCALES = (process.env.LOCALES ?? "ja,ko,zh-Hans,zh-Hant,es,pt").split(",");

for (const loc of LOCALES) {
  const shared = SAME_WORD[loc] ?? [];
  const withSuite = [...needles, ...suiteNeedles(loc)];
  for (const route of ROUTES) {
    // The main pages' sentences only on the main pages: the flyer shows demo
    // titles from solutionsData (English only, see docs/OPERATIONS.md), where
    // a short Suite word such as "Support" would match.
    const all = ["/flyer", "/charities"].includes(route) ? needles : withSuite;
    await page.goto(`${process.env.BASE ?? "http://localhost:4321"}/${loc}${route}`, { waitUntil: "networkidle" });
    if (await page.$("[data-english-only]")) {
      console.log(`${loc}${route}: English only for now, skipped`);
      continue;
    }
    // The business card in the footer is in English everywhere, as printed.
    await page.evaluate(() => document.querySelector(".bizcard-ink")?.remove());
    // Official names stay in their own script in every language; "Enterprise
    // Singapore" would otherwise read as a stray English "Singapore".
    const text = PROPER_NOUNS.reduce(
      (acc, name) => acc.replaceAll(name, ""),
      await page.evaluate(() => document.body.innerText)
    );
    const hits = all.filter((n) => !shared.includes(n) && standalone(n).test(text));
    if (hits.length) {
      bad += hits.length;
      console.log(`\n${loc}${route}: ${hits.length} English string(s) visible`);
      for (const h of hits.slice(0, 10)) console.log(`   "${h.slice(0, 70)}"`);
    } else {
      console.log(`${loc}${route}: clean`);
    }
  }
}

await browser.close();
process.exit(bad ? 1 : 0);
