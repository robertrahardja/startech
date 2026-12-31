import assert from "node:assert/strict";
import { test } from "node:test";
import * as suite from "../src/data/suite.ts";
import { ENGLISH_ONLY_ROUTES, INDEXED_ROUTES, SUITE_ROUTES, pageMeta } from "../src/lib/pageMeta.ts";
import { resolvePage } from "../src/lib/routes.ts";

// The StarTech Suite pages (src/data/suite.ts): every route resolves, the
// prices add up, and the copy keeps the rules of
// startech_marketing gtm/playbooks/suite-positioning.md.

const { MODULES, INDUSTRIES } = suite;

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

test("the Suite pages have their own title and description, and are listed in every locale", () => {
  // Translated by dictionary since 26 Dec 2026 (src/i18n/suite/).
  assert.deepEqual(ENGLISH_ONLY_ROUTES, []);
  for (const route of SUITE_ROUTES) {
    const meta = pageMeta(resolvePage(route));
    assert.equal(meta.route, route);
    assert.ok(!meta.englishOnly, route);
    assert.ok(meta.description.length <= 240, `${route}: description is ${meta.description.length} characters`);
    assert.ok(INDEXED_ROUTES.includes(route), route);
  }
  assert.match(pageMeta({ type: "home" }).title, /Custom software, websites, 3D and films, shaped to how you work\./);
});

test("no dollar amounts: the pages give quotes, not prices", async () => {
  // Robert, 29 Nov 2026: "you can put percentages but not absolute dollar
  // numbers because every one is different".
  const { en } = await import("../src/i18n/en.ts");
  for (const copy of [ALL_COPY, JSON.stringify(en.charities), JSON.stringify(en.stickyCta)]) {
    assert.doesNotMatch(copy, /S\$|\$\d/);
  }
  const lines = [...MODULES.flatMap((m) => m.prices), ...INDUSTRIES.flatMap((i) => i.offers.flatMap((o) => o.prices))];
  for (const line of lines) {
    assert.match(line.price, /^(Quoted for you|Quoted per school|Price on request)$/, line.who);
    // Price lists carry no grant (28 Dec 2026).
    assert.deepEqual(Object.keys(line).filter((k) => !["who", "scope", "price"].includes(k)), [], line.who);
  }
});

test("what StarTech does never mentions a grant: grants have their own place", async () => {
  // Robert, 28 Dec 2026: many visitors are abroad or not eligible, so the
  // pages about what StarTech does are true for everyone, with no country
  // detection. Grants live on /grants (these exports) and /charities. The
  // product pages keep one quiet link, and the homepage a one-line band.
  const GRANT_EXPORTS = new Set(["GRANTS", "GRANT_STEPS", "GRANT_RULES", "GRANT_CHECK", "GRANTS_PAGE"]);
  // Case-sensitive, so "edge banding" on /renovation is not the EDGE grant.
  const GRANT_WORDS = /\b[Gg]rants?\b|\bEDGE\b|NCSS|Capability Fund|Green Lane|[Ss]ubsid|[Cc]o-fund|[Uu]p to half|\d+\s?%/;
  const LINKS = ["Grants in Singapore", "Grants for charities in Singapore"];
  const withoutLinks = (copy) => LINKS.reduce((text, link) => text.replaceAll(link, ""), copy);

  const product = Object.fromEntries(
    Object.entries(suite).filter(([name, value]) => !GRANT_EXPORTS.has(name) && typeof value !== "function"),
  );
  const { grants: band, ...home } = product.HOME;
  assert.deepEqual(Object.keys(band).sort(), ["line", "link"]);
  assert.equal(band.link, "Grants in Singapore");
  assert.doesNotMatch(band.line, /\d\s?%/);
  const industries = INDUSTRIES.map(({ grantsLink, ...rest }) => {
    if (grantsLink) assert.deepEqual(grantsLink, { label: "Grants for charities in Singapore", href: "/charities" });
    return rest;
  });
  const explorer = await import("../src/data/explorer.ts");
  const demos = await import("../src/data/demos.ts");
  const animation = await import("../src/data/animation.ts");
  const explainers = await import("../src/data/explainers.ts");
  const copy = JSON.stringify({ ...product, HOME: home, INDUSTRIES: industries, explorer, demos, animation, explainers });
  for (const match of withoutLinks(copy).matchAll(new RegExp(`.{0,40}(${GRANT_WORDS.source}).{0,40}`, "g"))) {
    assert.fail(`grant wording outside /grants: ${match[0]}`);
  }

  // Titles and descriptions of every page but /grants.
  for (const route of SUITE_ROUTES.filter((r) => r !== "/grants")) {
    const meta = pageMeta(resolvePage(route));
    assert.doesNotMatch(`${meta.title} ${meta.description}`, GRANT_WORDS, route);
  }

  // The sticky bar and the flyer (every bio link lands there).
  const { en } = await import("../src/i18n/en.ts");
  assert.doesNotMatch(withoutLinks(JSON.stringify({ stickyCta: en.stickyCta, flyer: en.flyer })), GRANT_WORDS);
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
  // The GeBIZ bid figure for one school never appears.
  assert.doesNotMatch(ALL_COPY, /3,?200/);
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
