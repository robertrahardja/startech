import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { posix } from "node:path";
import { test } from "node:test";

// The 3D demos in public/demos/ load their scripts, models and fonts from the
// site. A file that is on disk but not in git works locally and is missing
// once deployed from a clean checkout: on 26-28 Dec 2026 three.js's build/
// folder was caught by .gitignore's build/ rule and the live demos broke.

const tracked = new Set(execFileSync("git", ["ls-files", "public"], { encoding: "utf8" }).split("\n"));
const DEMOS = readdirSync("public/demos", { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== "vendor");

/** Every site path a demo's page and its own scripts load. */
function references(dir) {
  const base = `/demos/${dir}/`;
  const files = readdirSync(`public${base}`).filter((f) => /\.(html|js)$/.test(f));
  const html = readFileSync(`public${base}index.html`, "utf8");
  const map = JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/s)?.[1] ?? '{"imports":{}}').imports;
  const refs = new Set(Object.values(map).filter((u) => !u.endsWith("/")));
  for (const f of files) {
    const text = readFileSync(`public${base}${f}`, "utf8");
    for (const [, u] of text.matchAll(/["'`]((?:\/demos|\/fonts)\/[^"'`?#\s]+\.[a-z0-9]+)["'`]/g)) refs.add(u);
    for (const [, spec] of text.matchAll(/(?:from\s+|import\()\s*["']([^"']+)["']/g)) {
      if (spec.startsWith(".")) refs.add(posix.join(base, spec));
      const prefix = Object.keys(map).find((k) => k.endsWith("/") && spec.startsWith(k));
      if (prefix) refs.add(map[prefix] + spec.slice(prefix.length));
    }
  }
  return [...refs];
}

for (const { name } of DEMOS) {
  test(`every file the ${name} demo loads is in git`, () => {
    for (const ref of references(name)) assert.ok(tracked.has(`public${ref}`), `public${ref} is not tracked by git`);
  });
}
