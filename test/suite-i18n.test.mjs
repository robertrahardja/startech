import assert from "node:assert/strict";
import { test } from "node:test";
import { checkDictionary, LANGS } from "../scripts/check-suite-dict.mjs";

// The main pages in every language (src/i18n/suiteText.tsx): each language's
// dictionary covers every English sentence, keeps product names, link marks
// and placeholders, and keeps each highlighted phrase inside its sentence.
// Re-run scripts/suite-strings.mjs after changing the English copy.
for (const lang of LANGS) {
  test(`the ${lang} dictionary covers the main pages`, () => {
    const { problems } = checkDictionary(lang);
    assert.deepEqual(problems.slice(0, 10), [], `${problems.length} problems; run node scripts/check-suite-dict.mjs ${lang}`);
  });
}
