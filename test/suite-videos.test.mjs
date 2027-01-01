import assert from "node:assert/strict";
import { test } from "node:test";
import { MODULES } from "../src/data/suite.ts";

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

test("the wordless 3D sample film is on the site, with no captions track", async () => {
  const { HUB_FILM, filmSources } = await import("../src/data/film.ts");
  const { existsSync } = await import("node:fs");
  const s = filmSources(HUB_FILM, "ja");
  assert.equal(s.lang, "en");
  assert.equal(s.captions, undefined);
  for (const f of [s.tall, s.wide, s.poster.tall, s.poster.wide]) assert.ok(existsSync(`public${f}`), `public${f}`);
});

test("the wordless 3D demos film on /animation is on the site, with no captions track", async () => {
  const { DEMOS_FILM, filmSources } = await import("../src/data/film.ts");
  const { existsSync } = await import("node:fs");
  const s = filmSources(DEMOS_FILM, "ko");
  assert.equal(s.lang, "en");
  assert.equal(s.captions, undefined);
  for (const f of [s.tall, s.wide, s.poster.tall, s.poster.wide]) assert.ok(existsSync(`public${f}`), `public${f}`);
});

test("the cartoon plays landscape everywhere, from its one 16:9 file", async () => {
  const { CARTOON_FILM, filmSources } = await import("../src/data/film.ts");
  const { existsSync } = await import("node:fs");
  const s = filmSources(CARTOON_FILM, "zh-Hant");
  assert.equal(s.lang, "en");
  assert.equal(s.captions, undefined);
  assert.equal(s.tall, s.wide);
  assert.equal(s.poster.tall, s.poster.wide);
  for (const f of [s.wide, s.poster.wide]) assert.ok(existsSync(`public${f}`), `public${f}`);
  assert.doesNotMatch(CARTOON_FILM.title, /for kids/i);
});

test("the anime film plays landscape everywhere, and its character's pictures are on the site", async () => {
  const { PLANE_FILM, filmSources } = await import("../src/data/film.ts");
  const { existsSync } = await import("node:fs");
  const s = filmSources(PLANE_FILM, "ja");
  assert.equal(s.captions, undefined);
  assert.equal(s.tall, s.wide);
  for (const f of [s.wide, s.poster.wide, "/assets/anime/turn.webp", "/assets/anime/still.webp"]) assert.ok(existsSync(`public${f}`), `public${f}`);
});

test("each play button shows the running time of the version that plays", async () => {
  const { PAGE_FILMS, FILM, HUB_FILM, DEMOS_FILM, CARTOON_FILM, PLANE_FILM, filmSources } = await import("../src/data/film.ts");
  const { mp4Seconds, mmss } = await import("../scripts/film-lengths.mjs");
  for (const film of [FILM, HUB_FILM, DEMOS_FILM, CARTOON_FILM, PLANE_FILM, ...Object.values(PAGE_FILMS)])
    for (const lang of film.langs) {
      const s = filmSources(film, lang);
      assert.equal(s.length, mmss(mp4Seconds(`public${s.tall}`)), s.tall);
    }
  assert.equal(filmSources(PAGE_FILMS.suite, "ja").length, "1:20");
});
