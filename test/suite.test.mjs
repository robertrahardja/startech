import assert from "node:assert/strict";
import { test } from "node:test";
import * as suite from "../src/data/suite.ts";
import { ENGLISH_ONLY_ROUTES, INDEXED_ROUTES, pageMeta } from "../src/lib/pageMeta.ts";
import { resolvePage } from "../src/lib/routes.ts";

// The StarTech Suite pages (src/data/suite.ts): every route resolves, the
// prices add up, and the copy keeps the rules of
// startech_marketing gtm/playbooks/suite-positioning.md.

const { PRICES, MODULES, INDUSTRIES, afterEdge, sgd } = suite;

/** Every string the Suite pages can show, from every export of the data file. */
const ALL_COPY = JSON.stringify(suite);

test("every part and industry has its own page; unknown slugs fall back to the homepage", () => {
  assert.equal(MODULES.length, 8);
  assert.deepEqual(
    MODULES.map((m) => m.slug),
    ["assist", "care", "bookings", "dispatch", "fleet", "rosters", "reports", "sites"],
  );
  for (const m of MODULES) assert.equal(resolvePage(`/suite/${m.slug}`).type, "suite-module");
  assert.equal(INDUSTRIES.length, 4);
  for (const i of INDUSTRIES) assert.equal(resolvePage(`/industries/${i.slug}`).type, "industry");
  for (const path of ["/suite", "/grants", "/custom"]) assert.equal(resolvePage(path).type, path.slice(1));
  assert.equal(resolvePage("/suite/nope").type, "home");
  assert.equal(resolvePage("/industries/nope").type, "home");
});

test("the Suite pages have their own title and description, and are listed once, in English", () => {
  for (const route of ENGLISH_ONLY_ROUTES) {
    const meta = pageMeta(resolvePage(route));
    assert.equal(meta.route, route);
    assert.equal(meta.englishOnly, true, route);
    assert.ok(meta.description.length <= 170, `${route}: description is ${meta.description.length} characters`);
    assert.ok(!INDEXED_ROUTES.includes(route), route);
  }
  assert.match(pageMeta({ type: "home" }).title, /Business software, shaped to how you work\./);
});

test("prices: S$ with separators; EDGE halves; agency grants leave 20%", () => {
  assert.equal(sgd(13_900), "S$13,900");
  assert.equal(sgd(700), "S$700");
  assert.equal(afterEdge(PRICES.bundleTransport), 6_950);
  assert.equal(afterEdge(PRICES.bundleTuition), 2_450);
  for (const [price, net] of [
    [PRICES.assistAgency, PRICES.assistAgencyNet],
    [PRICES.careAgency, PRICES.careAgencyNet],
    [PRICES.bookingsAgency, PRICES.bookingsAgencyNet],
    [PRICES.reportsAgency, PRICES.reportsAgencyNet],
    [PRICES.sitesCharity, PRICES.sitesCharityNet],
  ]) {
    assert.equal(net, price * 0.2);
  }
  // Setup plus three yearly fees make up each 3-year price.
  assert.equal(PRICES.assistAgencySetup + 3 * PRICES.assistAgencyYearly, PRICES.assistAgency);
  assert.equal(PRICES.careAgencySetup + 3 * PRICES.careAgencyYearly, PRICES.careAgency);
  assert.equal(PRICES.bookingsAgencySetup + 3 * PRICES.bookingsAgencyYearly, PRICES.bookingsAgency);
  assert.equal(PRICES.bookingsCharitySmallSetup + 3 * PRICES.bookingsCharitySmallYearly, PRICES.bookingsCharitySmall);
  assert.equal(PRICES.reportsCharitySetup + 3 * PRICES.reportsCharityYearly, PRICES.reportsCharity);
  assert.equal(PRICES.monthly, 310);
});

test("Rosters: schools are quoted per school, everyone else gets a price on request", () => {
  const rosters = suite.getModule("rosters");
  assert.deepEqual(
    rosters.prices.map((p) => [p.who, p.price]),
    [
      ["Schools", "Quoted per school"],
      ["Other organisations", "Price on request"],
    ],
  );
  // The GeBIZ bid figure for one school never appears on the school pages.
  // (S$3,200 is also Care's yearly fee for agencies, so only these are checked.)
  for (const copy of [JSON.stringify(rosters), JSON.stringify(suite.getIndustry("schools"))]) {
    assert.doesNotMatch(copy, /3,?200/);
  }
});

test("the copy keeps the positioning rules", () => {
  // Capital T, always.
  assert.doesNotMatch(ALL_COPY, /Startech/);
  // No edition names: one StarTech Suite with parts switched on.
  assert.doesNotMatch(ALL_COPY, /Suite for /);
  // Grants: never claim pre-approval, never say grants stack.
  for (const match of ALL_COPY.matchAll(/.{0,12}pre-approved/gi)) {
    assert.match(match[0], /not a pre-approved/, match[0]);
  }
  assert.doesNotMatch(ALL_COPY, /\bstack/i);
  // Not GST-registered: no "excl. GST" or "plus GST".
  assert.doesNotMatch(ALL_COPY, /excl(\.|uding|ude) GST|plus GST|\+ GST/i);
  assert.match(ALL_COPY, /not GST-registered/);
  // One person, never a team; no "AI-generated"; no day rate.
  assert.doesNotMatch(ALL_COPY, /\bour team|AI-generated|day rate/i);
});
