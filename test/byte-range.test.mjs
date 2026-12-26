import assert from "node:assert/strict";
import { test } from "node:test";
import { serveAsset } from "../worker/assets.ts";

// Safari and iOS play the site's films only if a Range request gets 206
// (worker/assets.ts withByteRange). The ASSETS binding returns whole files.
const FILE = new Uint8Array(1000).map((_, i) => i % 251);
const env = {
  ASSETS: {
    fetch: async (request) => {
      const path = new URL(request.url).pathname;
      const type = path.endsWith(".mp4") ? "video/mp4" : path.endsWith(".vtt") ? "text/vtt" : "text/html";
      return new Response(FILE, { status: 200, headers: { "Content-Type": type, "Content-Length": "1000" } });
    },
  },
};
const get = (path, range, method = "GET") => {
  const url = new URL(`https://startech-innovation.com${path}`);
  const headers = range ? { Range: range } : {};
  return serveAsset(new Request(url, { method, headers }), env, url);
};

test("a film answers a byte range with 206 and exactly those bytes", async () => {
  const r = await get("/videos/a00/en-wide.mp4", "bytes=0-1");
  assert.equal(r.status, 206);
  assert.equal(r.headers.get("Content-Range"), "bytes 0-1/1000");
  assert.equal(r.headers.get("Content-Length"), "2");
  assert.deepEqual([...new Uint8Array(await r.arrayBuffer())], [0, 1]);
  const mid = await get("/videos/a00/en-wide.mp4", "bytes=500-");
  assert.equal(mid.headers.get("Content-Range"), "bytes 500-999/1000");
  assert.equal((await mid.arrayBuffer()).byteLength, 500);
  const tail = await get("/videos/a00/en-wide.mp4", "bytes=-10");
  assert.equal(tail.headers.get("Content-Range"), "bytes 990-999/1000");
  assert.equal((await get("/videos/a00/en-wide.mp4", "bytes=990-5000")).headers.get("Content-Range"), "bytes 990-999/1000");
});

test("a film without a range, or with one past the end, says it takes ranges", async () => {
  const whole = await get("/videos/a00/en-wide.mp4");
  assert.equal(whole.status, 200);
  assert.equal(whole.headers.get("Accept-Ranges"), "bytes");
  assert.equal((await whole.arrayBuffer()).byteLength, 1000);
  const past = await get("/videos/a00/en-wide.mp4", "bytes=1000-");
  assert.equal(past.status, 416);
  assert.equal(past.headers.get("Content-Range"), "bytes */1000");
  assert.equal((await get("/videos/a00/en-wide.mp4", "bytes=0-1,5-6")).status, 200);
  assert.ok(whole.headers.get("X-Content-Type-Options"), "security headers still set");
});

test("other files are returned whole, as before", async () => {
  const vtt = await get("/videos/a00/en.vtt", "bytes=0-1");
  assert.equal(vtt.status, 200);
  assert.equal(vtt.headers.get("Accept-Ranges"), null);
});
