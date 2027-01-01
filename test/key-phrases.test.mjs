import assert from "node:assert/strict";
import { test } from "node:test";
import * as suite from "../src/data/suite.ts";
import { ANIMATION } from "../src/data/animation.ts";
import * as keys from "../src/data/keyPhrases.ts";
import { productSegments } from "../src/lib/productLinks.ts";

// The highlighted phrases (src/data/keyPhrases.ts) must appear word for word
// in their text, outside any product-name link, or the highlight silently
// disappears when the copy changes.

/** True if the phrase sits inside one plain (non-link) run of the text. */
const inPlainText = (text, phrase) =>
  productSegments(text).some((part) => typeof part === "string" && part.includes(phrase));

const check = (label, text, phrase) =>
  assert.ok(text !== undefined && inPlainText(text, phrase), `${label}: "${phrase}" is not in "${text}"`);

test("every module card's key phrase is in its card text", () => {
  for (const m of suite.MODULES) check(m.slug, m.card, keys.MODULE_KEY[m.slug]);
  assert.equal(Object.keys(keys.MODULE_KEY).length, suite.MODULES.length);
});

test("ways to buy, how StarTech works and FAQ phrases are in their text", () => {
  for (const [name, phrase] of Object.entries(keys.WAY_KEY)) check(name, suite.WAYS_TO_BUY.find((w) => w.name === name)?.body, phrase);
  for (const [lead, phrase] of Object.entries(keys.HOW_KEY)) check(lead, suite.HOW_STARTECH_WORKS.find((p) => p.lead === lead)?.detail, phrase);
  for (const [q, phrase] of Object.entries(keys.FAQ_KEY)) check(q, suite.FAQ.find((f) => f.q === q)?.a, phrase);
  assert.equal(Object.keys(keys.FAQ_KEY).length, suite.FAQ.length);
});

test("the /animation key phrase is in its sentence", () => {
  check("commission", ANIMATION.commission.sub, keys.ANIMATION_KEY.commission);
  check("cartoons", ANIMATION.cartoons.title, keys.ANIMATION_KEY.cartoons);
  check("anime", ANIMATION.anime.title, keys.ANIMATION_KEY.anime);
});
