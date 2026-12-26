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
  assert.match(pageMeta({ type: "home" }).title, /Custom software, built around how you work\./);
});

test("no dollar amounts: the pages give grant shares and quotes, not prices", async () => {
  // Robert, 29 Nov 2026: "you can put percentages but not absolute dollar
  // numbers because every one is different".
  const { en } = await import("../src/i18n/en.ts");
  for (const copy of [ALL_COPY, JSON.stringify(en.charities), JSON.stringify(en.stickyCta)]) {
    assert.doesNotMatch(copy, /S\$|\$\d/);
  }
  for (const m of MODULES) {
    for (const line of m.prices) {
      assert.match(line.price, /^(Quoted for you|Quoted per school|Price on request)$/, `${m.slug}: ${line.who}`);
      if (line.share) assert.match(line.share, /^(Up to )?\d+%$/, `${m.slug}: ${line.who}`);
    }
  }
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

// The short videos on the Suite pages (src/data/videos.ts): one per part,
// plus the Suite, grants and charities pages; each shows only once public.

test("every part and the Suite, grants and charities pages have a video; each shows only once public", async () => {
  const { PAGE_VIDEOS, isVideoLive, youtubeEmbedUrl } = await import("../src/data/videos.ts");
  for (const key of ["suite", "grants", "charities", ...MODULES.map((m) => m.slug)]) {
    assert.ok(PAGE_VIDEOS[key], `a video for ${key}`);
    assert.match(PAGE_VIDEOS[key].youtubeId, /^[A-Za-z0-9_-]{11}$/);
  }
  const ids = Object.values(PAGE_VIDEOS).map((v) => v.youtubeId);
  assert.equal(new Set(ids).size, ids.length, "no video is used twice");
  // One a day from 1 Dec 2026, each public by 9:30 SGT.
  const days = Object.values(PAGE_VIDEOS).map((v) => v.showFrom).sort();
  days.forEach((d, i) => assert.equal(d, `2026-12-${String(i + 1).padStart(2, "0")}T09:30:00+08:00`));
  const fleet = PAGE_VIDEOS.fleet;
  assert.equal(isVideoLive(fleet, new Date("2026-12-08T09:00:00+08:00")), false);
  assert.equal(isVideoLive(fleet, new Date("2026-12-08T09:30:00+08:00")), true);
  assert.match(youtubeEmbedUrl(fleet.youtubeId), /^https:\/\/www\.youtube-nocookie\.com\/embed\//);
});

test("the video copy keeps the rules: no dollar amounts, no delivery weeks", async () => {
  const { PAGE_VIDEOS } = await import("../src/data/videos.ts");
  const copy = JSON.stringify(PAGE_VIDEOS);
  assert.doesNotMatch(copy, /S\$|\$\d/);
  assert.doesNotMatch(copy, /\bweeks?\b/i);
});

test("every page video has a self-hosted film, played in the pop-up", async () => {
  const { PAGE_VIDEOS } = await import("../src/data/videos.ts");
  const { PAGE_FILMS, FILM, filmSources } = await import("../src/data/film.ts");
  const { existsSync } = await import("node:fs");
  for (const key of Object.keys(PAGE_VIDEOS)) {
    const film = PAGE_FILMS[key];
    assert.ok(film, `a film for ${key}`);
    for (const lang of film.langs) {
      const s = filmSources(film, lang);
      for (const f of [s.tall, s.captions, s.poster.tall, s.wide, s.poster.wide].filter(Boolean))
        assert.ok(existsSync(`public${f}`), `public${f}`);
    }
  }
  assert.equal(filmSources(FILM, "fr").lang, "en");
});
