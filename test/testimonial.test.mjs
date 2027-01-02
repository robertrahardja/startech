import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LANGS } from "../scripts/check-suite-dict.mjs";
import { CLIENT, TESTIMONIAL } from "../src/data/testimonials.ts";

test("the testimonial is the wording Francisco Diaz approved on 2 Jan 2027", () => {
  assert.equal(
    `${TESTIMONIAL.before} ${TESTIMONIAL.last}`,
    "StarTech Innovation rebuilt the system we use to run our car export business. Our cars, customers and payments are now together in one place. When we ask for a change, Robert listens and responds quickly. I'd recommend StarTech to other companies that need a system built around the way they work.",
  );
  assert.deepEqual(CLIENT, { name: "Francisco Diaz", role: "Director", company: "Venture Capital Co., Ltd" });
});

for (const lang of LANGS) {
  test(`the testimonial keeps its names as written in ${lang}`, () => {
    const dict = JSON.parse(readFileSync(new URL(`../src/i18n/suite/${lang}.json`, import.meta.url), "utf8"));
    assert.match(dict[TESTIMONIAL.before], /StarTech Innovation.*Robert/s);
    assert.match(dict[TESTIMONIAL.last], /StarTech/);
  });
}
