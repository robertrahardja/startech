import assert from "node:assert/strict";
import { test } from "node:test";
import * as suite from "../src/data/suite.ts";
import { plainProductText, productSegments, selfTarget } from "../src/lib/productLinks.ts";
import { pageMeta, ENGLISH_ONLY_ROUTES } from "../src/lib/pageMeta.ts";
import { resolvePage } from "../src/lib/routes.ts";

// Product names as links (src/lib/productLinks.ts): full names always, bare
// names only where the copy marks them, ordinary words never.

/** The links in a string, as [text, href] pairs. */
const links = (text) =>
  productSegments(text)
    .filter((part) => typeof part !== "string")
    .map((part) => [part.text, part.href]);

test("full names always link to their page", () => {
  assert.deepEqual(links("StarTech Suite runs your bookings."), [["StarTech Suite", "/suite"]]);
  assert.deepEqual(links("such as StarTech Assist for a company"), [["StarTech Assist", "/suite/assist"]]);
  for (const m of suite.MODULES) {
    assert.deepEqual(links(`Try StarTech ${m.name} today.`), [[`StarTech ${m.name}`, `/suite/${m.slug}`]]);
  }
});

test("marked bare names link: lists, bundles, 'with Fleet', 'Dispatch enabled', 'the Suite'", () => {
  assert.deepEqual(links("StarTech Suite with {Fleet}"), [
    ["StarTech Suite", "/suite"],
    ["Fleet", "/suite/fleet"],
  ]);
  assert.deepEqual(links("{Care}, {Bookings} and {Assist}"), [
    ["Care", "/suite/care"],
    ["Bookings", "/suite/bookings"],
    ["Assist", "/suite/assist"],
  ]);
  assert.deepEqual(links("With {Dispatch} enabled, a driver cannot be assigned."), [["Dispatch", "/suite/dispatch"]]);
  assert.deepEqual(links("StarTech shapes the {Suite} to the way you work"), [["Suite", "/suite"]]);
  // The text around the links is kept exactly.
  assert.equal(
    productSegments("StarTech Suite with {Fleet}: bookings").map((p) => (typeof p === "string" ? p : p.text)).join(""),
    "StarTech Suite with Fleet: bookings",
  );
});

test("on its own page a mention links to the section that explains it", () => {
  assert.equal(selfTarget("/suite"), "/suite#parts");
  assert.equal(selfTarget("/suite/fleet"), "/suite/fleet#overview");
});

test("ordinary words never link", () => {
  for (const text of [
    "Reports for management, boards and funders are compiled by hand each month from separate spreadsheets.",
    "Care plans: propose, approve and set review dates.",
    "Without it, bookings are missed.",
    "Case and care records",
    "Bookings received across phone, email and messaging apps",
    "Rosters are compiled manually.",
    "StarTech Innovation is not GST-registered, and StarTech builds it on the same base.",
    "{count} working demos",
  ]) {
    assert.deepEqual(links(text), [], text);
  }
});

test("plain text drops the marks; titles and meta descriptions carry none", () => {
  assert.equal(plainProductText("StarTech Suite with {Fleet}: {Bookings} and {Dispatch}"), "StarTech Suite with Fleet: Bookings and Dispatch");
  for (const route of ENGLISH_ONLY_ROUTES) {
    const meta = pageMeta(resolvePage(route));
    assert.doesNotMatch(`${meta.title} ${meta.description}`, /[{}]/, route);
  }
});

test("the Suite copy marks every product list, and marks nothing but product names", () => {
  const copy = JSON.stringify(suite);
  for (const mark of copy.matchAll(/\{([A-Za-z]+)\}/g)) {
    assert.match(mark[1], /^(Suite|Assist|Care|Bookings|Dispatch|Fleet|Rosters|Reports|Sites)$/, mark[0]);
  }
  // "Bookings, Dispatch and Fleet" or "Bookings and Reports" left unmarked would read as the products but not link.
  const NAME = "(Assist|Care|Bookings|Dispatch|Fleet|Rosters|Reports|Sites)";
  assert.doesNotMatch(copy, new RegExp(`(?<![{\\w])${NAME}(, ${NAME})* and ${NAME}(?!})`));
  assert.doesNotMatch(copy, new RegExp(`StarTech Suite (with|:) ${NAME}`));
});
